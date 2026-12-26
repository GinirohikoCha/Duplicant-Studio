using System;
using System.Runtime.CompilerServices;
using HarmonyLib;
using TMPro;
using UnityEngine;

namespace OniStudio {
    public sealed class Mod : KMod.UserMod2 {
        internal static string CreatorDirectory {get; private set;}
        public override void OnLoad(Harmony harmony) {
            base.OnLoad(harmony);
            CreatorDirectory=System.IO.Path.Combine(mod.ContentPath,"Creator");
            Debug.Log("[DuplicantStudio] Loaded 0.9.0 on "+KleiVersion.ChangeList);
        }
    }

    [HarmonyPatch(typeof(MainMenu), "OnPrefabInit")]
    internal static class MenuEntry {
        public static TMP_FontAsset Font;
        internal static KButton Entry;
        static void Postfix(MainMenu __instance, KButton ___buttonPrefab, GameObject ___buttonParent, ColorStyleSetting ___normalButtonStyle) {
            try {
                var button=Util.KInstantiateUI<KButton>(___buttonPrefab.gameObject,___buttonParent,true);
                Entry=button;
                button.name="OSC_Studio";
                button.ClearOnClick();
                button.onClick+=()=>Studio.Open();
                var bg=button.GetComponent<KImage>();
                bg.colorStyleSetting=___normalButtonStyle;
                bg.ApplyColorStyleSetting();
                var label=button.GetComponentInChildren<LocText>();
                label.text=Ui.T("复制人工坊","Duplicant Studio"); label.fontSize=Ui.Chinese?14:13; Font=label.font;
                button.transform.SetSiblingIndex(Math.Max(0,button.transform.GetSiblingIndex()-2));
                Debug.Log("[DuplicantStudio] Main menu ready");
            } catch(Exception ex) { Debug.LogWarning("[DuplicantStudio] Menu: "+ex); }
        }
    }

    [HarmonyPatch(typeof(MinionIdentity),"OnSpawn")]
    internal static class ColonyEntry {
        static void Postfix(MinionIdentity __instance) {
            var dupe=__instance;
            if(!dupe.addToIdentityList || dupe.model!=GameTags.Minions.Models.Standard) return;
            dupe.Subscribe((int)GameHashes.RefreshUserMenu, _=> {
                if(dupe==null || Game.Instance==null || dupe.GetComponent<Accessorizer>()==null)return;
                Game.Instance.userMenu.AddButton(dupe.gameObject,new KIconButtonMenu.ButtonInfo(
                   "action_follow_cam",Ui.T("复制人工坊","Duplicant Studio"),()=>Studio.Open(dupe),tooltipText:Ui.T("试穿并应用外观，保留技能和属性","Preview and apply a look without changing skills or attributes.")));
            });
        }
    }

    // A candidate has no permanent GameObject until printing. Key off its stats instance,
    // not the card index or personality, so rerolling never transfers the previous choice.
    [HarmonyPatch(typeof(MinionStartingStats),nameof(MinionStartingStats.ApplyAccessories))]
    internal static class CandidateLook {
        internal static readonly ConditionalWeakTable<MinionStartingStats,Look> Pending=new ConditionalWeakTable<MinionStartingStats,Look>();
        static void Postfix(MinionStartingStats __instance,GameObject go) {
            if(Pending.TryGetValue(__instance,out var look)) {
                try {look.Apply(go.GetComponent<Accessorizer>());}
                catch(Exception ex){Debug.LogWarning("[DuplicantStudio] Candidate: "+ex);}
            }
        }
    }

    [HarmonyPatch(typeof(CharacterContainer),"SetAnimator")]
    internal static class CardEntry {
        static void Postfix(CharacterContainer __instance,KBatchedAnimController ___animController,UnityEngine.UI.Image ___titleBar) {
            if(___animController==null || ___titleBar==null || __instance.Stats==null)return;
            var card=__instance;
            var root=card.transform;
            var existing=root.Find("OSC_Style");
            if(!Roster.Standard(card.Stats.personality)&&!Roll.CanSelect(card)){
                if(existing!=null)existing.gameObject.SetActive(false); return;
            }
            if(existing!=null){existing.gameObject.SetActive(true);existing.SetAsLastSibling();return;}
            var button=Studio.ButtonAt(root,"OSC_Style",Roll.IsStarter(card)?Ui.T("选人","Choose"):Ui.T("换装","Style"),0,0,74,32,Studio.Pink,()=>{
                if(card==null||card.Stats==null)return;
                var anim=Traverse.Create(card).Field<KBatchedAnimController>("animController").Value;
                if(anim!=null)Studio.Open(null,card,anim.GetComponent<Accessorizer>());
            },15);
            var r=(RectTransform)button.transform;
            r.anchorMin=r.anchorMax=r.pivot=new Vector2(.5f,.5f);
            button.gameObject.AddComponent<UnityEngine.UI.LayoutElement>().ignoreLayout=true;
            var pin=button.gameObject.AddComponent<CardPosition>();
            pin.title=___titleBar.rectTransform;pin.starter=Roll.IsStarter(card);
        }
    }
    public sealed class CardPosition : MonoBehaviour {
        internal RectTransform title;
        internal bool starter;
        void LateUpdate(){
            if(title==null)return;
            var r=title.rect;
            // Use the empty gap between the two built-in selectors on starting cards.
            transform.position=title.TransformPoint(starter?new Vector3(r.center.x+20,r.yMax+25,0):new Vector3(r.xMin+43,r.yMin-24,0));
        }
    }
}
