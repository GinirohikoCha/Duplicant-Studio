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
        [JsonProperty] public string Hair, Eyes, Skin, Coat, Face;
        [JsonProperty] public string Pants="pelvis";
        // Runtime intent on a candidate only. A saved or randomly assigned
        // outfit always includes its coat. A hair-only change leaves clothes on.
        [JsonIgnore] internal bool WearCoat=true;
        [JsonIgnore] internal bool WearPants=true;
        [JsonIgnore] internal bool ChangesClothes=>WearCoat||WearPants;
        internal void RevealClothes(GameObject target){
            var w=target.GetComponent<WearableAccessorizer>();
            const ClothingOutfitUtility.OutfitType clothing=ClothingOutfitUtility.OutfitType.Clothing;
            if(w==null||!w.GetCustomClothingItems().TryGetValue(clothing,out var current))return;
            var items=current.Select(x=>x.Get()).ToArray();
            if(items.Any(x=>x==null))return;
            bool matchingShoes=WearPants&&Footwear()?.Id.StartsWith("foot_",StringComparison.Ordinal)==true;
            var keep=items.Where(x=>!(WearCoat&&x.Category==PermitCategory.DupeTops)
                &&!(WearPants&&x.Category==PermitCategory.DupeBottoms)
                &&!(matchingShoes&&x.Category==PermitCategory.DupeShoes)).ToArray();
            if(keep.Length!=items.Length)w.ApplyClothingItems(clothing,keep);
        }
        public Look Copy() => (Look)MemberwiseClone();
        public string Get(int i) => i==0? Hair : i==1? Eyes : i==2? Skin : i==3? Coat : i==4? Face : Pants;
        public void Set(int i,string value) {
            if(i==0) Hair=value; else if(i==1) Eyes=value;
            else if(i==2){Skin=value;Face=null;}
            else if(i==3) Coat=value; else if(i==4) Face=value; else Pants=value;
        }
        // A painted face replaces only the head. The mouth and limbs still use a native skin.
        Look WithHead(string head,string mouth){
            if(head!=null&&CharacterPacks.Faces.Contains(head)){
                Face=head;Skin=Derived(mouth,"mouth_","headshape_");
            }else Skin=head;
            return this;
        }
        public static Look From(Body b) {
            var s=Db.Get().AccessorySlots;
            return new Look { Hair=s.Hair.Lookup(b.hair)?.Id, Eyes=s.Eyes.Lookup(b.eyes)?.Id,
               Pants=s.Pelvis.Lookup(b.pelvis)?.Id??"pelvis", Coat=s.Body.Lookup(b.body)?.Id }
               .WithHead(s.HeadShape.Lookup(b.headShape)?.Id,s.Mouth.Lookup(b.mouth)?.Id);
        }
        public static Look Current(Accessorizer a) {
            var s=Db.Get().AccessorySlots;
            return new Look { Hair=a.GetAccessory(s.Hair)?.Id, Eyes=a.GetAccessory(s.Eyes)?.Id,
               Pants=a.GetAccessory(s.Pelvis)?.Id??"pelvis", Coat=a.GetAccessory(s.Body)?.Id }
               .WithHead(a.GetAccessory(s.HeadShape)?.Id,a.GetAccessory(s.Mouth)?.Id);
        }
        public static string Derived(string id,string prefix,string replacement) =>
           id!=null && id.StartsWith(prefix,StringComparison.OrdinalIgnoreCase) ? replacement+id.Substring(prefix.Length):null;
        public static Accessory Find(AccessorySlot slot,string id) => string.IsNullOrEmpty(id)?null:slot.Lookup(id);
        public bool Valid() => Parts().All(a=>a!=null);
        static Accessory Trim(AccessorySlot slot,string owner,string prefix,string fallback){
            var s=Db.Get().AccessorySlots;
            var id=Derived(owner,prefix,fallback+"_");
            if(id!=null&&CharacterPacks.Labels.ContainsKey(owner)){
                var extra=Find(slot,id);
                if(extra!=null&&extra.animFile==Find(prefix=="torso_"?s.Body:s.Pelvis,owner)?.animFile)return extra;
            }
            return Find(slot,fallback);
        }
        Accessory Footwear()=>Trim(Db.Get().AccessorySlots.Foot,Pants,"pelvis_","foot");
        // Only replace an unrelated native shoe if the selected pants include
        // their own footwear. Switching out of a matched set clears its shoe.
        static Accessory ShoeFor(Accessory selected,Accessory prior){
            if(selected.Id!="foot"||prior==null||prior.Id=="foot")return selected;
            var owner=Derived(prior.Id,"foot_","pelvis_");
            return owner!=null&&CharacterPacks.Labels.ContainsKey(owner)&&
                Find(Db.Get().AccessorySlots.Pelvis,owner)?.animFile==prior.animFile ? selected : prior;
        }
        public Accessory[] Parts() {
            var s=Db.Get().AccessorySlots;
            return new[]{Find(s.Hair,Hair),Find(s.HatHair,"hat_"+Hair),Find(s.Eyes,Eyes),Find(s.HeadShape,Face??Skin),
                Find(s.Mouth,Derived(Skin,"headshape_","mouth_")), Find(s.ArmUpperSkin,Derived(Skin,"headshape_","arm_upper_")),
                Find(s.ArmLowerSkin,Derived(Skin,"headshape_","arm_lower_")), Find(s.LegSkin,Derived(Skin,"headshape_","leg_skin_")),
                Find(s.Body,Coat),Find(s.Arm,Derived(Coat,"torso_","arm_sleeve_")),
                Find(s.ArmLower,Derived(Coat,"torso_","arm_lower_sleeve_")),
                Find(s.Pelvis,Pants),Find(s.Leg,Derived(Pants,"pelvis","leg")),
                Trim(s.Neck,Coat,"torso_","neck"),Trim(s.Belt,Pants,"pelvis_","belt"),Footwear()};
        }
        public Body Overlay(Body b) {
            var a=Parts();
            b.hair=a[0].IdHash; b.eyes=a[2].IdHash; b.headShape=a[3].IdHash; b.mouth=a[4].IdHash;
            b.armUpperSkin=a[5].IdHash; b.armLowerSkin=a[6].IdHash; b.legSkin=a[7].IdHash;
            b.body=a[8].IdHash; b.arms=a[9].IdHash; b.armslower=a[10].IdHash;
            b.pelvis=a[11].IdHash; b.legs=a[12].IdHash;
            b.neck=a[13].IdHash;b.belt=a[14].IdHash;
            b.foot=ShoeFor(a[15],Db.Get().AccessorySlots.Foot.Lookup(b.foot)).IdHash;
            return b;
        }
        public void Apply(Accessorizer target) {
            var parts=Parts();
            if(parts.Any(a=>a==null))throw new InvalidOperationException(Ui.T("缺少所选部件，请检查模组","A selected part is missing. Check your installed mods."));
            // Change only appearance slots. ApplyBodyData on a live dupe would remove the hat and other equipment.
            var prior=parts.Select(p=>target.GetAccessory(p.slot)).ToArray();
            parts[15]=ShoeFor(parts[15],prior[15]);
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
        internal static readonly string[] Titles={Ui.T("发型","Hair"),Ui.T("眼睛","Eyes"),Ui.T("肤色","Skin"),Ui.T("上衣","Tops"),Ui.T("脸型","Face"),Ui.T("裤子","Pants")};
        static readonly Dictionary<string,string> Names=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase) {
            {"eyes_001",Ui.T("圆眼","Round Eyes")},{"eyes_002",Ui.T("短睫毛","Short Lashes")},{"eyes_003",Ui.T("圆粗眉","Thick Brows")},{"eyes_004",Ui.T("长睫毛","Long Lashes")},
            {"eyes_005",Ui.T("连眉","Unibrow")},{"eyes_006",Ui.T("浓眉","Bold Brows")},{"eyes_007",Ui.T("机械单眼","Bionic Eye")}
        };
        public static string Caption(string id) {
            if(id==null||id=="pelvis")return Ui.T("原版","Default");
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
            var slots=new[]{s.Hair,s.Eyes,s.HeadShape,s.Body,s.HeadShape,s.Pelvis};
            var choices=new List<string>[slots.Length];
            for(int i=0;i<slots.Length;i++) {
                var test=seed.Copy();
                choices[i]=new List<string>();
                if(i==4)choices[i].Add(null);
                foreach(var a in slots[i].accessories) {
                    if(a==null || choices[i].Contains(a.Id)) continue;
                    if(i==4&&!CharacterPacks.Faces.Contains(a.Id))continue;
                    if(i==5&&a.Id!="pelvis"&&!CharacterPacks.Labels.ContainsKey(a.Id))continue;
                    test.Set(i,a.Id);
                    if(test.Valid())choices[i].Add(a.Id);
                }
            }
            return choices;
        }
        // One file per slot. Existing files are only changed by the Save button.
        internal static string Storage=Path.Combine(KMod.Manager.GetDirectory(),"config","OSC.DuplicantStudio");
        static string FilePath(int slot)=>Path.Combine(Storage,"look-"+slot+".json");
        public static List<int> OutfitSlots(){
            // Keep IDs stable even if a player moves a file away or a pack goes missing.
            // A sparse high-numbered file must not allocate all intervening slots.
            var slots=new SortedSet<int>(Enumerable.Range(1,6));
            if(Directory.Exists(Storage))foreach(var path in Directory.EnumerateFiles(Storage,"look-*.json")){
                var name=Path.GetFileNameWithoutExtension(path);
                if(name.Length>5&&int.TryParse(name.Substring(5),out int id)&&id>0&&name=="look-"+id)slots.Add(id);
            }
            int next=1;
            while(File.Exists(FilePath(next)))next++;
            slots.Add(next);
            while((slots.Count+2)%4!=0)slots.Add(++next);
            return slots.ToList();
        }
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
