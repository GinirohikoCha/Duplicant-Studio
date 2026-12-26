using System;
using System.Collections.Generic;
using System.Linq;
using TMPro;
using UnityEngine;
using UnityEngine.UI;
using Body = KCompBuilder.BodyData;
using Run = System.Action;

namespace OniStudio {
    public sealed partial class Studio : KScreen {
        internal static Studio Current;
        internal static readonly Color32 Pink=new Color32(182,62,103,255);
        static readonly Color32 Dark=new Color32(33,37,54,255), Panel=new Color32(54,61,82,255),
            Raised=new Color32(80,89,114,255), Line=new Color32(100,109,130,255),
            Pale=new Color32(216,223,242,255), Gold=new Color32(255,215,122,255), Mint=new Color32(133,235,215,255);
        RectTransform panel;
        RectTransform content;
        int category,page,peoplePage,poolPage,mode,strip;
        const int PerPage=8;
        TextMeshProUGUI message,subject;
        string lookTitle;
        List<Personality> actors;
        List<string> expansionLooks;
        int actorSource,poolSource;
        Personality initialActor,picked;
        Roster roster;
        bool starter,canChoose;
        List<int> slots;
        readonly Dictionary<int,Look> saved=new Dictionary<int,Look>();
        static readonly Color32 Steel=new Color32(51,65,82,255), Sea=new Color32(39,112,124,255);
        List<string>[] choices;
        Look original,look;
        Body basis;
        KBatchedAnimController preview;
        string motion="idle_default";
        bool frozen;
        TextMeshProUGUI freezeLabel;
        Accessorizer receiver;
        MinionIdentity dupe;
        CharacterContainer card;
        MinionStartingStats stats;
        int slot;
        bool previewOnly,overwrite,coatSelected,pantsSelected;
        bool pausedByStudio;

        internal static void Open(MinionIdentity live=null, CharacterContainer candidate=null, Accessorizer previewTarget=null) {
            if(Current!=null)return;
            Studio ui=null;
            try {
                var host=(Game.Instance!=null)?GameScreenManager.Instance.ssOverlayCanvas:FrontEndManager.Instance.gameObject;
                var go=new GameObject("OSC_DuplicantStudio",typeof(RectTransform));
                go.transform.SetParent(host.transform,false);
                var r=(RectTransform)go.transform; r.anchorMin=Vector2.zero;r.anchorMax=Vector2.one;r.offsetMin=r.offsetMax=Vector2.zero;
                var canvas=go.AddComponent<Canvas>();
                if(canvas.isRootCanvas){canvas.renderMode=RenderMode.ScreenSpaceOverlay;go.AddComponent<CanvasScaler>();}
                else canvas.overrideSorting=true;
                canvas.sortingOrder=60;
                canvas.additionalShaderChannels=AdditionalCanvasShaderChannels.TexCoord1|AdditionalCanvasShaderChannels.Normal|AdditionalCanvasShaderChannels.Tangent;
                go.AddComponent<GraphicRaycaster>();
                go.AddComponent<Image>().color=new Color32(8,12,25,211);
                ui=go.AddComponent<Studio>();Current=ui;
                ui.dupe=live;ui.card=candidate;ui.stats=candidate?.Stats;
                ui.receiver=live!=null?live.GetComponent<Accessorizer>():previewTarget;
                ui.previewOnly=live==null&&candidate==null;
                ui.Activate();ui.Construct();
            } catch(Exception ex){Debug.LogWarning("[DuplicantStudio] Open: "+ex);if(ui!=null)ui.Deactivate();}
        }
        public override bool IsModal()=>true;
        public override float GetSortKey()=>MODAL_SCREEN_SORT_KEY;
        public override void OnKeyDown(KButtonEvent e){
            if(isEditing){e.Consumed=true;return;}
            if(e.TryConsume(Action.Escape)||e.TryConsume(Action.MouseRight)) {
                Deactivate();
            }
            e.Consumed=true;
        }
        public override void OnKeyUp(KButtonEvent e){e.Consumed=true;}
        protected override void OnDeactivate(){
            if(isEditing)isEditing=false;
            // KScreen schedules destruction for the end of the frame.
            var raycaster=GetComponent<GraphicRaycaster>();
            if(raycaster!=null)raycaster.enabled=false;
            if(Current==this)Current=null;
            if(pausedByStudio && SpeedControlScreen.Instance!=null)SpeedControlScreen.Instance.Unpause(false);
            base.OnDeactivate();
        }
        static RectTransform Place(Transform parent,string id,float x,float y,float w,float h){
            var go=new GameObject(id,typeof(RectTransform));
            var r=(RectTransform)go.transform; r.SetParent(parent,false);
            r.anchorMin=r.anchorMax=r.pivot=new Vector2(0,1); r.sizeDelta=new Vector2(w,h);r.anchoredPosition=new Vector2(x,-y);
            return r;
        }
        internal static RectTransform Box(Transform parent,string id,float x,float y,float w,float h,Color color){
            var r=Place(parent,id,x,y,w,h);var img=r.gameObject.AddComponent<Image>();img.color=color;
            return r;
        }
        internal static TextMeshProUGUI TextAt(Transform parent,string str,float x,float y,float w,float h,float size,Color color,TextAlignmentOptions align=TextAlignmentOptions.Center){
            var r=Place(parent,"Label",x,y,w,h);
            var t=r.gameObject.AddComponent<TextMeshProUGUI>();
            if(MenuEntry.Font!=null)t.font=MenuEntry.Font;
            t.fontSize=size; t.color=color;
            if(!Ui.Chinese&&size>=15){
                t.enableAutoSizing=true;t.fontSizeMax=size;t.fontSizeMin=Math.Max(12,size*.75f);
            }t.alignment=align;t.richText=false;t.textWrappingMode=TextWrappingModes.NoWrap;
            t.overflowMode=TextOverflowModes.Ellipsis;t.raycastTarget=false;t.text=str;
            return t;
        }
        internal static Button ButtonAt(Transform parent,string id,string text,float x,float y,float w,float h,Color tint,Run action,int size=17){
            var r=Place(parent,id,x,y,w,h);var plate=r.gameObject.AddComponent<Plate>();plate.color=tint;
            var b=r.gameObject.AddComponent<Button>();b.targetGraphic=plate;
            var c=b.colors;c.highlightedColor=new Color(1.25f,1.25f,1.25f);c.pressedColor=new Color(.72f,.72f,.72f);c.fadeDuration=.07f;b.colors=c;
            var n=b.navigation;n.mode=Navigation.Mode.None;b.navigation=n;
            if(text.Length>0)TextAt(r,text,2,0,w-4,h,size,Color.white);
            b.onClick.AddListener(()=>{
                try{action();}
                catch(Exception ex){Debug.LogWarning("[DuplicantStudio] "+ex);Current?.Status(ex is InvalidOperationException?ex.Message:Ui.T("操作失败，请检查部件和配置。","Could not apply changes. Check the parts and your settings."),true);}
            });return b;
        }
        void Status(string text,bool alert=false){message.text=text;message.color=alert?Gold:Mint;}
        void Fit(){
            if(panel==null)return;
            var size=((RectTransform)transform).rect.size;
            if(size.x<10||size.y<10)return;
            panel.localScale=Vector3.one*Mathf.Min(1.16f,Mathf.Min((size.x-36)/1100f,(size.y-36)/732f));
        }
        void OnRectTransformDimensionsChange(){Fit();}
        RectTransform Frame(Transform parent,string id,int x,int y,int w,int h,Color color,bool grid=false){
            var r=Place(parent,id,x,y,w,h);var plate=r.gameObject.AddComponent<Plate>();
            plate.chamber=grid;plate.color=color;return r;
        }
        Button Btn(string id,string name,int x,int y,int w,int h,Run action,bool primary=false,int size=18)=>
            ButtonAt(content,id,name,x,y,w,h,primary?Pink:Steel,action,size);
        void Construct(){
            if(dupe!=null&&SpeedControlScreen.Instance!=null&&!SpeedControlScreen.Instance.IsPaused){SpeedControlScreen.Instance.Pause(false);pausedByStudio=true;}
            starter=card!=null&&Roll.IsStarter(card);
            canChoose=starter&&Roll.CanSelect(card);
            actors=Roster.All(canChoose);
            expansionLooks=CharacterPacks.Packs.Where(p=>p.Id!=CharacterPacks.Core)
                .SelectMany(p=>p.Keys).Where(k=>Library.Actor(k)?.Disabled==false).ToList();
            initialActor=dupe!=null?Db.Get().Personalities.Get(dupe.personalityResourceId):stats?.personality;
            if(!Roster.Standard(initialActor))initialActor=actors.First();
            picked=initialActor;
            basis=MinionStartingStats.CreateBodyData(initialActor);
            original=receiver!=null&&Roster.Standard(stats?.personality??initialActor)?Look.Current(receiver):Look.From(basis);
            if(!original.Valid())original=Look.From(basis);
            if(!original.Valid())original=Look.From(MinionStartingStats.CreateBodyData(actors.First()));
            look=original.Copy();
            choices=Library.Choices(original);
            foreach(var opts in choices){
                var fav=opts.Where(v=>v!=null&&(CharacterPacks.Labels.ContainsKey(v)||v.Contains("_osc_")))
                    .OrderBy(v=>v.EndsWith("7e85383a")?0:v.EndsWith("5b9d8ea2")?1:2).ToList();
                opts.RemoveAll(v=>fav.Contains(v));opts.InsertRange(0,fav);
            }
            slots=Library.OutfitSlots();
            foreach(int id in slots)saved[id]=Library.TryRead(id);
            slot=slots.First(id=>saved[id]==null);
            mode=canChoose?0:1;
            roster=Roster.Current.Clone();
            panel=Frame(transform,"Panel",0,0,1100,732,new Color32(37,46,60,255));
            panel.pivot=panel.anchorMin=panel.anchorMax=new Vector2(.5f,.5f);panel.anchoredPosition=Vector2.zero;Fit();
            TextAt(panel,Ui.T("复制人工坊","Duplicant Studio"),30,6,244,54,Ui.Chinese?27:23,Color.white,TextAlignmentOptions.Left).fontStyle=FontStyles.Bold;
            string who=dupe!=null?dupe.GetProperName():stats?.Name;
            TextAt(panel,previewOnly?"":(starter?Ui.T("开局  /  ","Start  /  "):Ui.T("换装  /  ","Style  /  "))+who,279,8,208,50,16,Pale,TextAlignmentOptions.Left);
            ButtonAt(panel,"Close","×",1039,12,43,42,Pink,Deactivate,28);
            var stage=Frame(panel,"Chamber",20,68,425,554,new Color32(32,88,108,255),true);
            Frame(stage,"Tag",92,0,241,53,Steel);
            subject=TextAt(stage,"",96,4,233,43,24,Color.white);
            subject.fontStyle=FontStyles.Bold;
            ButtonAt(stage,"Turn",Ui.T("镜像","Flip"),18,438,92,45,Steel,()=>preview.FlipX=!preview.FlipX,18);
            ButtonAt(stage,"Idle",Ui.T("待机","Idle"),117,438,92,45,Steel,()=>Animate("idle_default"),18);
            ButtonAt(stage,"Side",Ui.T("侧身","Side"),216,438,92,45,Steel,()=>Animate("ladder_idle",.282f),18);
            freezeLabel=ButtonAt(stage,"Freeze",Ui.T("定格","Freeze"),315,438,92,45,Sea,Freeze,18).GetComponentInChildren<TextMeshProUGUI>();
            ButtonAt(stage,"Walk",Ui.T("行走","Walk"),18,490,92,45,Steel,()=>Animate("floor_floor_1_0_loop",.284f),18);
            ButtonAt(stage,"Bend",Ui.T("弯腰","Bend"),117,490,92,45,Steel,()=>Animate("idle_slouch"),18);
            ButtonAt(stage,"Climb",Ui.T("爬梯","Climb"),216,490,92,45,Steel,()=>Animate("ladder_climb_up_loop",.265f),18);
            ButtonAt(stage,"Cheer",Ui.T("欢呼","Cheer"),315,490,92,45,Steel,()=>Animate("cheer_loop",.258f),18);
            preview=Portrait(stage,55,74,316,354,.303f);
            preview.AddAnimOverrides(Assets.GetAnim("anim_loco_walk_kanim"));
            preview.AddAnimOverrides(Assets.GetAnim("anim_climb_slow_kanim"));
            message=TextAt(panel,"",28,624,1044,34,16,Mint,TextAlignmentOptions.Left);
            Frame(panel,"Tray",456,68,624,554,new Color32(15,25,36,255));
            ResetLook();Draw();
            if(Library.Actor(Library.Tanjiro)==null||Library.Actor(Library.Lucy)==null)Status(Ui.T("内置角色加载不完整，请核对复制人工坊文件，并停用旧版双人包。","Missing built-in characters. Check the mod files and disable the old two-character pack."),true);
            Debug.Log("[DuplicantStudio] Screen ready. "+mode+" Parts: "+string.Join(",",choices.Select(l=>l.Count.ToString()).ToArray())+". Actors: "+actors.Count);
        }
        internal KBatchedAnimController Portrait(Transform parent,int x,int y,int w,int h,float scale){
            // FullMinionUIPortrait scales each axis separately. Fit by height
            // and preserve the 100:120 reference box, centred on the foot line.
            float width=h*(100f/120f);
            var holder=Place(parent,"Preview",x+(w-width)/2f,y,width,h);
            var go=Util.KInstantiateUI(Assets.GetPrefab(FullMinionUIPortrait.ID),holder.gameObject,true);
            var model=go.GetComponent<KBatchedAnimController>();
            // Only the new UI copy is silent. World clips can carry footsteps
            // and interaction events which have no building or target in a menu.
            model.Stop();
            HarmonyLib.Traverse.Create(model).Field<AnimEventManager>("aem").Value=null;
            model.animScale=scale;model.Play("idle_default",KAnim.PlayMode.Loop);model.SetDirty();
            foreach(var g in go.GetComponentsInChildren<Graphic>(true))g.raycastTarget=false;
            return model;
        }
        internal static void Dress(KBatchedAnimController model,Body data){
            var a=model.GetComponent<Accessorizer>();a.bodyData=data;a.ApplyBodyData(data);
        }
        void Animate(string clip,float scale=.303f){
            if(preview.GetAnim(clip)==null){Status(Ui.T("当前游戏版本缺少此动作。","This animation is unavailable in your game version."),true);return;}
            motion=clip;frozen=false;freezeLabel.text=Ui.T("定格","Freeze");
            preview.animScale=scale;
            preview.Play(clip,KAnim.PlayMode.Loop);preview.SetDirty();
        }
        void Freeze(){
            int frames=preview.GetCurrentNumFrames();
            if(frames<=0)return;
            float position=(Mathf.Clamp(preview.currentFrame,0,frames-1)+.1f)/frames;
            frozen=!frozen;freezeLabel.text=frozen?Ui.T("继续","Resume"):Ui.T("定格","Freeze");
            preview.Play(motion,KAnim.PlayMode.Loop,frozen?0f:1f);
            preview.SetPositionPercent(position);preview.SetDirty();
        }
        void ShowLook(Look next,string name,bool changeCoat=true,bool changePants=true){
            if(next==null||!next.Valid()){Status(Ui.T("该套装所需的部件没有载入。","Some parts of this outfit are missing."),true);return;}
            coatSelected=changeCoat;pantsSelected=changePants;
            look=next.Copy();lookTitle=name;subject.text=name;overwrite=false;Dress(preview,look.Overlay(basis));
        }
        void ResetLook(){
            picked=initialActor;ShowLook(original,previewOnly?picked.Name:stats?.Name??dupe?.GetProperName()??picked.Name,false,false);
            page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
            Status(canChoose?Ui.T("选择角色会按游戏规则重抽特质。只改外观请切换到「搭配套装」。","Picking a character rerolls traits. To keep the current stats, use Outfits."):Ui.T("点击部件即时试穿，保存的套装可跨存档使用。","Try on parts and save outfits to use across colonies."));
        }
        void ChangeMode(int next){
            mode=next;overwrite=false;
            if(next==0){
                ResetLook();peoplePage=actorSource=0;
                if(!canChoose)Status(Ui.T("这里可以预览角色。开局选人卡可指定角色，已有复制人只更改外观。","Preview the cast here. Pick a character at game start or change an existing Duplicant’s look."));
            }else if(next==1){
                page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
                Status(Ui.T("更换上衣或裤子会取下对应的衣橱装扮，保留其他装备。","Changing a top or pants removes the matching wardrobe layer. Equipment stays on."));
            }else Status(Ui.T("勾选可随机出现的角色，保存后对之后的候选生效。手动选人不受限制。","Choose who can appear in random rolls, then save. Manual picks are unaffected."));
            Draw();
        }
        void Draw(){
            if(isEditing)isEditing=false;
            subject.text=lookTitle;
            if(content!=null){content.gameObject.SetActive(false);Destroy(content.gameObject);}
            content=Place(panel,"Controls",0,0,1100,732);
            if(previewOnly)Btn("CreatePack",Ui.T("制作角色包","Create Pack"),287,11,164,44,()=>{
                mode=3;Draw();Status(Ui.T("每次导出都会在本机新建一个角色包。点「工具文件夹」可找到作者工具包和示例。","Each export creates a new local pack. Click Tools Folder for the Creator Kit and examples."));
            },mode==3,18);
            string[] tabs={Ui.T("选择角色","Characters"),Ui.T("搭配套装","Outfits"),Ui.T("随机名单","Rosters")};
            for(int i=0;i<3;i++){
                int k=i;Btn("Tab"+i,tabs[i],508+174*i,11,168,44,()=>ChangeMode(k),mode==i,19);
            }
            if(mode==0)People();else if(mode==1)Wardrobe();else if(mode==3)Creator();else Pool();
        }
        void Pager(int current,int total,int y,Action<int> move){
            Btn("PagePrev",Ui.T("上一页","Previous"),566,y,113,36,()=>move((current+total-1)%total),false,16).interactable=total>1;
            TextAt(content,(current+1)+"   /   "+total,685,y,160,36,17,Color.white);
            Btn("PageNext",Ui.T("下一页","Next"),853,y,113,36,()=>move((current+1)%total),false,16).interactable=total>1;
        }
        Button Card(string id,string caption,int x,int y,int width,int h,bool selected,Run run,Look outfit,Personality actor=null){
            var b=Btn(id,"",x,y,width,h,run);
            var r=b.transform;var p=b.GetComponent<Plate>();p.selected=selected;if(selected)p.color=Sea;
            if(outfit!=null&&outfit.Valid()){
                var model=Portrait(r,6,9,width-12,h-44,h>180?.278f:.26f);
                Dress(model,outfit.Overlay(actor==null?basis:MinionStartingStats.CreateBodyData(actor)));
            }else TextAt(r,"＋",7,8,width-14,h-44,36,Pale);
            Box(r,"Caption",5,h-30,width-10,25,new Color32(15,24,35,206)).GetComponent<Image>().raycastTarget=false;
            TextAt(r,caption,5,h-31,width-10,26,16,Color.white);
            return b;
        }
        List<Personality> FilterBySource(List<Personality> list,bool pool){
            var sources=CharacterPacks.Packs.Where(pack=>list.Any(a=>pack.Keys.Contains(a.nameStringKey))).ToList();
            int index=pool?poolSource:actorSource;
            if(index>sources.Count)index=0;
            var active=index==0?null:sources[index-1];
            var visible=active==null?list:list.Where(a=>active.Keys.Contains(a.nameStringKey)).ToList();
            int x=pool?468:648,w=pool?239:412;
            void Cycle(int step){
                int next=(index+step+sources.Count+1)%(sources.Count+1);
                if(pool){poolSource=next;poolPage=0;}
                else{actorSource=next;peoplePage=0;}
                Draw();
                Status(Ui.T("使用左右箭头切换角色来源。","Use the arrows to switch packs. ")+(pool?Ui.T("名单勾选在保存后生效。","Save the rosters to apply your changes."):Ui.T("点选角色查看外观。","Pick a character to preview.")));
            }
            Btn("SourcePrev","◀",x,79,35,39,()=>Cycle(-1),false,14).interactable=sources.Count>0;
            Btn("SourceNext","▶",x+w-35,79,35,39,()=>Cycle(1),false,14).interactable=sources.Count>0;
            TextAt(content,active?.Title??Ui.T("全部来源","All Packs"),x+38,78,w-76,41,17,Mint);
            return visible;
        }
        void People(){
            TextAt(content,canChoose?Ui.T("开局候选","Starting Crew"):Ui.T("角色图鉴","Characters"),470,75,164,44,22,Color.white);
            var visible=FilterBySource(actors,false);
            for(int i=0;i<8&&peoplePage*8+i<visible.Count;i++){
                var actor=visible[peoplePage*8+i];var outfit=Look.From(MinionStartingStats.CreateBodyData(actor));
                bool taken=canChoose&&Roll.Taken(card,actor);
                var button=Card("Actor"+i,taken?Ui.T("已选  ","Taken  ")+actor.Name:actor.Name,470+i%4*149,127+i/4*215,143,207,
                    picked==actor,()=>{
                        picked=actor;ShowLook(outfit,actor.Name);
                        string source=CharacterPacks.Sources.TryGetValue(actor.nameStringKey,out var pack)?pack.Title+"  /  ":"";
                        Status(source+(canChoose?Ui.T("选定「","Choosing ")+actor.Name+Ui.T("」将重抽这张卡的特质和兴趣。"," will reroll this card’s traits and interests."):Ui.T("可切换到「搭配套装」修改或保存这套外观。","Open Outfits to edit or save this look.")));
                        Draw();
                    },outfit,actor);
                button.interactable=!taken&&outfit.Valid();
            }
            Pager(peoplePage,Math.Max(1,(visible.Count+7)/8),571,p=>{peoplePage=p;Draw();});
            Btn("Reset",Ui.T("还原","Reset"),20,664,129,48,()=>{actorSource=peoplePage=0;ResetLook();Draw();});
            Btn("Edit",Ui.T("搭配套装","Outfits"),733,664,163,48,()=>ChangeMode(1));
            Btn("Done",canChoose?Ui.T("选定角色","Confirm"):previewOnly?Ui.T("完成","Done"):Ui.T("应用外观","Apply Look"),907,664,173,48,()=>{
                if(canChoose){
                    if(card==null||card.Stats!=stats||!Roll.CanSelect(card)||Roll.Taken(card,picked)){Status(Ui.T("候选人已变化，请重新选择。","The candidates changed. Please select again."),true);return;}
                    if(picked!=stats.personality)Roll.Select(card,picked);
                    Deactivate();
                }else Apply();
            },true).interactable=visible.Contains(picked);
        }
        bool Same(Look other)=>other!=null&&look.Hair==other.Hair&&look.Coat==other.Coat&&look.Eyes==other.Eyes&&look.Skin==other.Skin&&look.Face==other.Face&&look.Pants==other.Pants;
        void Wardrobe(){
            int total=2+slots.Count+expansionLooks.Count;
            int pages=(total+3)/4;
            Btn("StripPrev","◀",463,80,34,173,()=>{strip=(strip+pages-1)%pages;Draw();},false,15);
            Btn("StripNext","▶",1041,80,34,173,()=>{strip=(strip+1)%pages;Draw();},false,15);
            for(int i=0;i<4&&strip*4+i<total;i++){
                int n=strip*4+i-1;
                if(n>slots.Count){
                    string key=expansionLooks[n-slots.Count-1];
                    var extra=Library.Preset(key);
                    var person=Library.Actor(key);
                    Card("PackLook"+i,person.Name,499+i*135,79,133,175,Same(extra),()=>{
                        ShowLook(extra,person.Name);
                        page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
                        Draw();Status(Ui.T("已试穿「","Trying on ")+person.Name+Ui.T("」。来源为"," from ")+CharacterPacks.Sources[key].Title+Ui.T("。","."));
                    },extra,person).interactable=extra!=null;
                    continue;
                }
                if(n>0)n=slots[n-1];
                var outfit=n<1?Library.Preset(n<0?Library.Tanjiro:Library.Lucy):saved[n];
                string title=n<0?Ui.T("炭治郎","Tanjiro"):n==0?Ui.T("露西","Lucy"):Ui.T("套装 ","Outfit ")+n.ToString("00");
                string id=n<0?"Tanjiro":n==0?"Lucy":"Suit"+n;
                var b=Card(id,title,499+i*135,79,133,175,n<=0?Same(outfit):n==slot&&Same(outfit),()=>{
                    if(n>0)slot=n;
                    if(outfit==null){SaveSlot();return;}
                    ShowLook(outfit,title);
                    page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
                    Draw();Status(Ui.T("已试穿「","Trying on ")+title+Ui.T("」。可继续替换单件。",". You can still change individual parts."));
                },outfit);
                b.interactable=outfit!=null||n>0;
            }
            var order=new[]{0,4,1,2,3,5};
            for(int i=0;i<order.Length;i++){
                int k=order[i];
                ButtonAt(content,"Slot"+k,Library.Titles[k],466+i*101,263,99,42,category==k?Sea:Steel,()=>{
                    category=k;page=Math.Max(0,choices[k].IndexOf(look.Get(k)))/PerPage;Draw();
                    if(k==2||k==4)Status(Ui.T("自绘脸型自带颜色。选择肤色可恢复原版脸型，眼睛仍可单独更换。","Painted faces include their color. Pick a skin to restore a base face. Eyes are separate."));
                },18);
            }
            var s=Db.Get().AccessorySlots;
            var type=new[]{s.Hair,s.Eyes,s.HeadShape,s.Body,s.HeadShape,s.Pelvis}[category];
            var items=choices[category];
            for(int i=0;i<PerPage&&page*PerPage+i<items.Count;i++){
                string item=items[page*PerPage+i];int x=468+151*(i%4),y=311+125*(i/4);
                bool selected=look.Get(category)==item&&(category!=2||look.Face==null);
                var tile=ButtonAt(content,"Part"+i,"",x,y,146,120,selected?Sea:Steel,()=>{
                    var next=look.Copy();next.Set(category,item);ShowLook(next,Ui.T("自定义搭配","Custom Look"),coatSelected||category==3,pantsSelected||category==5);Draw();
                    Status(Ui.T("已更换","Changed ")+Library.Titles[category]+Ui.T("。点击空套装可直接保存。",". Click an empty slot to save this look."));
                });
                tile.GetComponent<Plate>().selected=selected;
                if(category==0||category==4){
                    var sample=look.Copy();sample.Set(category,item);
                    Head(tile.transform,sample,73,44,77);
                }else if(category==5){
                    var sample=look.Copy();sample.Pants=item;
                    // Show the waist and both legs at the same scale as a
                    // top icon. Hide upper body layers only on this UI copy.
                    var model=Portrait(tile.transform,18,-137,110,217,.285f);
                    Dress(model,sample.Overlay(basis));
                    BaseMinionConfig.ConfigureSymbols(model.gameObject,false);
                    foreach(var part in new[]{"belt","pelvis","leg","foot"})model.SetSymbolVisiblity(part,true);
                    foreach(var part in new[]{"snapto_hair","snapto_eyes","snapto_mouth","snapto_headshape","arm_lower","arm_upper","hand"})
                        model.SetSymbolVisiblity(part,false);
                    model.Play("idle_default",KAnim.PlayMode.Loop,0f);
                    model.SetPositionPercent(0);model.SetDirty();
                }else Icon(tile.transform,type,item,18,8,110,77);
                TextAt(tile.transform,Library.Caption(item),6,85,134,28,16,Color.white);
            }
            Pager(page,Math.Max(1,(items.Count+7)/8),571,p=>{page=p;Draw();});
            Btn("SlotPrev","◀",21,665,41,46,()=>StepSlot(-1));
            TextAt(content,Ui.T("套装 ","Outfit ")+slot.ToString("00")+(saved[slot]==null?Ui.T("   空"," · Empty"):Ui.T("   已存"," · Saved")),65,665,149,46,17,Gold);
            Btn("SlotNext","▶",216,665,41,46,()=>StepSlot(1));
            Btn("Load",Ui.T("读取","Load"),267,665,75,46,()=>{ShowLook(saved[slot],Ui.T("套装 ","Outfit ")+slot.ToString("00"));page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/8;Draw();}).interactable=saved[slot]!=null;
            bool random=roster.Outfits.Contains(slot);
            ButtonAt(content,"RandomSuit",random?Ui.T("已加入随机搭配","In Random Pool"):Ui.T("加入随机搭配","Add to Pool"),354,665,165,46,random?Sea:Steel,()=>{
                if(!roster.Outfits.Remove(slot))roster.Outfits.Add(slot);
                var commit=Roster.Current.Clone();commit.Outfits=roster.Outfits.ToList();commit.Save();Draw();
                Status(random?Ui.T("该套装已退出随机搭配。","Removed this outfit from the random pool."):Ui.T("新生成的普通复制人会从已加入的套装中随机穿一套。","New regular Duplicants will wear a random outfit from the pool."));
            }).interactable=saved[slot]!=null&&saved[slot].Valid();
            Btn("Reset",Ui.T("还原","Reset"),586,664,123,48,()=>{ResetLook();Draw();});
            Btn("Save",Ui.T("保存套装","Save Outfit"),719,664,163,48,SaveSlot);
            Btn("Done",previewOnly?Ui.T("完成","Done"):Ui.T("应用外观","Apply Look"),892,664,188,48,Apply,true).interactable=previewOnly||Roster.Standard(stats?.personality??initialActor);
        }
        void Head(Transform parent,Look sample,int x,int y,int size){
            if(!sample.Valid())return;
            // Use the same skin, face and sockets as the large preview. A bare
            // atlas cell would centre the full transparent canvas, including earrings.
            int h=Mathf.RoundToInt(size*1.56f);
            var head=Portrait(parent,x-size/2,y-Mathf.RoundToInt(.39f*h),size,h,.29f);
            Dress(head,sample.Overlay(basis));
            BaseMinionConfig.ConfigureSymbols(head.gameObject,false);
            foreach(var part in new[]{"arm_lower","arm_upper","leg_skin"})head.SetSymbolVisiblity(part,false);
            head.Play("idle_default",KAnim.PlayMode.Loop,0f);
            head.SetPositionPercent(0);head.SetDirty();
        }
        void Icon(Transform parent,AccessorySlot type,string item,int x,int y,int w,int h){
            if(string.IsNullOrEmpty(item))return;
            var a=type.Lookup(item);if(a==null)return;
            var file=a.animFile??type.AnimFile;
            if(file==null||file.GetData()?.build?.GetSymbol(item)==null)return;
            var img=Place(parent,"Icon",x,y,w,h).gameObject.AddComponent<Image>();
            img.sprite=Def.GetUISpriteFromMultiObjectAnim(file,item,true,item);img.preserveAspect=true;img.raycastTarget=false;
        }
        void StepSlot(int delta){
            int index=(slots.IndexOf(slot)+delta+slots.Count)%slots.Count;
            slot=slots[index];strip=(index+2)/4;overwrite=false;Draw();
            Status(saved[slot]==null?Ui.T("这个位置可以保存当前搭配。","Save your current look in this empty slot."):Ui.T("点击「读取」试穿，点击「保存套装」可覆盖。","Click Load to try it on, or Save Outfit to overwrite it."));
        }
        void SaveSlot(){
            if(!overwrite&&saved[slot]!=null){overwrite=true;Status(Ui.T("再次点击保存会覆盖套装 ","Click Save Outfit again to overwrite Outfit ")+slot.ToString("00")+Ui.T("。","."),true);return;}
            Library.Write(slot,look);saved[slot]=look.Copy();overwrite=false;
            if(saved.Values.All(x=>x!=null)){
                slots=Library.OutfitSlots();
                foreach(int id in slots)if(!saved.ContainsKey(id))saved[id]=null;
            }
            strip=(slots.IndexOf(slot)+2)/4;
            Draw();Status(Ui.T("已保存到套装 ","Saved as Outfit ")+slot.ToString("00")+Ui.T("。可以跨存档使用，也可以设为随机搭配。",". You can use it in any save or add it to the random pool."));
        }
        void Pool(){
            var everyone=Roster.All();
            var all=FilterBySource(everyone,true);
            for(int j=0;j<2;j++){
                bool start=j==0;
                int n=all.Count(p=>(!start||p.startingMinion)&&roster.Allows(p,start));
                TextAt(content,(start?Ui.T("开局随机","Game Start"):Ui.T("打印舱随机","Printing Pod"))+"  "+n,715+j*177,80,174,43,17,Mint);
            }
            for(int i=0;i<6&&poolPage*6+i<all.Count;i++){
                var actor=all[poolPage*6+i];int y=128+i*72;
                var value=Look.From(MinionStartingStats.CreateBodyData(actor));
                var row=Btn("Who"+i,"",468,y,239,68,()=>ShowLook(value,actor.Name));
                Head(row.transform,value,40,33,55);
                TextAt(row.transform,actor.Name,80,4,148,60,18,Color.white,TextAlignmentOptions.Left);
                for(int j=0;j<2;j++){
                    bool start=j==0,ok=!start||actor.startingMinion,allowed=ok&&roster.Allows(actor,start);
                    var toggle=ButtonAt(content,(start?"Start":"Print")+i,!ok?Ui.T("不可用","Unavailable"):allowed?Ui.T("允许","On"):Ui.T("关闭","Off"),730+177*j,y+10,144,48,allowed?Sea:Steel,()=>{
                        roster.Toggle(actor,start);Status(Ui.T("名单已修改。点击「保存名单」后生效。","Roster changed. Click Save Rosters to apply."),true);Draw();
                    },16);
                    toggle.interactable=ok;toggle.GetComponent<Plate>().selected=allowed;
                }
            }
            Pager(poolPage,Math.Max(1,(all.Count+5)/6),571,p=>{poolPage=p;Draw();});
            var target=poolSource==0?everyone.Where(p=>p.nameStringKey==Library.Tanjiro||p.nameStringKey==Library.Lucy).ToList():all;
            Btn("OnlyPack",poolSource==0?Ui.T("只选内置角色","Built-in Only"):Ui.T("只选此包","This Pack Only"),20,664,156,48,()=>{
                bool hasStarters=target.Any(p=>p.startingMinion);
                foreach(var p in everyone){
                    bool keep=target.Contains(p);
                    if(hasStarters&&roster.Allows(p,true)!=keep)roster.Toggle(p,true);
                    if(roster.Allows(p,false)!=keep)roster.Toggle(p,false);
                }
                Draw();Status(hasStarters?Ui.T("只允许这一组普通复制人随机出现。人数不足时可能重复，点击「保存名单」生效。","Only this group can roll. Small pools may produce duplicates. Click Save Rosters to apply."):Ui.T("此包没有开局角色，已保留开局名单。点击「保存名单」生效。","No starters in this pack. Kept the existing starting roster. Click Save Rosters to apply."),true);
            }).interactable=target.Count>0;
            Btn("Allow",Ui.T("全部允许","Allow All"),189,664,151,48,()=>{roster.NoStart.Clear();roster.NoPrint.Clear();Draw();Status(Ui.T("已全选。点击「保存名单」后生效。","All enabled. Click Save Rosters to apply."));});
            Btn("Reset",Ui.T("撤销修改","Undo Changes"),729,664,158,48,()=>{roster=Roster.Current.Clone();Draw();Status(Ui.T("已恢复上次保存的名单。","Restored the last saved rosters."));});
            Btn("SavePool",Ui.T("保存名单","Save Rosters"),897,664,183,48,()=>{roster.Save();Status(Ui.T("随机名单已保存。下一次生成候选时生效。","Rosters saved. The filters apply to future candidates."));},true);
        }
        void Apply(){
            if(previewOnly){Deactivate();return;}
            if(receiver==null||(stats!=null&&(card==null||card.Stats!=stats))){Status(Ui.T("目标已改变，请重新选择复制人。","The target changed. Select a Duplicant again."),true);return;}
            look.WearCoat=coatSelected;look.WearPants=pantsSelected;
            look.Apply(receiver);
            if(stats!=null){
                var pending=look.Copy();
                if(CandidateLook.Pending.TryGetValue(stats,out var previous)){
                    pending.WearCoat|=previous.WearCoat;pending.WearPants|=previous.WearPants;
                }
                CandidateLook.Pending.Remove(stats);CandidateLook.Pending.Add(stats,pending);
                if(look.ChangesClothes)TraverseCreateOutfit();
            }else if(look.ChangesClothes)look.RevealClothes(receiver.gameObject);
            Deactivate();
        }
        void TraverseCreateOutfit(){
            var t=HarmonyLib.Traverse.Create(card);
            t.Field<int>("outfitSelectorIndex").Value=-1;
            t.Method("RefreshOutfitSelector").GetValue();
            look.RevealClothes(receiver.gameObject);
        }
    }
}
