using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using HarmonyLib;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;

namespace OniStudio {
    // V1 is a data contract. Packs contain no executable code or copies of this DLL.
    internal sealed class CharacterSpec {
        public string Name {get;set;}
        public string NameZh {get;set;}
        public string Description {get;set;}="";
        public string DescriptionZh {get;set;}
        public string Gender {get;set;}="NB";
        public string StressTrait {get;set;}="UglyCrier";
        public string JoyTrait {get;set;}="SuperProductive";
        public bool Printable {get;set;}=true;
        public bool StartingMinion {get;set;}=true;
        public int HeadShape {get;set;}=1;
        public int Eyes {get;set;}=1;
        public string Hair {get;set;}="1";
        public string Body {get;set;}="1";
        public string HairName {get;set;}
        public string BodyName {get;set;}
        public string Face {get;set;}
        public string Pants {get;set;}
        public string FaceName {get;set;}
        public string PantsName {get;set;}
        public string EyeStyle {get;set;}
        public string Anim {get;set;}
    }

    [HarmonyPatch(typeof(Db),nameof(Db.Initialize))]
    internal static class CharacterPacks {
        internal const string Core="OSC.DuplicantStudio";
        const string FileName="duplicant-studio.json";
        internal sealed class Pack {
            internal string Id,Title;
            internal readonly List<string> Keys=new List<string>();
        }
        internal static readonly List<Pack> Packs=new List<Pack>();
        internal static readonly Dictionary<string,Look> Looks=new Dictionary<string,Look>(StringComparer.OrdinalIgnoreCase);
        internal static readonly Dictionary<string,string> Labels=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
        internal static readonly HashSet<string> Faces=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        internal static readonly Dictionary<string,Pack> Sources=new Dictionary<string,Pack>(StringComparer.OrdinalIgnoreCase);
        static readonly string[] Stress={"UglyCrier","Aggressive","BingeEater","StressVomiter"};
        static readonly string[] Joy={"BalloonArtist","SparkleStreaker","StickerBomber","SuperProductive"};
        static readonly JsonSerializerSettings Settings=new JsonSerializerSettings {
            MissingMemberHandling=MissingMemberHandling.Error,TypeNameHandling=TypeNameHandling.None,
            MetadataPropertyHandling=MetadataPropertyHandling.Ignore,MaxDepth=8
        };
        static void Require(bool pass,string message){if(!pass)throw new InvalidDataException(message);}
        static void Warn(string source,string reason)=>Debug.LogWarning("[DuplicantStudio] Skipped "+source+" — "+reason);
        internal static bool Plain(string s,int max)=>s!=null&&s.Length<=max&&!s.Any(char.IsControl)&&s.IndexOfAny(new[]{'<','>','{','}'})<0;
        internal static bool BuiltinPart(string id)=>id!=null&&Labels.ContainsKey(id)&&Looks.Any(item=>Sources[item.Key].Id==Core&&
            (item.Value.Hair==id||item.Value.Coat==id||item.Value.Face==id||item.Value.Pants==id||item.Value.Eyes==id));
        // JSON.NET normally converts e.g. 2.7 to an integer and "false" to a
        // boolean. Reject those typos before they change a character's settings.
        static CharacterSpec ReadCharacter(JObject obj){
            Require(obj!=null,"Expected a character object");
            foreach(var field in obj.Properties()){
                var type=field.Value.Type;
                switch(field.Name){
                    case "Hair": case "Body":
                        Require(type==JTokenType.Integer||type==JTokenType.String,"Expected index or symbol for "+field.Name);break;
                    case "HeadShape": case "Eyes":
                        Require(type==JTokenType.Integer,"Expected integer for "+field.Name);break;
                    case "Printable": case "StartingMinion":
                        Require(type==JTokenType.Boolean,"Expected boolean for "+field.Name);break;
                    default:
                        Require(typeof(CharacterSpec).GetProperty(field.Name)?.PropertyType==typeof(string),"Unknown field "+field.Name);
                        Require(type==JTokenType.String,"Expected text for "+field.Name);break;
                }
            }
            return obj.ToObject<CharacterSpec>(JsonSerializer.Create(Settings));
        }
        // The game's JSON.NET predates DuplicatePropertyNameHandling.
        sealed class ManifestReader : JsonTextReader {
            readonly Stack<HashSet<string>> seen=new Stack<HashSet<string>>();
            internal ManifestReader(TextReader input):base(input){MaxDepth=8;DateParseHandling=DateParseHandling.None;}
            public override bool Read(){
                if(!base.Read())return false;
                if(TokenType==JsonToken.StartObject)seen.Push(new HashSet<string>(StringComparer.OrdinalIgnoreCase));
                else if(TokenType==JsonToken.EndObject)seen.Pop();
                else if(TokenType==JsonToken.PropertyName)Require(seen.Peek().Add((string)Value),"Duplicate field or ID "+Value);
                return true;
            }
        }

        // Load only the active content root chosen by ONI. The strings folder also
        // makes a JSON-only pack visible to the game's built-in content scanner.
        [HarmonyPriority(Priority.Last)]
        static void Postfix(Db __instance) {
            Packs.Clear();Looks.Clear();Sources.Clear();Labels.Clear();Faces.Clear();
            var mods=Global.Instance.modManager.mods.Where(m=>m.IsEnabledForActiveDlc()&&m.AnyActive(KMod.Content.Strings))
                .OrderBy(m=>m.staticID==Core?0:1).ThenBy(m=>m.staticID,StringComparer.Ordinal).ToList();
            foreach(var mod in mods) {
                try {
                    var manifest=Path.Combine(mod.ContentPath,"strings",FileName);
                    if(!File.Exists(manifest))continue;
                    Require(new FileInfo(manifest).Length<=1024*1024,"Manifest exceeds 1 MiB");
                    JObject data;
                    using(var file=File.OpenText(manifest))
                    using(var reader=new ManifestReader(file)){
                        data=JObject.Load(reader);
                        Require(!reader.Read(),"Unexpected data after manifest");
                    }
                    Require(data["Schema"]?.Type==JTokenType.Integer&&(int)data["Schema"]==1,"Unsupported Schema (expected 1)");
                    Require(data["Requires"]?.Type==JTokenType.String&&(string)data["Requires"]==Core,"Requires must be "+Core);
                    Require(data.Count==3&&data["Characters"]!=null,"Expected only Schema, Requires and Characters");
                    var people=data["Characters"] as JObject;
                    Require(people!=null&&people.Count>0&&people.Count<=128,"Expected 1 to 128 characters");
                    var pack=new Pack{Id=mod.staticID,Title=mod.staticID==Core?Ui.T("内置角色","Built-in"):mod.title};
                    foreach(var entry in people.Properties()) {
                        try {
                            var spec=ReadCharacter(entry.Value as JObject);
                            Register(__instance,mod,pack,entry.Name.ToUpperInvariant(),spec);
                        } catch(Exception e){Warn(mod.staticID+"/"+entry.Name,e.Message);}
                    }
                    if(pack.Keys.Count>0)Packs.Add(pack);
                    Debug.Log("[DuplicantStudio] "+mod.staticID+" registered "+pack.Keys.Count+"/"+people.Count+" characters");
                }catch(Exception e){Warn(mod.staticID+"/"+FileName,e.Message);}
            }
        }

        static string Part(string input,string prefix,out int index){
            Require(!string.IsNullOrEmpty(input),"Missing "+prefix+" ID");
            if(Regex.IsMatch(input,@"\A[1-9][0-9]{0,2}\z")&&int.TryParse(input,out index)){
                return prefix+index.ToString("000");
            }
            Require(Regex.IsMatch(input,@"\A"+prefix+@"[a-z][a-z0-9_]{1,95}\z"),"Invalid symbol "+input);
            index=1; // Vanilla fallback for panels which read the numeric fields directly.
            return input;
        }
        static void Register(Db db,KMod.Mod mod,Pack pack,string key,CharacterSpec c){
            Require(Regex.IsMatch(key,@"\A[A-Z][A-Z0-9_]{1,95}\z"),"Invalid character ID");
            Require(!db.Personalities.resources.Any(p=>p.IdHash==new HashedString(key)||
                string.Equals(p.nameStringKey,key,StringComparison.OrdinalIgnoreCase)),"Duplicate character ID");
            Require(pack.Id==Core||!key.StartsWith("OSC_TANJIROLUCY_",StringComparison.Ordinal),"Reserved ID");
            Require(!string.IsNullOrWhiteSpace(c.Name)&&Plain(c.Name,64)&&Plain(c.Description,512)
                &&(c.NameZh==null||Plain(c.NameZh,64))&&(c.DescriptionZh==null||Plain(c.DescriptionZh,512))
                &&new[]{c.HairName,c.BodyName,c.FaceName,c.PantsName}.All(n=>n==null||Plain(n,64)),"Invalid text");
            Require(c.HeadShape>=1&&c.HeadShape<=999&&c.Eyes>=1&&c.Eyes<=999,"Invalid head or eyes");
            Require(new[]{"Male","Female","NB"}.Contains(c.Gender),"Invalid Gender");
            Require(Stress.Contains(c.StressTrait)&&db.traits.TryGet(c.StressTrait)!=null,"Invalid StressTrait");
            Require(Joy.Contains(c.JoyTrait)&&db.traits.TryGet(c.JoyTrait)!=null,"Invalid JoyTrait");
            bool chinese=Ui.Chinese;
            string name=chinese&&!string.IsNullOrWhiteSpace(c.NameZh)?c.NameZh:c.Name;
            string desc=chinese&&!string.IsNullOrWhiteSpace(c.DescriptionZh)?c.DescriptionZh:c.Description;
            var look=new Look { Hair=Part(c.Hair,"hair_",out int hair),Coat=Part(c.Body,"torso_",out int body),
                Skin="headshape_"+c.HeadShape.ToString("000"),Eyes="eyes_"+c.Eyes.ToString("000") };
            if(c.Face!=null){
                Require(c.Face.StartsWith("headshape_",StringComparison.Ordinal),"Invalid Face");
                look.Face=Part(c.Face,"headshape_",out _);
            }
            if(c.Pants!=null){
                Require(c.Pants.StartsWith("pelvis_",StringComparison.Ordinal),"Invalid Pants");
                look.Pants=Part(c.Pants,"pelvis_",out _);
            }
            var slots=db.AccessorySlots;
            // Validate every part before adding anything. A bad sleeve must not
            // leave half an outfit in the gallery or invalidate other entries.
            KAnimFile anim=null;
            if(c.Anim!=null){
                Require(Regex.IsMatch(c.Anim,@"\A[a-z][a-z0-9_]{0,110}\z")&&
                    Directory.Exists(Path.Combine(mod.ContentPath,"anim","assets",c.Anim))&&
                    Assets.TryGetAnim(c.Anim+"_kanim",out anim)&&anim!=null&&anim.GetData()?.build!=null,"Missing KAnim "+c.Anim);
            }
            var pending=new List<System.Action>();
            void CheckPart(AccessorySlot slot,string id,bool ownSymbol,int[] frames=null){
                var current=slot.Lookup(id);
                var symbol=anim?.GetData().build.GetSymbol(id);
                // Loading another author's pack first must never silently satisfy
                // a missing symbol. The owning KAnim must be named by this entry.
                if(ownSymbol)Require(symbol!=null,"Missing "+id+" in this character's Anim");
                if(ownSymbol&&frames!=null)
                    Require(symbol.frameLookup!=null&&frames.All(n=>n<symbol.frameLookup.Length&&symbol.frameLookup[n]>=0),"Incomplete animation frames for "+id);
                if(current!=null){
                    Require(current.Id==id&&(symbol==null||current.animFile==anim),"Conflicting symbol "+id);
                    return;
                }
                Require(ownSymbol&&symbol!=null&&HashCache.Get().Get(symbol.hash)==id,"Missing "+id);
                pending.Add(()=>{
                    var a=new Accessory(id,db.Accessories,slot,anim.batchTag,symbol,anim);
                    slot.accessories.Add(a);
                    HashCache.Get().Add(a.IdHash.HashValue,id);
                    db.ResourceTable.Add(a);
                });
            }
            bool ownHair=!int.TryParse(c.Hair,out _)&&!BuiltinPart(look.Hair);
            bool ownBody=!int.TryParse(c.Body,out _)&&!BuiltinPart(look.Coat);
            CheckPart(slots.Hair,look.Hair,ownHair); CheckPart(slots.HatHair,"hat_"+look.Hair,ownHair);
            CheckPart(slots.Body,look.Coat,ownBody);
            CheckPart(slots.Arm,Look.Derived(look.Coat,"torso_","arm_sleeve_"),ownBody);
            CheckPart(slots.ArmLower,Look.Derived(look.Coat,"torso_","arm_lower_sleeve_"),ownBody);
            void OptionalTrim(AccessorySlot slot,string id,bool own,int[] frames){
                if(own&&anim?.GetData().build.GetSymbol(id)!=null)CheckPart(slot,id,true,frames);
            }
            OptionalTrim(slots.Neck,Look.Derived(look.Coat,"torso_","neck_"),ownBody,new[]{0,1});
            var skin=look.Copy();skin.Face=null;
            Require(skin.Parts().Skip(2).Take(6).All(x=>x!=null),"Unavailable head or eyes");
            if(c.EyeStyle!=null){
                Require(c.EyeStyle.StartsWith("eyes_",StringComparison.Ordinal),"Invalid EyeStyle");
                look.Eyes=Part(c.EyeStyle,"eyes_",out _);
                CheckPart(slots.Eyes,look.Eyes,!BuiltinPart(look.Eyes),Enumerable.Range(0,45).Where(i=>i!=28).ToArray());
            }
            if(c.Face!=null)CheckPart(slots.HeadShape,c.Face,!BuiltinPart(c.Face),new[]{0,1,2,3});
            if(c.Pants!=null){
                bool own=!BuiltinPart(c.Pants);
                var frames=Enumerable.Range(0,27).Where(i=>i<5||i>=10).ToArray();
                CheckPart(slots.Pelvis,c.Pants,own,frames);
                OptionalTrim(slots.Belt,Look.Derived(c.Pants,"pelvis_","belt_"),own,frames);
                CheckPart(slots.Leg,Look.Derived(c.Pants,"pelvis_","leg_"),own,new[]{0,1,2,3});
                OptionalTrim(slots.Foot,Look.Derived(c.Pants,"pelvis_","foot_"),own,new[]{0,1,2,3});
            }
            var template=db.Personalities.resources.First(p=>Roster.Standard(p)&&!p.Disabled);
            var sticker=db.Personalities.resources.FirstOrDefault(p=>p.joyTrait=="StickerBomber"&&!string.IsNullOrEmpty(p.stickerType));
            var actor=new Personality(key,name,c.Gender.ToUpperInvariant(),template.personalityType,
                c.StressTrait,c.JoyTrait,sticker?.stickerType??template.stickerType,"",
                c.HeadShape,c.HeadShape,0,c.Eyes,hair,body,0,0,0,0,0,0,c.HeadShape,c.HeadShape,
                desc,c.Printable&&c.StartingMinion,template.graveStone,GameTags.Minions.Models.Standard,0){Disabled=!c.Printable};
            foreach(var add in pending)add();
            string prefix="STRINGS.DUPLICANTS.PERSONALITIES."+key;
            Strings.Add(prefix+".NAME",name);Strings.Add(prefix+".DESC",desc);
            db.Personalities.Add(actor);
            Looks.Add(key,look);Sources.Add(key,pack);pack.Keys.Add(key);
            if(c.EyeStyle!=null&&!Labels.ContainsKey(c.EyeStyle))
                Labels[c.EyeStyle]=pack.Id==Core?Ui.T("渐彩眼","Prism Eyes"):name;
            if(!int.TryParse(c.Hair,out _)&&!Labels.ContainsKey(look.Hair))Labels[look.Hair]=Ui.PartName(c.HairName,name);
            if(!int.TryParse(c.Body,out _)&&!Labels.ContainsKey(look.Coat))Labels[look.Coat]=Ui.PartName(c.BodyName,name);
            if(c.Face!=null){
                Faces.Add(c.Face);
                if(!Labels.ContainsKey(c.Face))Labels[c.Face]=Ui.PartName(c.FaceName,name);
            }
            if(c.Pants!=null&&!Labels.ContainsKey(c.Pants))Labels[c.Pants]=Ui.PartName(c.PantsName,name);
        }
    }
    [HarmonyPatch(typeof(MinionStartingStats),nameof(MinionStartingStats.CreateBodyData))]
    internal static class CharacterBody {
        [HarmonyPriority(Priority.Last)]
        static void Postfix(Personality p,ref KCompBuilder.BodyData __result){
            if(p?.nameStringKey!=null&&CharacterPacks.Looks.TryGetValue(p.nameStringKey,out var look))
                __result=look.Overlay(__result);
        }
    }
}
