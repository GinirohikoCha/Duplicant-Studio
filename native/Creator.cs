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
        // Let the browser resolve the fragment. Some OS file handlers strip it.
        internal static string ToolFile=>Path.Combine(Mod.CreatorDirectory,"locale",Ui.T("zh.html","en.html"));
        void OpenCreatorResource(bool folder){
            string path=folder?Mod.CreatorDirectory:ToolFile;
            if(!(folder?Directory.Exists(path):File.Exists(path)&&File.Exists(Path.Combine(Mod.CreatorDirectory,"ONI-Studio.html")))){
                Status(Ui.T("工具文件不完整，请检查模组的 Creator 文件夹，或在 Steam 里更新复制人工坊。","Creator files missing. Check the Creator folder or update Duplicant Studio on Steam."),true);
                return;
            }
            Application.OpenURL(new Uri(Path.GetFullPath(path)).AbsoluteUri);
            Status(folder?Ui.T("解压 DuplicantStudio-Authors.zip 可查看示例和制作指南。请把工程保存在模组目录外。","Extract DuplicantStudio-Authors.zip for examples and a guide. Save projects outside the mod folder."):
                Ui.T("素材工具会在默认浏览器中打开。若没有打开，请点「工具文件夹」，用浏览器打开 ONI-Studio.html。","Opening your browser. If it stays closed, click Tools Folder and open ONI-Studio.html in a browser."));
        }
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
            string[] genders={"NB","Female","Male"},sex={Ui.T("非二元","Nonbinary"),Ui.T("女","Female"),Ui.T("男","Male")};
            string[] stress={"UglyCrier","Aggressive","BingeEater","StressVomiter"},stressText={Ui.T("大哭","Ugly Crier"),Ui.T("毁坏","Destructive"),Ui.T("狂吃","Binge Eater"),Ui.T("呕吐","Vomiter")};
            string[] joy={"SuperProductive","BalloonArtist","SparkleStreaker","StickerBomber"},joyText={Ui.T("超级生产力","Super Productive"),Ui.T("气球艺术家","Balloon Artist"),Ui.T("闪光飞奔者","Sparkle Streaker"),Ui.T("贴纸炸弹人","Sticker Bomber")};
            void Label(string title,int x,int y,int width=550)=>TextAt(content,title,x,y,width,32,17,Pale,TextAlignmentOptions.Left);
            void UpdateName(string value){
                draftName=value;
                subject.text=string.IsNullOrWhiteSpace(value)?Ui.T("新角色","New Duplicant"):value.Trim();
            }
            UpdateName(draftName);
            Label(Ui.T("角色名","Name"),487,85);
            Entry("CharacterName",draftName,Ui.T("给这名复制人起个名字","Name your Duplicant"),121,24,UpdateName);
            Label(Ui.T("个人简介","Bio"),487,183);
            Entry("CharacterBio",draftBio,Ui.T("选填，在游戏的个人资料中显示","Optional. Shown in the Duplicant's profile."),219,160,v=>draftBio=v);
            Label(Ui.T("性别","Gender"),487,284,145);Label(Ui.T("压力反应","Stress Response"),661,284,170);Label(Ui.T("喜悦反应","Overjoy Response"),850,284,180);
            Btn("Gender",sex[genderIndex]+"  ▶",485,320,157,48,()=>{genderIndex=(genderIndex+1)%3;Draw();});
            Btn("Stress",stressText[stressIndex]+"  ▶",659,320,172,48,()=>{stressIndex=(stressIndex+1)%4;Draw();});
            Btn("Joy",joyText[joyIndex]+"  ▶",848,320,201,48,()=>{joyIndex=(joyIndex+1)%4;Draw();});
            Label(Ui.T("出现位置","Availability"),487,389);
            Btn("Both",Ui.T("开局与打印舱","Start and Printing Pod"),485,425,273,47,()=>{startEligible=true;Draw();},startEligible);
            Btn("PrintOnly",Ui.T("仅打印舱","Printing Pod Only"),775,425,274,47,()=>{startEligible=false;Draw();},!startEligible);
            Label(Ui.T("自绘发型、脸型、上衣或裤子，可点「打开素材工具」导入 PNG。","Import hair, faces, tops and pants in the Art Editor."),487,498,560);
            Label(Ui.T("游戏内导出支持原版和内置部件。发布时请添加「复制人工坊」为前置。","Use base or built-in parts here. Set Duplicant Studio as required."),487,535);
            TextAt(content,"mods / config / OSC.DuplicantStudio / Exports",487,570,560,34,16,Mint,TextAlignmentOptions.Left);
            Btn("BackToLooks",Ui.T("返回搭配","Back to Outfits"),20,664,152,48,()=>ChangeMode(1));
            string folder=Directory.Exists(lastExport)?lastExport:Path.Combine(Library.Storage,"Exports");
            Btn("ToolsFolder",Ui.T("工具文件夹","Tools Folder"),286,664,182,48,()=>OpenCreatorResource(true));
            Btn("OpenTool",Ui.T("打开素材工具","Open Art Editor"),485,664,204,48,()=>OpenCreatorResource(false));
            Btn("ShowFolder",Ui.T("导出文件夹","Export Folder"),704,664,167,48,()=>Application.OpenURL(new Uri(folder).AbsoluteUri)).interactable=Directory.Exists(folder);
            Btn("ExportPack",Ui.T("导出角色包","Export Pack"),884,664,191,48,()=>{
                var name=draftName.Trim();var desc=draftBio.Trim();
                if(name.Length==0||!CharacterPacks.Plain(name,24)||!CharacterPacks.Plain(desc,160)){
                    Status(Ui.T("请填写角色名，文字中不能包含尖括号、花括号或控制字符。","Enter a name. Avoid angle brackets, braces and control characters."),true);return;
                }
                var spec=new CharacterSpec{Name=name,Description=desc,Gender=genders[genderIndex],
                    StressTrait=stress[stressIndex],JoyTrait=joy[joyIndex],StartingMinion=startEligible};
                try{lastExport=ExportPack(look,spec);}
                catch(InvalidOperationException ex){Status(ex.Message,true);return;}
                Draw();Status(Ui.T("已导出「","Exported “")+name+Ui.T("」。点「导出文件夹」查看，将整个文件夹复制到 mods/Local 即可测试。","”. Click Export Folder and copy the folder to mods/Local to test it."));
            },true);
        }
        internal static string ExportPack(Look look,CharacterSpec spec){
            int Number(string id,string prefix){
                if(id.StartsWith(prefix,StringComparison.Ordinal)&&int.TryParse(id.Substring(prefix.Length),out int n)&&n>0&&n<=999)return n;
                throw new InvalidOperationException(Ui.T("该部件来自其他扩展。请换用原版或内置部件，以免导出缺少素材的角色包。","This part belongs to another pack. Choose a base game or built-in part before exporting."));
            }
            spec.Hair=CharacterPacks.BuiltinPart(look.Hair)?look.Hair:Number(look.Hair,"hair_").ToString();
            spec.Body=CharacterPacks.BuiltinPart(look.Coat)?look.Coat:Number(look.Coat,"torso_").ToString();
            spec.HeadShape=Number(look.Skin,"headshape_");
            spec.EyeStyle=CharacterPacks.BuiltinPart(look.Eyes)?look.Eyes:null;
            spec.Eyes=spec.EyeStyle==null?Number(look.Eyes,"eyes_"):4;
            if((look.Face!=null&&!CharacterPacks.BuiltinPart(look.Face))||
               (look.Pants!="pelvis"&&!CharacterPacks.BuiltinPart(look.Pants)))
                throw new InvalidOperationException(Ui.T("请换用原版或内置的脸型和裤子后再导出。","Choose a default or built-in face and pants before exporting."));
            spec.Face=look.Face;spec.Pants=look.Pants=="pelvis"?null:look.Pants;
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
