using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;
using HarmonyLib;
using Newtonsoft.Json;
using UnityEngine;

namespace OniStudio {
    // Store exclusions instead of changing Personality.Disabled or mutating installed packs.
    // No filter is applied to script-spawned duplicants, robots, or existing saves.
    internal sealed class Roster {
        public List<string> NoStart=new List<string>(), NoPrint=new List<string>();
        public List<int> Outfits=new List<int>();
        static Roster current;
        static string FileName=>Path.Combine(Library.Storage,"roster.json");
        public static Roster Current {
            get {
                if(current!=null)return current;
                try {
                    if(File.Exists(FileName)){
                        var r=JsonConvert.DeserializeObject<Roster>(File.ReadAllText(FileName));
                        if(r?.NoStart!=null&&r.NoPrint!=null&&r.Outfits!=null)current=r;
                    }
                }catch(Exception ex){Debug.LogWarning("[DuplicantStudio] Roster: "+ex.Message);}
                return current??(current=new Roster());
            }
        }
        public Roster Clone()=>new Roster{NoStart=NoStart.ToList(),NoPrint=NoPrint.ToList(),Outfits=Outfits.ToList()};
        public static bool Standard(Personality p)=>p!=null&&p.model==GameTags.Minions.Models.Standard;
        public static List<Personality> All(bool starter=false)=>Db.Get().Personalities.GetAll(true,starter)
            .Where(Standard).OrderBy(p=>p.nameStringKey==Library.Tanjiro?0:p.nameStringKey==Library.Lucy?1:
                CharacterPacks.Sources.ContainsKey(p.nameStringKey)?2:3).ToList();
        public bool Allows(Personality p,bool starter)=>!Standard(p)||!(starter?NoStart:NoPrint).Contains(p.nameStringKey);
        public void Toggle(Personality p,bool starter){
            if(!Standard(p)||starter&&!p.startingMinion)return;
            var excluded=starter?NoStart:NoPrint;
            if(!excluded.Remove(p.nameStringKey))excluded.Add(p.nameStringKey);
        }
        public void Save(){
            foreach(bool starter in new[]{true,false})
                if(!All(starter).Any(p=>Allows(p,starter)))throw new InvalidOperationException(Ui.T("开局和打印舱名单都需要至少一名普通复制人。","Keep at least one regular Duplicant in each roster for the start and the Printing Pod."));
            Library.WriteFile(FileName,this);current=Clone();
        }
        public Look RandomSuit(){
            if(Outfits.Count==0)return null;
            // Saved outfits are shared by colonies with different content. Try
            // slots without replacement and leave unavailable outfits intact.
            var slots=Outfits.Where(id=>id>=1).Distinct().ToList();
            while(slots.Count>0){
                int i=UnityEngine.Random.Range(0,slots.Count);
                var suit=Library.TryRead(slots[i]);
                if(suit!=null&&suit.Valid())return suit;
                slots.RemoveAt(i);
            }
            return null;
        }
        internal Personality FilterRoll(Personality rolled,bool starter){
            // ONI has already chosen the model and filtered by the current
            // save's DLC. A roster exclusion must not turn a dupe into a bot.
            if(Allows(rolled,starter))return rolled;
            var candidates=Db.Get().Personalities.GetAll(true,starter)
                .Where(p=>Standard(p)&&Allows(p,starter)).ToList();
            // Another save may have allowed only characters from a missing pack.
            return candidates.Count==0?rolled:candidates[UnityEngine.Random.Range(0,candidates.Count)];
        }
    }

    // Only intervene while ONI generates a card. Reshuffle retains the game's
    // own selection, trait rolls, aptitude constraints, and world callbacks.
    [HarmonyPatch(typeof(CharacterContainer),nameof(CharacterContainer.GenerateCharacter))]
    internal static class Roll {
        [ThreadStatic] internal static Personality Chosen;
        [ThreadStatic] internal static CharacterContainer Target;
        [ThreadStatic] internal static CharacterContainer Generating;
        static void Prefix(CharacterContainer __instance,out CharacterContainer __state){__state=Generating;Generating=__instance;}
        static void Finalizer(CharacterContainer __state){Generating=__state;}
        internal static void Select(CharacterContainer card,Personality p){
            try{Chosen=p;Target=card;card.Reshuffle(true);}
            finally{Chosen=null;Target=null;}
        }
        internal static bool IsStarter(CharacterContainer card)=>Traverse.Create(card).Field<CharacterSelectionController>("controller").Value?.IsStarterMinion==true;
        internal static bool CanSelect(CharacterContainer card)=>IsStarter(card)&&Traverse.Create(card).Field<List<Tag>>("permittedModels").Value.Contains(GameTags.Minions.Models.Standard);
        internal static bool Taken(CharacterContainer card,Personality actor)=>card.GetComponentInParent<MinionSelectScreen>()?.GetComponentsInChildren<CharacterContainer>()
           .Any(c=>c!=card&&c.Stats?.personality==actor)==true;
    }
    [HarmonyPatch(typeof(Database.Personalities),nameof(Database.Personalities.GetRandom),new[]{typeof(List<Tag>),typeof(bool),typeof(bool)})]
    internal static class Filter {
        static void Postfix(List<Tag> models,bool onlyEnabledMinions,bool onlyStartingMinions,ref Personality __result){
            if(Roll.Generating==null||!onlyEnabledMinions||models==null||!models.Contains(GameTags.Minions.Models.Standard))return;
            if(Roll.Chosen!=null&&Roll.Target==Roll.Generating){__result=Roll.Chosen;return;}
            __result=Roster.Current.FilterRoll(__result,onlyStartingMinions);
        }
    }
    [HarmonyPatch(typeof(CharacterContainer),"SetAnimator")]
    internal static class RolledOutfit {
        static void Prefix(CharacterContainer __instance){
            var s=__instance.Stats;
            if(s==null||!Roster.Standard(s.personality)||Roll.Generating!=__instance||Roll.Chosen!=null||CandidateLook.Pending.TryGetValue(s,out _))return;
            var outfit=Roster.Current.RandomSuit();
            if(outfit!=null)CandidateLook.Pending.Add(s,outfit);
        }
    }
    [HarmonyPatch(typeof(CharacterContainer),"UpdateDefaultOutfitSelector")]
    internal static class DefaultOutfit {
        // A character chosen directly (or rolled without an outfit pool) still
        // needs its custom clothes visible. ONI can otherwise assign a default
        // wardrobe template after applying the character's accessory data.
        internal static bool TryGet(MinionStartingStats stats,out Look look){
            look=null;
            if(stats?.personality?.nameStringKey==null)return false;
            bool edited=CandidateLook.Pending.TryGetValue(stats,out look);
            if(CharacterPacks.Looks.TryGetValue(stats.personality.nameStringKey,out var preset)){
                look=edited?look.Copy():preset.Copy();
                look.WearCoat=(edited&&look.WearCoat)||CharacterPacks.Labels.ContainsKey(look.Coat);
                look.WearPants=(edited&&look.WearPants)||look.Pants!="pelvis";
            }
            return look!=null&&look.ChangesClothes;
        }
        static bool Prefix(CharacterContainer __instance,ref int ___outfitSelectorIndex,KBatchedAnimController ___animController){
            if(!TryGet(__instance.Stats,out var look))return true;
            ___outfitSelectorIndex=-1;
            Traverse.Create(__instance).Method("RefreshOutfitSelector").GetValue();
            if(___animController!=null)look.RevealClothes(___animController.gameObject);
            return false;
        }
    }
    // ApplyOutfit follows ApplyAccessories on the live dupe. A null selector
    // can still resolve to a personality's wardrobe template. Respect a new,
    // explicit in-game selection made after the studio has closed.
    [HarmonyPatch(typeof(MinionStartingStats),nameof(MinionStartingStats.ApplyOutfit))]
    internal static class CandidateCoat {
        static void Postfix(MinionStartingStats __instance,GameObject go){
            if(__instance.overrideOutfitID==null&&DefaultOutfit.TryGet(__instance,out var look))
                look.RevealClothes(go);
        }
    }
}
