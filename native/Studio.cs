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
        readonly Look[] saved=new Look[6];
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
        bool previewOnly,overwrite,coatSelected;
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
            t.fontSize=size; t.color=color;t.alignment=align;t.richText=false;t.textWrappingMode=TextWrappingModes.NoWrap;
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
                catch(Exception ex){Debug.LogWarning("[DuplicantStudio] "+ex);Current?.Status(ex is InvalidOperationException?ex.Message:"操作失败，请检查部件和配置。",true);}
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
                var fav=opts.Where(v=>CharacterPacks.Labels.ContainsKey(v)||v.Contains("_osc_"))
                    .OrderBy(v=>v.EndsWith("7e85383a")?0:v.EndsWith("5b9d8ea2")?1:2).ToList();
                opts.RemoveAll(v=>fav.Contains(v));opts.InsertRange(0,fav);
            }
            for(int i=0;i<6;i++)saved[i]=Library.TryRead(i+1);
            slot=Array.FindIndex(saved,v=>v==null)+1;
            if(slot==0)slot=1;
            mode=canChoose?0:1;
            roster=Roster.Current.Clone();
            panel=Frame(transform,"Panel",0,0,1100,732,new Color32(37,46,60,255));
            panel.pivot=panel.anchorMin=panel.anchorMax=new Vector2(.5f,.5f);panel.anchoredPosition=Vector2.zero;Fit();
            TextAt(panel,"复制人工坊",33,6,225,54,27,Color.white,TextAlignmentOptions.Left).fontStyle=FontStyles.Bold;
            string who=dupe!=null?dupe.GetProperName():stats?.Name;
            TextAt(panel,previewOnly?"":(starter?"开局  /  ":"换装  /  ")+who,224,8,235,50,16,Pale,TextAlignmentOptions.Left);
            ButtonAt(panel,"Close","×",1039,12,43,42,Pink,Deactivate,28);
            var stage=Frame(panel,"Chamber",20,68,425,554,new Color32(32,88,108,255),true);
            Frame(stage,"Tag",92,0,241,53,Steel);
            subject=TextAt(stage,"",96,4,233,43,24,Color.white);
            subject.fontStyle=FontStyles.Bold;
            ButtonAt(stage,"Turn","镜像",18,438,92,45,Steel,()=>preview.FlipX=!preview.FlipX,18);
            ButtonAt(stage,"Idle","待机",117,438,92,45,Steel,()=>Animate("idle_default"),18);
            ButtonAt(stage,"Side","侧身",216,438,92,45,Steel,()=>Animate("ladder_idle",.282f),18);
            freezeLabel=ButtonAt(stage,"Freeze","定格",315,438,92,45,Sea,Freeze,18).GetComponentInChildren<TextMeshProUGUI>();
            ButtonAt(stage,"Walk","行走",18,490,92,45,Steel,()=>Animate("floor_floor_1_0_loop",.284f),18);
            ButtonAt(stage,"Bend","弯腰",117,490,92,45,Steel,()=>Animate("idle_slouch"),18);
            ButtonAt(stage,"Climb","爬梯",216,490,92,45,Steel,()=>Animate("ladder_climb_up_loop",.265f),18);
            ButtonAt(stage,"Cheer","欢呼",315,490,92,45,Steel,()=>Animate("cheer_loop",.258f),18);
            preview=Portrait(stage,55,74,316,354,.303f);
            preview.AddAnimOverrides(Assets.GetAnim("anim_loco_walk_kanim"));
            preview.AddAnimOverrides(Assets.GetAnim("anim_climb_slow_kanim"));
            message=TextAt(panel,"",28,624,1044,34,16,Mint,TextAlignmentOptions.Left);
            Frame(panel,"Tray",456,68,624,554,new Color32(15,25,36,255));
            ResetLook();Draw();
            if(Library.Actor(Library.Tanjiro)==null||Library.Actor(Library.Lucy)==null)Status("内置角色加载不完整，请核对复制人工坊文件，并停用旧版双人包。",true);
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
            if(preview.GetAnim(clip)==null){Status("当前游戏版本缺少此动作。",true);return;}
            motion=clip;frozen=false;freezeLabel.text="定格";
            preview.animScale=scale;
            preview.Play(clip,KAnim.PlayMode.Loop);preview.SetDirty();
        }
        void Freeze(){
            int frames=preview.GetCurrentNumFrames();
            if(frames<=0)return;
            float position=(Mathf.Clamp(preview.currentFrame,0,frames-1)+.1f)/frames;
            frozen=!frozen;freezeLabel.text=frozen?"继续":"定格";
            preview.Play(motion,KAnim.PlayMode.Loop,frozen?0f:1f);
            preview.SetPositionPercent(position);preview.SetDirty();
        }
        void ShowLook(Look next,string name,bool changeCoat=true){
            if(next==null||!next.Valid()){Status("该套装所需的部件没有载入。",true);return;}
            coatSelected=changeCoat;
            look=next.Copy();lookTitle=name;subject.text=name;overwrite=false;Dress(preview,look.Overlay(basis));
        }
        void ResetLook(){
            picked=initialActor;ShowLook(original,previewOnly?picked.Name:stats?.Name??dupe?.GetProperName()??picked.Name,false);
            page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
            Status(canChoose?"选择角色会按游戏规则重抽特质。只改外观请切换到「搭配套装」。":"点击部件即时试穿，保存的套装可跨存档使用。");
        }
        void ChangeMode(int next){
            mode=next;overwrite=false;
            if(next==0){
                ResetLook();peoplePage=actorSource=0;
                if(!canChoose)Status("这里可以预览角色。开局选人卡可指定角色，已有复制人只更改外观。");
            }else if(next==1){
                page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
                Status("应用上衣或套装会取下遮挡它的衣橱上装，保留其他装扮和防护服。");
            }else Status("勾选可随机出现的角色，保存后对之后的候选生效。手动选人不受限制。");
            Draw();
        }
        void Draw(){
            if(isEditing)isEditing=false;
            subject.text=lookTitle;
            if(content!=null){content.gameObject.SetActive(false);Destroy(content.gameObject);}
            content=Place(panel,"Controls",0,0,1100,732);
            if(previewOnly)Btn("CreatePack","制作角色包",287,11,164,44,()=>{
                mode=3;Draw();Status("使用当前试穿的外观创建独立扩展。导出只会在本机生成文件。");
            },mode==3,18);
            string[] tabs={"选择角色","搭配套装","随机名单"};
            for(int i=0;i<3;i++){
                int k=i;Btn("Tab"+i,tabs[i],508+174*i,11,168,44,()=>ChangeMode(k),mode==i,19);
            }
            if(mode==0)People();else if(mode==1)Wardrobe();else if(mode==3)Creator();else Pool();
        }
        void Pager(int current,int total,int y,Action<int> move){
            Btn("PagePrev","上一页",566,y,113,36,()=>move((current+total-1)%total),false,16).interactable=total>1;
            TextAt(content,(current+1)+"   /   "+total,685,y,160,36,17,Color.white);
            Btn("PageNext","下一页",853,y,113,36,()=>move((current+1)%total),false,16).interactable=total>1;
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
                Status("使用左右箭头切换角色来源。"+(pool?"名单勾选在保存后生效。":"点选角色查看外观。"));
            }
            Btn("SourcePrev","◀",x,79,35,39,()=>Cycle(-1),false,14).interactable=sources.Count>0;
            Btn("SourceNext","▶",x+w-35,79,35,39,()=>Cycle(1),false,14).interactable=sources.Count>0;
            TextAt(content,active?.Title??"全部来源",x+38,78,w-76,41,17,Mint);
            return visible;
        }
        void People(){
            TextAt(content,canChoose?"开局候选":"角色图鉴",470,75,164,44,22,Color.white);
            var visible=FilterBySource(actors,false);
            for(int i=0;i<8&&peoplePage*8+i<visible.Count;i++){
                var actor=visible[peoplePage*8+i];var outfit=Look.From(MinionStartingStats.CreateBodyData(actor));
                bool taken=canChoose&&Roll.Taken(card,actor);
                var button=Card("Actor"+i,taken?"已选  "+actor.Name:actor.Name,470+i%4*149,127+i/4*215,143,207,
                    picked==actor,()=>{
                        picked=actor;ShowLook(outfit,actor.Name);
                        string source=CharacterPacks.Sources.TryGetValue(actor.nameStringKey,out var pack)?pack.Title+"  /  ":"";
                        Status(source+(canChoose?"选定「"+actor.Name+"」将重抽这张卡的特质和兴趣。":"可切换到「搭配套装」修改或保存这套外观。"));
                        Draw();
                    },outfit,actor);
                button.interactable=!taken&&outfit.Valid();
            }
            Pager(peoplePage,Math.Max(1,(visible.Count+7)/8),571,p=>{peoplePage=p;Draw();});
            Btn("Reset","还原",20,664,129,48,()=>{actorSource=peoplePage=0;ResetLook();Draw();});
            Btn("Edit","搭配套装",733,664,163,48,()=>ChangeMode(1));
            Btn("Done",canChoose?"选定角色":previewOnly?"完成":"应用外观",907,664,173,48,()=>{
                if(canChoose){
                    if(card==null||card.Stats!=stats||!Roll.CanSelect(card)||Roll.Taken(card,picked)){Status("候选人已变化，请重新选择。",true);return;}
                    if(picked!=stats.personality)Roll.Select(card,picked);
                    Deactivate();
                }else Apply();
            },true).interactable=visible.Contains(picked);
        }
        bool Same(Look other)=>other!=null&&look.Hair==other.Hair&&look.Coat==other.Coat&&look.Eyes==other.Eyes&&look.Skin==other.Skin;
        void Wardrobe(){
            // Keep the original six save locations in place as packs come and go.
            int pages=2+(expansionLooks.Count+3)/4;
            Btn("StripPrev","◀",463,80,34,173,()=>{strip=(strip+pages-1)%pages;Draw();},false,15);
            Btn("StripNext","▶",1041,80,34,173,()=>{strip=(strip+1)%pages;Draw();},false,15);
            for(int i=0;i<4&&strip*4+i<8+expansionLooks.Count;i++){
                int n=strip*4+i-1;
                if(n>6){
                    string key=expansionLooks[n-7];
                    var extra=Library.Preset(key);
                    var person=Library.Actor(key);
                    Card("PackLook"+i,person.Name,499+i*135,79,133,175,Same(extra),()=>{
                        ShowLook(extra,person.Name);
                        page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
                        Draw();Status("已试穿「"+person.Name+"」。来源为"+CharacterPacks.Sources[key].Title+"。");
                    },extra,person).interactable=extra!=null;
                    continue;
                }
                var outfit=n<1?Library.Preset(n<0?Library.Tanjiro:Library.Lucy):saved[n-1];
                string title=n<0?"炭治郎":n==0?"露西":"套装 "+n.ToString("00");
                string id=n<0?"Tanjiro":n==0?"Lucy":"Suit"+n;
                var b=Card(id,title,499+i*135,79,133,175,n<=0?Same(outfit):n==slot&&Same(outfit),()=>{
                    if(n>0)slot=n;
                    if(outfit==null){SaveSlot();return;}
                    ShowLook(outfit,title);
                    page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/PerPage;
                    Draw();Status("已试穿「"+title+"」。可继续替换单件。");
                },outfit);
                b.interactable=outfit!=null||n>0;
            }
            for(int i=0;i<4;i++){
                int k=i;
                ButtonAt(content,"Slot"+k,Library.Titles[k],466+i*151,263,149,42,category==k?Sea:Steel,()=>{
                    category=k;page=Math.Max(0,choices[k].IndexOf(look.Get(k)))/PerPage;Draw();
                },18);
            }
            var s=Db.Get().AccessorySlots;
            var type=new[]{s.Hair,s.Eyes,s.HeadShape,s.Body}[category];
            var items=choices[category];
            for(int i=0;i<PerPage&&page*PerPage+i<items.Count;i++){
                string item=items[page*PerPage+i];int x=468+151*(i%4),y=311+125*(i/4);
                bool selected=look.Get(category)==item;
                var tile=ButtonAt(content,"Part"+i,"",x,y,146,120,selected?Sea:Steel,()=>{
                    var next=look.Copy();next.Set(category,item);ShowLook(next,"自定义搭配",coatSelected||category==3);Draw();
                    Status("已更换"+Library.Titles[category]+"。点击空套装可直接保存。");
                });
                tile.GetComponent<Plate>().selected=selected;
                if(category==0){
                    var sample=look.Copy();sample.Hair=item;
                    Head(tile.transform,sample,73,44,77);
                }else Icon(tile.transform,type,item,18,8,110,77);
                TextAt(tile.transform,Library.Caption(item),6,85,134,28,16,Color.white);
            }
            Pager(page,Math.Max(1,(items.Count+7)/8),571,p=>{page=p;Draw();});
            Btn("SlotPrev","◀",21,665,41,46,()=>StepSlot(-1));
            TextAt(content,"套装 "+slot.ToString("00")+(saved[slot-1]==null?"   空":"   已存"),65,665,149,46,17,Gold);
            Btn("SlotNext","▶",216,665,41,46,()=>StepSlot(1));
            Btn("Load","读取",267,665,75,46,()=>{ShowLook(saved[slot-1],"套装 "+slot.ToString("00"));page=Math.Max(0,choices[category].IndexOf(look.Get(category)))/8;Draw();}).interactable=saved[slot-1]!=null;
            bool random=roster.Outfits.Contains(slot);
            ButtonAt(content,"RandomSuit",random?"已加入随机搭配":"加入随机搭配",354,665,165,46,random?Sea:Steel,()=>{
                if(!roster.Outfits.Remove(slot))roster.Outfits.Add(slot);
                var commit=Roster.Current.Clone();commit.Outfits=roster.Outfits.ToList();commit.Save();Draw();
                Status(random?"该套装已退出随机搭配。":"新生成的普通复制人会从已加入的套装中随机穿一套。");
            }).interactable=saved[slot-1]!=null&&saved[slot-1].Valid();
            Btn("Reset","还原",586,664,123,48,()=>{ResetLook();Draw();});
            Btn("Save","保存套装",719,664,163,48,SaveSlot);
            Btn("Done",previewOnly?"完成":"应用外观",892,664,188,48,Apply,true).interactable=previewOnly||Roster.Standard(stats?.personality??initialActor);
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
            slot=(slot+delta+5)%6+1;strip=slot<=2?0:1;overwrite=false;Draw();
            Status(saved[slot-1]==null?"这个位置可以保存当前搭配。":"点击「读取」试穿，点击「保存套装」可覆盖。");
        }
        void SaveSlot(){
            if(!overwrite&&saved[slot-1]!=null){overwrite=true;Status("再次点击保存会覆盖套装 "+slot.ToString("00")+"。",true);return;}
            Library.Write(slot,look);saved[slot-1]=look.Copy();overwrite=false;strip=slot<=2?0:1;
            Draw();Status("已保存到套装 "+slot.ToString("00")+"。可以跨存档使用，也可以设为随机搭配。");
        }
        void Pool(){
            var everyone=Roster.All();
            var all=FilterBySource(everyone,true);
            for(int j=0;j<2;j++){
                bool start=j==0;
                int n=all.Count(p=>(!start||p.startingMinion)&&roster.Allows(p,start));
                TextAt(content,(start?"开局随机":"打印舱随机")+"  "+n,715+j*177,80,174,43,17,Mint);
            }
            for(int i=0;i<6&&poolPage*6+i<all.Count;i++){
                var actor=all[poolPage*6+i];int y=128+i*72;
                var value=Look.From(MinionStartingStats.CreateBodyData(actor));
                var row=Btn("Who"+i,"",468,y,239,68,()=>ShowLook(value,actor.Name));
                Head(row.transform,value,40,33,55);
                TextAt(row.transform,actor.Name,80,4,148,60,18,Color.white,TextAlignmentOptions.Left);
                for(int j=0;j<2;j++){
                    bool start=j==0,ok=!start||actor.startingMinion,allowed=ok&&roster.Allows(actor,start);
                    var toggle=ButtonAt(content,(start?"Start":"Print")+i,!ok?"不可用":allowed?"允许":"关闭",730+177*j,y+10,144,48,allowed?Sea:Steel,()=>{
                        roster.Toggle(actor,start);Status("名单已修改。点击「保存名单」后生效。",true);Draw();
                    },16);
                    toggle.interactable=ok;toggle.GetComponent<Plate>().selected=allowed;
                }
            }
            Pager(poolPage,Math.Max(1,(all.Count+5)/6),571,p=>{poolPage=p;Draw();});
            var target=poolSource==0?everyone.Where(p=>p.nameStringKey==Library.Tanjiro||p.nameStringKey==Library.Lucy).ToList():all;
            Btn("OnlyPack",poolSource==0?"只选内置角色":"只选此包",20,664,156,48,()=>{
                bool hasStarters=target.Any(p=>p.startingMinion);
                foreach(var p in everyone){
                    bool keep=target.Contains(p);
                    if(hasStarters&&roster.Allows(p,true)!=keep)roster.Toggle(p,true);
                    if(roster.Allows(p,false)!=keep)roster.Toggle(p,false);
                }
                Draw();Status(hasStarters?"只允许这一组普通复制人随机出现。人数不足时可能重复，点击「保存名单」生效。":"此包没有开局角色，已保留开局名单。点击「保存名单」生效。",true);
            }).interactable=target.Count>0;
            Btn("Allow","全部允许",189,664,151,48,()=>{roster.NoStart.Clear();roster.NoPrint.Clear();Draw();Status("已全选。点击「保存名单」后生效。");});
            Btn("Reset","撤销修改",729,664,158,48,()=>{roster=Roster.Current.Clone();Draw();Status("已恢复上次保存的名单。");});
            Btn("SavePool","保存名单",897,664,183,48,()=>{roster.Save();Status("随机名单已保存。下一次生成候选时生效。");},true);
        }
        void Apply(){
            if(previewOnly){Deactivate();return;}
            if(receiver==null||(stats!=null&&(card==null||card.Stats!=stats))){Status("目标已改变，请重新选择复制人。",true);return;}
            look.Apply(receiver);
            if(stats!=null){
                var pending=look.Copy();
                pending.WearCoat=coatSelected||(CandidateLook.Pending.TryGetValue(stats,out var previous)&&previous.WearCoat);
                CandidateLook.Pending.Remove(stats);CandidateLook.Pending.Add(stats,pending);
                if(coatSelected)TraverseCreateOutfit();
            }else if(coatSelected)Look.RevealCoat(receiver.gameObject);
            Deactivate();
        }
        void TraverseCreateOutfit(){
            var t=HarmonyLib.Traverse.Create(card);
            t.Field<int>("outfitSelectorIndex").Value=-1;
            t.Method("RefreshOutfitSelector").GetValue();
            Look.RevealCoat(receiver.gameObject);
        }
    }
}
