using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using Newtonsoft.Json;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace OniStudio {
    public sealed partial class Studio {
        string draftName="",draftBio="",lastExport;
        int genderIndex,stressIndex,joyIndex;
        bool startEligible=true;
        TMP_InputField Entry(string id,string value,string hint,int top,int limit,System.Action<string> changed){
            var host=Frame(content,id,485,top,564,47,Dark);
            host.gameObject.SetActive(false);
            var viewport=Place(host,"TextArea",12,2,540,43);
            viewport.gameObject.AddComponent<RectMask2D>();
            var text=TextAt(viewport,"",0,0,540,43,18,Color.white,TextAlignmentOptions.Left);
            text.overflowMode=TextOverflowModes.Overflow;
            var placeholder=TextAt(viewport,hint,0,0,540,43,17,Pale,TextAlignmentOptions.Left);
            var field=host.gameObject.AddComponent<TMP_InputField>();
            field.targetGraphic=host.GetComponent<Plate>();field.textViewport=viewport;
            field.textComponent=text;field.placeholder=placeholder;field.richText=false;
            field.characterLimit=limit;field.lineType=TMP_InputField.LineType.SingleLine;
            field.text=value;field.onValueChanged.AddListener(v=>changed(v));
            field.onSelect.AddListener(_=>isEditing=true);
            field.onEndEdit.AddListener(_=>{if(this!=null&&isEditing)isEditing=false;});
            host.gameObject.SetActive(true);
            return field;
        }
        void Creator(){
            string[] genders={"NB","Female","Male"},sex={"非二元","女","男"};
            string[] stress={"UglyCrier","Aggressive","BingeEater","StressVomiter"},stressText={"大哭","毁坏","狂吃","呕吐"};
            string[] joy={"SuperProductive","BalloonArtist","SparkleStreaker","StickerBomber"},joyText={"超级生产力","气球艺术家","闪光飞奔者","贴纸炸弹人"};
            void Label(string title,int x,int y,int width=550)=>TextAt(content,title,x,y,width,32,17,Pale,TextAlignmentOptions.Left);
            void UpdateName(string value){
                draftName=value;
                subject.text=string.IsNullOrWhiteSpace(value)?"新角色":value.Trim();
            }
            UpdateName(draftName);
            Label("角色名",487,85);
            Entry("CharacterName",draftName,"给这名复制人起个名字",121,24,UpdateName);
            Label("个人简介",487,183);
            Entry("CharacterBio",draftBio,"选填，在游戏的个人资料中显示",219,160,v=>draftBio=v);
            Label("性别",487,284,145);Label("压力反应",661,284,170);Label("喜悦反应",850,284,180);
            Btn("Gender",sex[genderIndex]+"  ▶",485,320,157,48,()=>{genderIndex=(genderIndex+1)%3;Draw();});
            Btn("Stress",stressText[stressIndex]+"  ▶",659,320,172,48,()=>{stressIndex=(stressIndex+1)%4;Draw();});
            Btn("Joy",joyText[joyIndex]+"  ▶",848,320,201,48,()=>{joyIndex=(joyIndex+1)%4;Draw();});
            Label("出现位置",487,389);
            Btn("Both","开局与打印舱",485,425,273,47,()=>{startEligible=true;Draw();},startEligible);
            Btn("PrintOnly","仅打印舱",775,425,274,47,()=>{startEligible=false;Draw();},!startEligible);
            Label("每次导出都会新建一个角色包。可使用原版和内置角色的部件。",487,498,560);
            Label("发布时将「复制人工坊」添加为必需物品。",487,535);
            TextAt(content,"mods / config / OSC.DuplicantStudio / Exports",487,570,560,34,16,Mint,TextAlignmentOptions.Left);
            Btn("BackToLooks","返回搭配",20,664,152,48,()=>ChangeMode(1));
            string folder=Directory.Exists(lastExport)?lastExport:Path.Combine(Library.Storage,"Exports");
            Btn("ShowFolder","打开文件夹",704,664,167,48,()=>Application.OpenURL(new Uri(folder).AbsoluteUri)).interactable=Directory.Exists(folder);
            Btn("ExportPack","导出角色包",884,664,191,48,()=>{
                var name=draftName.Trim();var desc=draftBio.Trim();
                if(name.Length==0||!CharacterPacks.Plain(name,24)||!CharacterPacks.Plain(desc,160)){
                    Status("请填写角色名，文字中不能包含尖括号、花括号或控制字符。",true);return;
                }
                var spec=new CharacterSpec{Name=name,Description=desc,Gender=genders[genderIndex],
                    StressTrait=stress[stressIndex],JoyTrait=joy[joyIndex],StartingMinion=startEligible};
                try{lastExport=ExportPack(look,spec);}
                catch(InvalidOperationException ex){Status(ex.Message,true);return;}
                Draw();Status("已导出「"+name+"」。点「打开文件夹」查看，将整个文件夹复制到 mods/Local 即可测试。");
            },true);
        }
        internal static string ExportPack(Look look,CharacterSpec spec){
            int Number(string id,string prefix){
                if(id.StartsWith(prefix,StringComparison.Ordinal)&&int.TryParse(id.Substring(prefix.Length),out int n)&&n>0&&n<=999)return n;
                throw new InvalidOperationException("该部件来自其他扩展。请换用原版或内置部件，以免导出缺少素材的角色包。");
            }
            spec.Hair=CharacterPacks.BuiltinPart(look.Hair)?look.Hair:Number(look.Hair,"hair_").ToString();
            spec.Body=CharacterPacks.BuiltinPart(look.Coat)?look.Coat:Number(look.Coat,"torso_").ToString();
            spec.HeadShape=Number(look.Skin,"headshape_");spec.Eyes=Number(look.Eyes,"eyes_");
            var id="Crew_"+Guid.NewGuid().ToString("N").Substring(0,12);
            var directory=Path.Combine(Library.Storage,"Exports",id);
            var people=new Dictionary<string,CharacterSpec>{{"OSC_"+id.ToUpperInvariant()+"_01",spec}};
            var manifest=new {Schema=1,Requires=CharacterPacks.Core,Characters=people};
            var json=JsonConvert.SerializeObject(manifest,Formatting.Indented,new JsonSerializerSettings{NullValueHandling=NullValueHandling.Ignore});
            var utf8=new UTF8Encoding(false);
            Directory.CreateDirectory(Path.Combine(directory,"strings"));
            File.WriteAllText(Path.Combine(directory,"strings","duplicant-studio.json"),json+"\n",utf8);
            File.WriteAllText(Path.Combine(directory,"mod_info.yaml"),"minimumSupportedBuild: 766861\nversion: 1.0.0\nAPIVersion: 2\n",utf8);
            File.WriteAllText(Path.Combine(directory,"mod.yaml"),"title: "+JsonConvert.ToString(spec.Name)+
                "\ndescription: \"角色扩展，需要复制人工坊 | Requires Duplicant Studio (OSC.DuplicantStudio).\"\nstaticID: \"OSC."+id+"\"\n",utf8);
            return directory;
        }
    }
}
