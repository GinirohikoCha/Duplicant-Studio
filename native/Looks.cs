using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Database;
using Newtonsoft.Json;
using UnityEngine;
using Body = KCompBuilder.BodyData;

namespace OniStudio {
    // Stable accessory names survive database reordering. Never serialize a runtime hash or Unity object.
    [JsonObject(MemberSerialization.OptIn)]
    internal sealed class Look {
        [JsonProperty] public string Hair, Eyes, Skin, Coat;
        // Runtime intent on a candidate only. A saved or randomly assigned
        // outfit always includes its coat. A hair-only change leaves clothes on.
        [JsonIgnore] internal bool WearCoat=true;
        internal static void RevealCoat(GameObject target){
            var w=target.GetComponent<WearableAccessorizer>();
            const ClothingOutfitUtility.OutfitType clothing=ClothingOutfitUtility.OutfitType.Clothing;
            if(w==null||!w.GetCustomClothingItems().TryGetValue(clothing,out var current))return;
            var items=current.Select(x=>x.Get()).ToArray();
            if(items.Any(x=>x==null)||!items.Any(x=>x.Category==PermitCategory.DupeTops))return;
            // ApplyClothingItems clears its input collection. Snapshot all
            // non-top cosmetics before asking the game to rebuild this layer.
            w.ApplyClothingItems(clothing,items.Where(x=>x.Category!=PermitCategory.DupeTops).ToArray());
        }
        public Look Copy() => (Look)MemberwiseClone();
        public string Get(int i) => i==0? Hair : i==1? Eyes : i==2? Skin : Coat;
        public void Set(int i,string value) {
            if(i==0) Hair=value; else if(i==1) Eyes=value; else if(i==2) Skin=value; else Coat=value;
        }
        public static Look From(Body b) {
            var s=Db.Get().AccessorySlots;
            return new Look { Hair=s.Hair.Lookup(b.hair)?.Id, Eyes=s.Eyes.Lookup(b.eyes)?.Id,
               Skin=s.HeadShape.Lookup(b.headShape)?.Id, Coat=s.Body.Lookup(b.body)?.Id };
        }
        public static Look Current(Accessorizer a) {
            var s=Db.Get().AccessorySlots;
            return new Look { Hair=a.GetAccessory(s.Hair)?.Id, Eyes=a.GetAccessory(s.Eyes)?.Id,
               Skin=a.GetAccessory(s.HeadShape)?.Id, Coat=a.GetAccessory(s.Body)?.Id };
        }
        public static string Derived(string id,string prefix,string replacement) =>
           id!=null && id.StartsWith(prefix,StringComparison.OrdinalIgnoreCase) ? replacement+id.Substring(prefix.Length):null;
        public static Accessory Find(AccessorySlot slot,string id) => string.IsNullOrEmpty(id)?null:slot.Lookup(id);
        public bool Valid() => Parts().All(a=>a!=null);
        public Accessory[] Parts() {
            var s=Db.Get().AccessorySlots;
            return new[]{Find(s.Hair,Hair),Find(s.HatHair,"hat_"+Hair),Find(s.Eyes,Eyes),Find(s.HeadShape,Skin),
                Find(s.Mouth,Derived(Skin,"headshape_","mouth_")), Find(s.ArmUpperSkin,Derived(Skin,"headshape_","arm_upper_")),
                Find(s.ArmLowerSkin,Derived(Skin,"headshape_","arm_lower_")), Find(s.LegSkin,Derived(Skin,"headshape_","leg_skin_")),
                Find(s.Body,Coat),Find(s.Arm,Derived(Coat,"torso_","arm_sleeve_")),
                Find(s.ArmLower,Derived(Coat,"torso_","arm_lower_sleeve_"))};
        }
        public Body Overlay(Body b) {
            var a=Parts();
            b.hair=a[0].IdHash; b.eyes=a[2].IdHash; b.headShape=a[3].IdHash; b.mouth=a[4].IdHash;
            b.armUpperSkin=a[5].IdHash; b.armLowerSkin=a[6].IdHash; b.legSkin=a[7].IdHash;
            b.body=a[8].IdHash; b.arms=a[9].IdHash; b.armslower=a[10].IdHash;
            return b;
        }
        public void Apply(Accessorizer target) {
            var parts=Parts();
            if(parts.Any(a=>a==null))throw new InvalidOperationException(Ui.T("缺少所选部件，请检查模组","A selected part is missing. Check your installed mods."));
            // Change only appearance slots. ApplyBodyData on a live dupe would remove the hat and other equipment.
            var prior=parts.Select(p=>target.GetAccessory(p.slot)).ToArray();
            var previousBody=target.bodyData;
            try {
                for(int i=0;i<parts.Length;i++) {
                    if(parts[i]==prior[i])continue;
                    if(prior[i]!=null)target.RemoveAccessory(prior[i]);
                    target.AddAccessory(parts[i]);
                }
                target.bodyData=Overlay(previousBody);
                target.UpdateHairBasedOnHat();
            } catch {
                for(int i=0;i<parts.Length;i++) {
                    var now=target.GetAccessory(parts[i].slot);
                    if(now==prior[i])continue;
                    if(now!=null)target.RemoveAccessory(now);
                    if(prior[i]!=null)target.AddAccessory(prior[i]);
                }
                target.bodyData=previousBody;target.UpdateHairBasedOnHat();throw;
            }
        }
    }

    internal static class Library {
        internal const string Tanjiro="OSC_TANJIROLUCY_TANJIRO", Lucy="OSC_TANJIROLUCY_LUCY";
        internal static readonly string[] Titles={Ui.T("发型","Hair"),Ui.T("眼睛","Eyes"),Ui.T("肤色","Skin"),Ui.T("上衣","Tops")};
        static readonly Dictionary<string,string> Names=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase) {
            {"eyes_001",Ui.T("圆眼","Round Eyes")},{"eyes_002",Ui.T("短睫毛","Short Lashes")},{"eyes_003",Ui.T("圆粗眉","Thick Brows")},{"eyes_004",Ui.T("长睫毛","Long Lashes")},
            {"eyes_005",Ui.T("连眉","Unibrow")},{"eyes_006",Ui.T("浓眉","Bold Brows")},{"eyes_007",Ui.T("机械单眼","Bionic Eye")}
        };
        public static string Caption(string id) {
            if(string.IsNullOrEmpty(id))return Ui.T("未设置","Not set");
            if(CharacterPacks.Labels.TryGetValue(id,out var name)||Names.TryGetValue(id,out name))return name;
            var suffix=id.Substring(id.LastIndexOf('_')+1);
            return int.TryParse(suffix,out int n)?Ui.T("原版  ","Base  ")+n.ToString("00"):suffix;
        }
        public static Personality Actor(string id)=>Db.Get().Personalities.GetPersonalityFromNameStringKey(id);
        public static Look Preset(string id) {
            var actor=Actor(id); if(actor==null)return null;
            var look=Look.From(MinionStartingStats.CreateBodyData(actor));
            return look.Valid()?look:null;
        }
        public static List<string>[] Choices(Look seed) {
            var s=Db.Get().AccessorySlots;
            var slots=new[]{s.Hair,s.Eyes,s.HeadShape,s.Body};
            var choices=new List<string>[4];
            var test=seed.Copy();
            for(int i=0;i<4;i++) {
                choices[i]=new List<string>();
                foreach(var a in slots[i].accessories) {
                    if(a==null || choices[i].Contains(a.Id)) continue;
                    test.Set(i,a.Id);
                    if(test.Valid())choices[i].Add(a.Id);
                }
                test.Set(i,seed.Get(i));
            }
            return choices;
        }
        // One file per slot. Existing files are only changed by the Save button.
        internal static string Storage=Path.Combine(KMod.Manager.GetDirectory(),"config","OSC.DuplicantStudio");
        static string FilePath(int slot)=>Path.Combine(Storage,"look-"+slot+".json");
        public static Look Read(int slot) {
            var file=FilePath(slot);
            if(!File.Exists(file))return null;
            if(new FileInfo(file).Length>16384)throw new InvalidDataException(Ui.T("方案文件过大","Outfit file too large"));
            return JsonConvert.DeserializeObject<Look>(File.ReadAllText(file));
        }
        public static void Write(int slot,Look look) {
            if(!look.Valid())throw new InvalidOperationException(Ui.T("方案缺少部件","This outfit is missing parts."));
            WriteFile(FilePath(slot),look);
        }
        public static Look TryRead(int slot){
            try{return Read(slot);}catch(Exception e){Debug.LogWarning("[DuplicantStudio] Slot "+slot+": "+e.Message);return null;}
        }
        internal static void WriteFile(string file,object value){
            Directory.CreateDirectory(Path.GetDirectoryName(file));
            var temp=file+".tmp";
            File.WriteAllText(temp,JsonConvert.SerializeObject(value,Formatting.Indented));
            if(File.Exists(file))File.Replace(temp,file,null);else File.Move(temp,file);
        }
    }
}
