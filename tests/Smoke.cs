// Compiled only by tools/build-native.ps1 -TestBuild. No test code ships in dist.
using System;
using System.Collections;
using System.IO;
using System.Linq;
using HarmonyLib;
using UnityEngine;
using UnityEngine.UI;
namespace OniStudio {
    [HarmonyPatch]
    internal static class Smoke {
        static bool ran;
        static string dir;
        [HarmonyPatch(typeof(MainMenu),"OnSpawn"),HarmonyPostfix]
        static void OnMenu(MainMenu __instance){
            string[] args=Environment.GetCommandLineArgs(); int k=Array.IndexOf(args,"-oscSmoke");
            if(ran||k<0||k+1>=args.Length||!Directory.Exists(args[k+1]))return;
            dir=args[k+1];ran=true;Application.runInBackground=true;
            Library.Storage=Path.Combine(dir,"config");
            Debug.Log("[OSC-Test] MainMenu");__instance.StartCoroutine(Exercise());
        }
        static void Check(bool ok,string title){Debug.Log("[OSC-Test] "+(ok?"PASS ":"FAIL ")+title);}
        static void Click(string name){
            var button=Studio.Current.GetComponentsInChildren<Button>().Single(b=>b.name==name);
            if(!button.interactable)throw new InvalidOperationException("Disabled button "+name);
            button.onClick.Invoke();
        }
        static void Snap(string name){
            if(Environment.GetCommandLineArgs().Contains("-oscWorld")&&name=="arrival"){
                var source=Shader.GetGlobalTexture("_LitTex");
                if(source==null)throw new InvalidOperationException("Missing game camera texture");
                var rt=RenderTexture.GetTemporary(source.width,source.height,24,RenderTextureFormat.ARGB32);
                var old=RenderTexture.active;
                var frame=new Texture2D(rt.width,rt.height,TextureFormat.RGB24,false);
                try{
                    Graphics.Blit(source,rt,new Vector2(1,-1),new Vector2(0,1));
                    RenderTexture.active=rt;
                    frame.ReadPixels(new Rect(0,0,rt.width,rt.height),0,0);
                    File.WriteAllBytes(Path.Combine(dir,name+".png"),frame.EncodeToPNG());
                }finally{RenderTexture.active=old;RenderTexture.ReleaseTemporary(rt);UnityEngine.Object.Destroy(frame);}
                return;
            }
            // The DLC matrix runs in a hidden game window, which may have a
            // portrait render target bound instead of the full screen.
            if(Environment.GetCommandLineArgs().Contains("-oscDlc"))return;
            var studio=Studio.Current;
            if(studio!=null&&studio.transform.Find("Panel").gameObject.activeInHierarchy)
                studio.StartCoroutine(CapturePanel(name,(RectTransform)studio.transform.Find("Panel")));
            else ScreenCapture.CaptureScreenshot(Path.Combine(dir,name+".png"));
        }
        static IEnumerator CapturePanel(string name,RectTransform panel){
            yield return new WaitForEndOfFrame();
            var corners=new Vector3[4];panel.GetWorldCorners(corners);
            var bottom=RectTransformUtility.WorldToScreenPoint(null,corners[0]);
            var top=RectTransformUtility.WorldToScreenPoint(null,corners[2]);
            int x=Mathf.Max(0,Mathf.FloorToInt(bottom.x)),y=Mathf.Max(0,Mathf.FloorToInt(bottom.y));
            int w=Mathf.Min(Screen.width,Mathf.CeilToInt(top.x))-x,h=Mathf.Min(Screen.height,Mathf.CeilToInt(top.y))-y;
            var frame=new Texture2D(w,h,TextureFormat.RGB24,false);
            // A hidden Unity window has no readable back buffer. Draw the
            // existing UI into a temporary camera target for the test.
            var overlay=panel.GetComponentInParent<Canvas>();
            var root=overlay.rootCanvas;
            var prior=RenderTexture.active;
            var mode=root.renderMode;var previousCamera=root.worldCamera;
            float distance=root.planeDistance;bool sorting=overlay.overrideSorting;
            var rt=RenderTexture.GetTemporary(Screen.width,Screen.height,24,RenderTextureFormat.ARGB32);
            var camera=new GameObject("TestCanvas").AddComponent<Camera>();
            try{
                camera.enabled=false;camera.orthographic=true;camera.orthographicSize=Screen.height/2f;
                camera.transform.position=new Vector3(Screen.width/2f,Screen.height/2f,-100);
                camera.farClipPlane=400;camera.targetTexture=rt;
                camera.clearFlags=CameraClearFlags.SolidColor;
                root.renderMode=RenderMode.ScreenSpaceCamera;root.worldCamera=camera;root.planeDistance=100;
                overlay.overrideSorting=false;
                Canvas.ForceUpdateCanvases();camera.Render();RenderTexture.active=rt;
                frame.ReadPixels(new Rect(x,y,w,h),0,0);frame.Apply();
                File.WriteAllBytes(Path.Combine(dir,name+".png"),frame.EncodeToPNG());
            }finally{
                RenderTexture.active=prior;
                root.worldCamera=previousCamera;root.planeDistance=distance;root.renderMode=mode;
                overlay.overrideSorting=sorting;
                camera.targetTexture=null;UnityEngine.Object.Destroy(camera.gameObject);
                RenderTexture.ReleaseTemporary(rt);UnityEngine.Object.Destroy(frame);
            }
        }
        static IEnumerator CheckPacks(){
            try{
                const string first="CLEARSKIES_BREEZE",rain="CLEARSKIES_RAIN",ember="OSC_EMBERCREW_EMBER";
                Check(CharacterPacks.Packs.Count(p=>p.Id==CharacterPacks.Core)==1&&CharacterPacks.Sources[Library.Lucy].Id==CharacterPacks.Core,"Single built-in pack");
                Check(CharacterPacks.Sources[first].Id=="Example.ClearSkies"&&Library.Preset(first).Hair=="hair_003","JSON-only extension");
                Check(Roster.All(true).Contains(Library.Actor(first))&&!Roster.All(true).Contains(Library.Actor(rain))&&Roster.All().Contains(Library.Actor(rain)),"Printer-only actor");
                Check(CharacterPacks.Sources[ember].Keys.Count==4&&Library.Preset(ember).Hair=="hair_osc_80dd9650","KAnim extension");
                Check(Library.Caption(Library.Preset(ember).Hair)=="熔火镜","Custom hair label");
                Check(CharacterPacks.Looks.All(kv=>kv.Value.Valid()&&Library.Preset(kv.Key)?.Hair==kv.Value.Hair),"All registered accessories valid");
                Check(Library.Actor("OSC_FIXTURE_OK")?.Disabled==true&&!Roster.All().Contains(Library.Actor("OSC_FIXTURE_OK")),"Valid sibling survives bad entries");
                Check(Library.Actor("OSC_BAD_UNKNOWN")==null&&Library.Actor("OSC_BAD_SLEEVE")==null&&Library.Actor("OSC_BAD_VERSION")==null&&Library.Actor("OSC_DISABLED_TEST")==null,"Invalid or disabled entries skipped");
                Check(Library.Actor("OSC_BAD_TYPE")==null&&Library.Actor("OSC_UNDECLARED")==null,"Bad field type and undeclared artwork rejected");
                Check(Library.Actor("OSC_DUPLICATE")==null&&Library.Actor("OSC_BAD_CORE")==null,"Duplicate manifest keys and wrong dependency rejected");
                Check(Library.Actor(Library.Lucy).Name=="露西"&&Library.Actor(first).Name=="小风","Original names and Chinese localization");
                MenuEntry.Entry.SignalClick(KKeyCode.Mouse0);
                Click("Tab0");Click("SourceNext");Click("SourceNext");Click("Actor0");
                Check(Look.Current(Studio.Current.GetComponentInChildren<Accessorizer>()).Hair==Library.Preset(first).Hair,"JSON-only filter and preview");
                Click("SourceNext");Click("Actor0");
                Check(Look.Current(Studio.Current.GetComponentInChildren<Accessorizer>()).Hair==Library.Preset(ember).Hair,"Art pack filter and preview");
            } catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL extension "+e);}
            yield return new WaitForSecondsRealtime(.8f);Snap("pack-actors");yield return new WaitForSecondsRealtime(.45f);
            try{
                Click("Tab1");Click("StripNext");Click("StripNext");Click("PackLook2");
                Check(Look.Current(Studio.Current.GetComponentInChildren<Accessorizer>()).Hair=="hair_osc_80dd9650","Wear extension preset");
                Click("Save");Check(Library.Read(1).Hair=="hair_osc_80dd9650","Save extension preset");
                Click("StripNext");Click("StripNext");
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL wardrobe "+e);}
            yield return new WaitForSecondsRealtime(.65f);Snap("pack-wardrobe");yield return new WaitForSecondsRealtime(.45f);
            try {
                Click("Tab2");Click("SourceNext");Click("SourceNext");Click("SourceNext");Click("OnlyPack");Click("SavePool");
                Check(Roster.All().Where(p=>Roster.Current.Allows(p,false)).Count()==4&&
                    Roster.All(true).Where(p=>Roster.Current.Allows(p,true)).All(p=>p.nameStringKey.StartsWith("OSC_EMBERCREW_")),"Restrict pools to one extension");
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL pack pools "+e);}
            yield return new WaitForSecondsRealtime(.65f);Snap("pack-pool");yield return new WaitForSecondsRealtime(.45f);
            if(Studio.Current!=null){
                Click("Allow");Click("SavePool");
                try{
                    Click("Tab1");Click("CreatePack");
                    var fields=Studio.Current.GetComponentsInChildren<TMPro.TMP_InputField>();
                    fields.Single(f=>f.name=="CharacterName").text="麦穗";
                    fields.Single(f=>f.name=="CharacterBio").text="她把每块农田都画进了地图。";
                    Click("Gender");Click("Stress");Click("Joy");Click("PrintOnly");
                    Click("ExportPack");
                    Check(!Directory.Exists(Path.Combine(Library.Storage,"Exports")),"No hidden dependencies in export");
                    Click("BackToLooks");Click("StripNext");Click("StripNext");Click("Tanjiro");Click("CreatePack");
                    Check(Traverse.Create(Studio.Current).Field<TMPro.TextMeshProUGUI>("subject").Value.text=="麦穗","Draft name on live preview");
                }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL creator "+e);}
                yield return new WaitForSecondsRealtime(.8f);Snap("pack-creator");yield return new WaitForSecondsRealtime(.4f);
                try{
                    Click("ExportPack");
                    string folder=Directory.GetDirectories(Path.Combine(Library.Storage,"Exports")).Single();
                    Check(Directory.GetFiles(folder,"*",SearchOption.AllDirectories).Length==3,"No DLL in exported extension");
                    Check(Studio.Current.GetComponentsInChildren<Button>().Single(b=>b.name=="ShowFolder").interactable,"Export folder accessible");
                    var json=File.ReadAllText(Path.Combine(folder,"strings","duplicant-studio.json"));
                    Check(json.Contains("麦穗")&&json.Contains("Female")&&json.Contains("Aggressive")&&json.Contains("BalloonArtist")&&json.Contains("hair_osc_7e85383a")&&json.Contains("torso_osc_7e85383a"),"Appearance and author fields exported");
                }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL export "+e);}
                Click("Close");
            }
            if(Environment.GetCommandLineArgs().Contains("-oscCards")){yield return NewColony();yield break;}
            Debug.Log("[OSC-Test] Finished"); Application.Quit();
        }
        // Optional geometry trace for checking each leg independently. A connected
        // outline of the whole character can hide a leg touching only the other leg.
        static void TraceLegs(KBatchedAnimController model,int index){
            var anim=model.GetCurrentAnim();
            var tag=anim.animFile.animBatchTag;
            var group=KAnimBatchManager.Instance().GetBatchGroupData(tag);
            using(var trace=new StreamWriter(Path.Combine(dir,"joints-"+index+".txt"))){
                for(int k=0;k<model.GetCurrentNumFrames();k++){
                    if(!anim.TryGetFrame(tag,k,out var frame))continue;
                    for(int j=0;j<frame.numElements;j++){
                        var el=group.GetFrameElement(frame.firstElementIdx+j);
                        var name=HashCache.Get().Get(el.symbol);
                        if(name=="pelvis"||name=="leg")
                            trace.WriteLine(k+" "+name+" "+el.frame+" "+el.transform);
                    }
                }
            }
        }
        static IEnumerator Poses(){
            var studio=Studio.Current;
            var root=(RectTransform)studio.transform;
            var panel=root.Find("Panel").gameObject;panel.SetActive(false);
            var board=Studio.Box(root,"PoseCheck",0,0,2220,1240,new Color32(27,39,57,255));
            board.anchorMin=board.anchorMax=board.pivot=new Vector2(.5f,.5f);
            board.anchoredPosition=Vector2.zero;
            board.localScale=Vector3.one*Mathf.Min(root.rect.width/2220,root.rect.height/1240);
            var cast=new[]{Roster.All().First(p=>p.nameStringKey=="MEEP"||p.nameStringKey=="ADA"||p.nameStringKey=="MI-MA"),Library.Actor(Library.Tanjiro),Library.Actor(Library.Lucy)};
            var clips=new[]{"idle_default","floor_floor_1_0_loop","idle_slouch","cheer_loop","idle_pst","ladder_climb_up_loop",
                            "idle_default","idle_freezing","idle_pst","cheer_loop","cheer_loop","ladder_idle",
                            "idle_pre","floor_floor_1_0_wave_loop","react","idle_default","idle_default","working_pre","floor_floor_1_0_loop","restrain","working_pre","working_loop","working_loop","medium_working_loop"};
            var titles=new[]{"待机","行走","弯腰","举手","回身","爬梯","呼吸","发抖","转身","欢呼","收手","侧脸",
                            "异味","挥手","失足","伸臂","屈臂","冰风扇","跑动","倒地","桑拿","烹饪","挥拳","风洞"};
            var extra=new[]{"odor","react_loco_wave","react_floor_missing","idle_buff","idle_buff","interacts_icefan","loco_binge_eat","pacify_floor","interacts_sauna","interacts_cookstation","break","interacts_windtunnel_left"};
            int[] key={0,10,14,22,25,7,22,6,12,2,39,17,10,0,9,0,3,17,0,20,63,57,16,0};
            int[] dx={0,0,0,0,0,-163,0,0,0,-36,25,112},dy={0,0,0,0,0,0,0,-65,58,48,0,180};
            for(int page=0;page<4;page++){
                var group=Studio.Box(board,"Sheet",0,0,2220,1240,Color.clear);
                var models=new KBatchedAnimController[18];
                for(int j=0;j<6;j++){
                    int n=page*6+j;
                    var cell=Studio.Box(group,titles[n],j%2*1110+5,j/2*413+4,1100,405,new Color32(42,80,96,255));
                    Studio.TextAt(cell,titles[n]+"  /  "+(key[n]+1),8,4,157,35,20,Color.white);
                    for(int i=0;i<3;i++){
                        var m=studio.Portrait(cell,36+i*356+(n<12?0:dx[n-12]),50+(n<12?0:dy[n-12]),280,336,n<12?.255f:.234f);
                        models[j*3+i]=m;
                        Studio.Dress(m,MinionStartingStats.CreateBodyData(cast[i]));
                        if(n==1||n==5)m.AddAnimOverrides(Assets.GetAnim(n==1?"anim_loco_walk_kanim":"anim_climb_slow_kanim"));
                        if(n>=12)m.AddAnimOverrides(Assets.GetAnim("anim_"+extra[n-12]+"_kanim"),100);
                        m.Play(clips[n],KAnim.PlayMode.Loop,0f);
                        m.SetPositionPercent((key[n]+.1f)/m.GetCurrentNumFrames());m.SetDirty();
                    }
                }
                yield return new WaitForSecondsRealtime(1f);
                for(int j=0;j<6;j++){
                    int n=page*6+j;
                    // GetAnim(name) prefers the default file when an override
                    // also contains idle_default. Play() prefers the override.
                    Check(models.Skip(j*3).Take(3).All(m=>m.currentFrame==key[n]&&
                          (n<12 ? m.GetCurrentAnim()==m.GetAnim(clips[n]) :
                          m.GetCurrentAnim().name==new HashedString(clips[n])&&
                          m.GetCurrentAnim().animFile.hashName==Assets.GetAnim("anim_"+extra[n-12]+"_kanim").GetData().hashName)),
                          (n<12?"":extra[n-12]+" ")+clips[n]+" frame "+key[n]+" actual "+models[3*j].currentFrame);
                }
                if(Environment.GetCommandLineArgs().Contains("-oscJoints"))
                    for(int j=0;j<6;j++)TraceLegs(models[j*3],page*6+j);
                yield return CapturePanel("poses"+page,board);
                group.gameObject.SetActive(false);UnityEngine.Object.Destroy(group.gameObject);
            }
            if(Environment.GetCommandLineArgs().Contains("-oscReview")){
                var args=Environment.GetCommandLineArgs();
                int actor=args.Contains("-oscVanilla")?0:args.Contains("-oscTanjiro")?1:2;
                // Sample the entire motion rather than checking only frame 0.
                foreach(var clip in new[]{"floor_floor_1_0_loop","ladder_climb_up_loop","idle_slouch","cheer_loop","idle_pst"}){
                    var group=Studio.Box(board,"Sequence",0,0,2220,1240,new Color32(42,80,96,255));
                    for(int i=0;i<18;i++){
                        var m=studio.Portrait(group,41+i%6*370,40+i/6*410,280,336,.25f);
                        Studio.Dress(m,MinionStartingStats.CreateBodyData(cast[actor]));
                        if(clip=="floor_floor_1_0_loop")m.AddAnimOverrides(Assets.GetAnim("anim_loco_walk_kanim"));
                        if(clip=="ladder_climb_up_loop")m.AddAnimOverrides(Assets.GetAnim("anim_climb_slow_kanim"));
                        m.Play(clip,KAnim.PlayMode.Loop,0f);
                        m.SetPositionPercent((i+.1f)/18f);m.SetDirty();
                    }
                    yield return new WaitForSecondsRealtime(.4f);
                    yield return CapturePanel(clip,board);
                    group.gameObject.SetActive(false);UnityEngine.Object.Destroy(group.gameObject);
                }
            }
            UnityEngine.Object.Destroy(board.gameObject);panel.SetActive(true);
        }
        static void CheckDlc(){
            Debug.Log("[OSC-Test] Active content "+DlcManager.GetActiveContentLetters()+" "+string.Join(",",DlcManager.GetActiveDLCIds()));
            var people=Db.Get().Personalities.GetAll(true,false);
            var standard=Roster.All(true);
            var tanjiro=Library.Actor(Library.Tanjiro);
            var lucy=Library.Actor(Library.Lucy);
            Check(standard.Contains(tanjiro)&&standard.Contains(lucy)&&Roster.All().All(Roster.Standard),"Regular roster and built-ins");
            var filtered=new Roster{
                NoStart=standard.Where(p=>p!=tanjiro).Select(p=>p.nameStringKey).ToList(),
                NoPrint=Roster.All().Where(p=>p!=lucy).Select(p=>p.nameStringKey).ToList()
            };
            Check(standard.All(p=>filtered.FilterRoll(p,true)==tanjiro)&&
                  Roster.All().All(p=>filtered.FilterRoll(p,false)==lucy),"Filtered rolls preserve the standard model");
            var robots=people.Where(p=>p.model==GameTags.Minions.Models.Bionic).ToList();
            Debug.Log("[OSC-Test] Bionic count "+robots.Count);
            Check(robots.All(p=>filtered.FilterRoll(p,false)==p&&filtered.FilterRoll(p,true)==p&&!Roster.All().Contains(p)),"Bionic rolls unchanged");
            filtered.NoStart.Add(tanjiro.nameStringKey);
            Check(filtered.FilterRoll(lucy,true)==lucy,"Unavailable roster keeps the game roll");
            var valid=Library.Preset(Library.Lucy);
            var export=Studio.ExportPack(valid,new CharacterSpec{Name="DLC Test"});
            var metadata=File.ReadAllText(Path.Combine(export,"mod_info.yaml"));
            Check(!metadata.Contains("DlcIds")&&!metadata.Contains("supportedContent"),"Export has no DLC restrictions");
            var missing=valid.Copy(); missing.Hair="hair_osc_not_installed";
            Library.WriteFile(Path.Combine(Library.Storage,"look-5.json"),missing);
            Library.Write(6,valid);
            filtered.Outfits.Add(5);
            Check(filtered.RandomSuit()==null,"Missing parts keep the default outfit");
            filtered.Outfits.Add(6);
            Check(Enumerable.Range(0,24).All(_=>filtered.RandomSuit()?.Hair==valid.Hair)&&Library.Read(5).Hair==missing.Hair,"Only loaded outfits roll and missing slots are preserved");
            MenuEntry.Entry.SignalClick(KKeyCode.Mouse0);
            Click("Lucy");Click("Walk");Click("Tab2");Click("Tab0");Click("Actor0");Click("Tab1");Click("Tanjiro");
            Check(Look.Current(Studio.Current.GetComponentInChildren<Accessorizer>()).Coat==Library.Preset(Library.Tanjiro).Coat,"DLC preview and roster tabs");
            Click("Close");
        }
        static IEnumerator FaceAndPants(){
            var tan=Library.Preset(Library.Tanjiro);
            var lu=Library.Preset(Library.Lucy);
            Check(lu?.Face!=null&&tan?.Face!=null&&lu.Face!=tan.Face&&lu.Pants!=tan.Pants,"Independent head and pants presets");
            if(lu==null||tan==null)yield break;
            var legacy=Newtonsoft.Json.JsonConvert.DeserializeObject<Look>("{\"Hair\":\"hair_001\",\"Eyes\":\"eyes_001\",\"Skin\":\"headshape_001\",\"Coat\":\"torso_001\"}");
            Check(legacy.Valid()&&legacy.Face==null&&legacy.Pants=="pelvis","Legacy outfit defaults");
            var missing=lu.Copy();missing.Pants="pelvis_osc_missing";
            Check(!missing.Valid(),"Skip absent pants");
            missing=lu.Copy();missing.Face="headshape_osc_missing";
            Check(!missing.Valid(),"Skip absent face");
            MenuEntry.Entry.SignalClick(KKeyCode.Mouse0);
            yield return new WaitForSecondsRealtime(.7f);
            var a=Studio.Current.GetComponentInChildren<Accessorizer>();
            Click("Lucy");Click("Slot4");
            yield return new WaitForSecondsRealtime(.7f);
            Snap("lucy-face");yield return new WaitForSecondsRealtime(.4f);
            Check(Look.Current(a).Face==lu.Face&&Look.Current(a).Pants==lu.Pants,"Lucy preview with custom face and pants");
            var slots=Db.Get().AccessorySlots;
            Check(a.GetAccessory(slots.Neck).Id=="neck_osc_5b9d8ea2"&&a.GetAccessory(slots.Belt).Id=="belt_osc_5b9d8ea2"
                &&a.GetAccessory(slots.Eyes).Id==lu.Eyes&&lu.Eyes=="eyes_osc_5b9d8ea2","Animated eye style and matching clothing trim");
            Check(!Studio.Current.GetComponentsInChildren<TMPro.TextMeshProUGUI>().Any(t=>t.isTextTruncated),"Outfit labels fit");
            Click("Part0");Check(Look.Current(a).Face==tan.Face&&Look.Current(a).Hair==lu.Hair,"Face without changing hair");
            Click("Part2");Check(Look.Current(a).Face==null,"Restore default face");
            Click("Part1");Click("Slot5");Click("Part0");
            Check(Look.Current(a).Pants==tan.Pants&&Look.Current(a).Face==lu.Face&&Look.Current(a).Coat==lu.Coat,"Pants without changing top");
            Check(a.GetAccessory(slots.Belt).Id=="belt_osc_7e85383a"&&a.GetAccessory(slots.Neck).Id=="neck_osc_5b9d8ea2","Belt follows pants, collar follows top");
            Check(a.GetAccessory(slots.Foot)?.Id=="foot_osc_7e85383a","Uniform pants use matching sandals");
            Click("Part2");Check(Look.Current(a).Pants=="pelvis","Restore default pants");
            Check(a.GetAccessory(slots.Belt).Id=="belt","Restore default belt");
            Check(a.GetAccessory(slots.Foot)?.Id=="foot","Restore default shoes");
            Click("Part1");Click("Save");
            var saved=Library.TryRead(1);
            Check(saved?.Face==lu.Face&&saved.Pants==lu.Pants,"Saved face and pants");
            Click("Tanjiro");Click("Load");
            Check(Look.Current(a).Pants==lu.Pants&&Look.Current(a).Face==lu.Face,"Load face and pants");
            var pack=Studio.ExportPack(saved,new CharacterSpec{Name="Face Pants Test"});
            var json=File.ReadAllText(Path.Combine(pack,"strings","duplicant-studio.json"));
            Check(json.Contains(lu.Face)&&json.Contains(lu.Pants)&&json.Contains(lu.Eyes),"In-game export includes face, eyes and pants");
            var basic=Studio.ExportPack(tan,new CharacterSpec{Name="Basic Eyes"});
            var basicJson=File.ReadAllText(Path.Combine(basic,"strings","duplicant-studio.json"));
            Check(!basicJson.Contains("EyeStyle")&&!basicJson.Contains("eyes_001"),"Vanilla eye IDs remain numeric");
            foreach(var action in new[]{"Walk","Side","Climb","Bend","Cheer","Idle","Tanjiro"}){
                Click(action);yield return new WaitForSecondsRealtime(.52f);
                Snap(action);yield return new WaitForSecondsRealtime(.3f);
            }
            for(int n=2;n<=11;n++){
                Click("SlotNext");
                if(n==7){Click("StripNext");Click("Lucy");}
                if(n==11){Click("StripNext");Click("Tanjiro");}
                Click("Save");
                yield return null;
            }
            Check(Library.Read(7)?.Face==lu.Face&&Library.Read(11)?.Pants==tan.Pants&&Library.Read(1)?.Face==lu.Face,"Grow beyond six without overwriting earlier outfits");
            Click("RandomSuit");
            Check(Roster.Current.RandomSuit()?.Pants==tan.Pants,"Random outfit 11");
            Click("Close");yield return new WaitForSecondsRealtime(.45f);
            MenuEntry.Entry.SignalClick(KKeyCode.Mouse0);yield return new WaitForSecondsRealtime(.55f);
            Click("SlotPrev");Click("Load");
            Check(Look.Current(Studio.Current.GetComponentInChildren<Accessorizer>()).Face==tan.Face,"Load slot 11 after reopening");
            Click("RandomSuit");Click("StripPrev");Click("Suit7");Click("RandomSuit");
            Check(Roster.Current.RandomSuit()?.Eyes==lu.Eyes,"Load and roll slot 7 after reopening");
            yield return new WaitForSecondsRealtime(.45f);Snap("expanded");yield return new WaitForSecondsRealtime(.35f);
            Click("Close");
        }
        static IEnumerator Exercise(){
            yield return new WaitForSecondsRealtime(4f);
            if(Environment.GetCommandLineArgs().Contains("-oscReview")){
                MenuEntry.Entry.SignalClick(KKeyCode.Mouse0);
                yield return new WaitForSecondsRealtime(.55f);
                yield return Poses();
                Click(Environment.GetCommandLineArgs().Contains("-oscTanjiro")?"Tanjiro":"Lucy");
                foreach(int n in new[]{4,1,5}){
                    Click("Slot"+n);
                    yield return new WaitForSecondsRealtime(.55f);
                    Snap("tab"+n);yield return new WaitForSecondsRealtime(.25f);
                }
                Click("Close");Debug.Log("[OSC-Test] Finished");Application.Quit();yield break;
            }
            if(Environment.GetCommandLineArgs().Contains("-oscParts")){
                yield return FaceAndPants();
                Debug.Log("[OSC-Test] Finished");Application.Quit();yield break;
            }
            if(Environment.GetCommandLineArgs().Contains("-oscDlc")){
                try{CheckDlc();}catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL DLC "+e);}
                if(!Environment.GetCommandLineArgs().Contains("-oscCards")){
                    Debug.Log("[OSC-Test] Finished");Application.Quit();yield break;
                }
                yield return new WaitForSecondsRealtime(.5f);
                yield return NewColony();yield break;
            }
            if(Environment.GetCommandLineArgs().Contains("-oscReimport")){
                try{
                    var item=Roster.All().Single(a=>a.Name=="麦穗");
                    var style=Library.Preset(item.nameStringKey);
                    Check(!item.startingMinion&&item.genderStringKey=="FEMALE"&&item.joyTrait=="BalloonArtist"&&item.stresstrait=="Aggressive","Reimport settings");
                    Check(item.description.Contains("农田")&&style.Hair==Library.Preset(Library.Tanjiro).Hair&&style.Coat==Library.Preset(Library.Tanjiro).Coat,"Reimport name, bio and built-in accessories");
                    Check(Roster.All().Count(a=>a.nameStringKey==Library.Tanjiro||a.nameStringKey==Library.Lucy)==2,"No duplicate bundled characters");
                }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL reimport "+e);}
                Debug.Log("[OSC-Test] Finished");Application.Quit();yield break;
            }
            if(Environment.GetCommandLineArgs().Contains("-oscMigrate")){
                savedGame=Path.Combine(dir,"migration.sav");
                if(!File.Exists(savedGame))throw new InvalidOperationException("Provide a copy of the previous build's test save");
                Time.timeScale=0f; SaveLoader.LoadScene();yield break;
            }
            if(Environment.GetCommandLineArgs().Contains("-oscPacks")){yield return CheckPacks();yield break;}
            if(Environment.GetCommandLineArgs().Contains("-oscQuick")){
                yield return NewColony();
                yield break;
            }
            Snap("menu");yield return new WaitForSecondsRealtime(.6f);
            try {
                foreach(var id in new[]{Library.Tanjiro,Library.Lucy}) {
                    var p=Library.Actor(id); Check(p!=null,id);
                    if(p!=null){var b=MinionStartingStats.CreateBodyData(p);var l=Look.From(b);
                        Debug.Log("[OSC-Test] "+id+" "+p.Name+" H="+l.Hair+" E="+l.Eyes+" S="+l.Skin+" B="+l.Coat+" missing="+string.Join(",",l.Parts().Select((x,i)=>x==null?i.ToString():"-").ToArray()));}
                }
                MenuEntry.Entry.SignalClick(KKeyCode.Mouse0);
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL setup "+e);}
            yield return new WaitForSecondsRealtime(2f);
            Snap("tanjiro");
            yield return new WaitForSecondsRealtime(.6f);
            if(Environment.GetCommandLineArgs().Contains("-oscTools")){
                try{
                    Click("CreatePack");
                    var folder=Mod.CreatorDirectory;
                    var buttons=Studio.Current.GetComponentsInChildren<Button>();
                    Check(buttons.Single(b=>b.name=="OpenTool").interactable&&buttons.Single(b=>b.name=="ToolsFolder").interactable,"Creator links are enabled");
                    Check(!buttons.Single(b=>b.name=="ShowFolder").interactable,"Empty export directory separate from tools");
                    Check(File.Exists(Studio.ToolFile)&&new Uri(Path.GetFullPath(Studio.ToolFile)).IsFile,"Offline editor available");
                    Check(File.Exists(Path.Combine(folder,"DuplicantStudio-Authors.zip")),"Bundled author kit");
                    Check(CharacterPacks.Packs.Count(p=>p.Id==CharacterPacks.Core)==1&&
                          !CharacterPacks.Packs.Any(p=>p.Id=="Example.ClearSkies"||p.Id=="OSC.EmberCrew"),"No demo pack installed by creator kit");
                    Debug.Log("[OSC-Test] Tool "+Studio.ToolFile);
                }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL creator UI "+e);}
                yield return new WaitForSecondsRealtime(.7f);Snap("creator-tools");yield return new WaitForSecondsRealtime(.45f);
                try{
                    Check(!Studio.Current.GetComponentsInChildren<TMPro.TextMeshProUGUI>().Any(t=>t.isTextTruncated),"Creator labels fit");
                    Click("OpenTool");
                    Check(Traverse.Create(Studio.Current).Field<TMPro.TextMeshProUGUI>("message").Value.text.Contains(Ui.T("默认浏览器","Opening your browser")),"OpenTool dispatched");
                    Click("BackToLooks");
                }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL creator action "+e);}
                yield return new WaitForSecondsRealtime(.5f);
            }
            if(Studio.Current!=null)yield return Poses();
            try {
                Check(Studio.Current!=null,"Opened editor from menu");
                if(Studio.Current!=null) {
                    var a=Studio.Current.GetComponentInChildren<Accessorizer>();
                    Check(Look.Current(a).Hair=="hair_osc_7e85383a","Tanjiro hair on KAnim");
                    Click("Lucy");Check(Look.Current(a).Hair=="hair_osc_5b9d8ea2"&&Look.Current(a).Coat=="torso_osc_5b9d8ea2","Lucy hair and jacket on KAnim");
                }
            }catch(Exception e){ Debug.LogWarning("[OSC-Test] FAIL switch "+e); }
            yield return new WaitForSecondsRealtime(1.3f);Snap("lucy");yield return new WaitForSecondsRealtime(.65f);
            var preview=Studio.Current.GetComponentInChildren<KBatchedAnimController>();
            foreach(var pose in new[]{"Side","Walk","Bend","Climb"}){
                Click(pose);yield return new WaitForSecondsRealtime(.48f);
                Click("Freeze");yield return new WaitForSecondsRealtime(.16f);
                int held=preview.currentFrame;
                Snap(pose);yield return new WaitForSecondsRealtime(.42f);
                Check(held==preview.currentFrame,"Freeze "+pose);
                if(pose=="Side"){
                    Click("Tanjiro");yield return new WaitForSecondsRealtime(.25f);
                    Check(preview.currentFrame==held&&Look.Current(preview.GetComponent<Accessorizer>()).Hair==Library.Preset(Library.Tanjiro).Hair,"Change outfit on held frame");
                    Click("Lucy");
                }
                Click("Freeze");yield return new WaitForSecondsRealtime(.23f);
                Check(held!=preview.currentFrame,"Resume "+pose);
            }
            Click("Idle");
            try{
                Click("Slot0");Click("PageNext");Click("PagePrev");
                Click("Part0");Click("Part1");
                for(int i=1;i<=3;i++){Click("Slot"+i);Click("Part0");}
                Check(true,"Gallery");
                Click("Lucy");var a=Studio.Current.GetComponentInChildren<Accessorizer>();var saved=Look.Current(a);
                Check(saved.Hair=="hair_osc_5b9d8ea2","Preview suit");
                Click("Save");Click("Tanjiro");Click("Load");
                Check(Library.Read(1).Hair==saved.Hair&&Look.Current(a).Coat==saved.Coat,"Save/load");
                Click("RandomSuit");Check(Roster.Current.RandomSuit()?.Hair==saved.Hair,"Random suit");
                Click("RandomSuit");Check(Roster.Current.RandomSuit()==null,"Disable random suit");
                Click("Turn");Click("Cheer");
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL gallery "+e);}
            yield return new WaitForSecondsRealtime(.7f);Snap("cheer");yield return new WaitForSecondsRealtime(.5f);
            try{Click("Tab2");Click("Start2");Click("Print3");}catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL pool "+e);}
            yield return new WaitForSecondsRealtime(.6f);Snap("pool");yield return new WaitForSecondsRealtime(.4f);
            try{
                Click("SavePool");Check(Roster.Current.NoStart.Count==1&&Roster.Current.NoPrint.Count==1&&File.Exists(Path.Combine(Library.Storage,"roster.json")),"Save both pools");
                Click("Allow");Click("SavePool");Click("Tab0");Click("Actor0");
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL people "+e);}
            yield return new WaitForSecondsRealtime(1f);Snap("actors");yield return new WaitForSecondsRealtime(.45f);
            try{if(Studio.Current!=null)Click("Close");Check(Studio.Current==null,"Close");}catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL close "+e);}
            yield return new WaitForSecondsRealtime(.4f);
            if(!Environment.GetCommandLineArgs().Contains("-oscCards")){Application.Quit();yield break;}
            yield return NewColony();
        }
        static string savedGame,testSavePath;
        // The real Continue button reads a global preference even when save
        // directories are redirected. Keep the smoke run's selection in memory.
        [HarmonyPatch(typeof(SaveLoader),nameof(SaveLoader.SetActiveSaveFilePath)),HarmonyPrefix]
        static bool RememberTestSave(string path){
            if(!ran)return true;
            testSavePath=path;return false;
        }
        [HarmonyPatch(typeof(SaveLoader),nameof(SaveLoader.GetActiveSaveFilePath)),HarmonyPostfix]
        static void MigrationFile(ref string __result){if(ran)__result=savedGame??testSavePath;}
        [HarmonyPatch(typeof(Game),"OnSpawn"),HarmonyPostfix]
        static void OnSpawnGame(Game __instance){
            if(savedGame!=null)__instance.StartCoroutine(VerifyMigration());
        }
        static IEnumerator VerifyMigration(){
            yield return new WaitForSecondsRealtime(8f);
            try{
                var all=Components.LiveMinionIdentities.Items;
                Check(all.Count==3,"Previous save has three living dupes");
                foreach(var id in new[]{Library.Tanjiro,Library.Lucy}){
                    var actor=all.First(p=>p.nameStringKey==id);
                    var current=Look.Current(actor.GetComponent<Accessorizer>());
                    var expected=Library.Preset(id);
                    Check(current.Valid()&&current.Hair==expected.Hair&&current.Coat==expected.Coat&&actor.personalityResourceId==Library.Actor(id).IdHash,"Restored identity, hair and coat "+id);
                }
                Check(all.Count(p=>Look.Current(p.GetComponent<Accessorizer>()).Coat==Library.Preset(Library.Tanjiro).Coat)==2,"Third dupe kept the saved outfit");
            }catch(Exception ex){Debug.LogWarning("[OSC-Test] FAIL migration "+ex);}
            Snap("migration");yield return new WaitForSecondsRealtime(.75f);
            Debug.Log("[OSC-Test] Finished");Application.Quit();
        }
        static IEnumerator NewColony(){
            Traverse.Create(MainMenu.Instance).Method("NewGame").GetValue();
            for(int i=0;i<8;i++){
                yield return new WaitForSecondsRealtime(.9f);
                var flow=MainMenu.Instance.GetComponent<NewGameFlow>();
                var current=Traverse.Create(flow).Field<NewGameFlowScreen>("currentScreen").Value;
                Debug.Log("[OSC-Test] New colony step "+current?.GetType().Name);
                if(current is ModeSelectScreen)Traverse.Create(current).Method("OnClickSurvival").GetValue();
                else if(current is ClusterCategorySelectionScreen)Traverse.Create(current).Method("OnClickOption",DlcManager.IsExpansion1Active()?ProcGen.ClusterLayout.ClusterCategory.SpacedOutStyle:ProcGen.ClusterLayout.ClusterCategory.Vanilla).GetValue();
                else if(current is ColonyDestinationSelectScreen){if(DlcManager.IsExpansion1Active())Traverse.Create(current).Method("CoordinateChanged","SNDST-C-422911131-0-D3-J5XRH4Y1").GetValue();Traverse.Create(current).Method("LaunchClicked").GetValue();yield break;}
                else {Snap("unknown");break;}
            }
            yield return new WaitForSecondsRealtime(.4f);Application.Quit();
        }
        [HarmonyPatch(typeof(MinionSelectScreen),"OnSpawn"),HarmonyPostfix]
        static void OnCards(MinionSelectScreen __instance){if(ran)__instance.StartCoroutine(Cards(__instance));}
        static string UiPath(Transform item){
            var path=item.name;
            for(var node=item.parent;node!=null;node=node.parent)path=node.name+"/"+path;
            return path;
        }
        static bool Reachable(Button button){
            var rect=(RectTransform)button.transform;
            var events=UnityEngine.EventSystems.EventSystem.current;
            var pointer=new UnityEngine.EventSystems.PointerEventData(events);
            var hits=new System.Collections.Generic.List<UnityEngine.EventSystems.RaycastResult>();
            foreach(var point in new[]{Vector2.zero,new Vector2(-.38f,.35f),new Vector2(.38f,.35f),new Vector2(-.38f,-.35f),new Vector2(.38f,-.35f)}){
                pointer.position=RectTransformUtility.WorldToScreenPoint(null,rect.TransformPoint(rect.rect.center+Vector2.Scale(rect.rect.size,point)));
                events.RaycastAll(pointer,hits);
                if(hits.Count==0||hits[0].gameObject!=button.gameObject){
                    Debug.Log("[OSC-Test] Blocked at "+pointer.position+" "+string.Join(", ",hits.Take(3).Select(h=>UiPath(h.gameObject.transform))));
                    return false;
                }
            }
            return true;
        }
        static IEnumerator Cards(MinionSelectScreen screen){
            yield return new WaitForSecondsRealtime(3f);Snap("cards");yield return new WaitForSecondsRealtime(.5f);
            CharacterContainer target=null;
            try{
                // Trait generation uses the active save's DLC list, unavailable at the main menu.
                foreach(var id in CharacterPacks.Looks.Keys){
                    var p=Library.Actor(id);
                    var stats=Enumerable.Range(0,20).Select(_=>new MinionStartingStats(p)).FirstOrDefault(s=>s.IsValid);
                    Check(stats!=null&&stats.NameStringKey==id&&stats.stressTrait.Id==p.stresstrait&&stats.joyTrait.Id==p.joyTrait,"Generated stats "+id);
                }
                var all=screen.GetComponentsInChildren<CharacterContainer>();Check(all.Length==3,"3 starter cards");
                foreach(var c in all)Debug.Log("[OSC-Test] Card "+c.Stats.personality.nameStringKey+" "+Roll.CanSelect(c));
                if(Environment.GetCommandLineArgs().Contains("-oscPacks")){
                    var c=all.First(v=>Roll.CanSelect(v));
                    foreach(var existing in all.Where(v=>v.Stats.personality.nameStringKey=="OSC_EMBERCREW_EMBER"))
                        Roll.Select(existing,Roster.All(true).First(p=>!CharacterPacks.Looks.ContainsKey(p.nameStringKey)&&!Roll.Taken(existing,p)));
                    OpenCard(c);Click("SourceNext");Click("SourceNext");
                    Check(!Studio.Current.GetComponentsInChildren<Button>().Any(b=>b.name=="Actor1"),"Printer-only dupe excluded from starting cards");
                    Click("SourceNext");Click("Actor0");Click("Done");
                    Check(c.Stats.personality.nameStringKey=="OSC_EMBERCREW_EMBER","External actor selected from starting card");
                }
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL pack start "+e);}
            yield return new WaitForSecondsRealtime(.45f);
            try{
                var all=screen.GetComponentsInChildren<CharacterContainer>();
                if(Environment.GetCommandLineArgs().Contains("-oscDlc")){
                    Check(Roster.All().All(p=>string.IsNullOrEmpty(p.requiredDlcId)||Game.IsDlcActiveForCurrentSave(p.requiredDlcId)),"Roster uses this save's DLC");
                    if(Game.IsDlcActiveForCurrentSave("DLC3_ID")){
                        var card=all[0];
                        var models=Traverse.Create(card).Field<System.Collections.Generic.List<Tag>>("permittedModels");
                        var old=models.Value;
                        try{
                            models.Value=new System.Collections.Generic.List<Tag>{GameTags.Minions.Models.Bionic};
                            card.Reshuffle(true);
                            Check(card.Stats.personality.model==GameTags.Minions.Models.Bionic&&!Roll.CanSelect(card)&&
                                !card.GetComponentsInChildren<Button>().Any(b=>b.name=="OSC_Style")&&
                                !CandidateLook.Pending.TryGetValue(card.Stats,out _),"Bionic-only starter card stays native");
                        }finally{models.Value=old;card.Reshuffle(true);}
                    }
                }
                foreach(var c in all){
                    if(!Roster.Standard(c.Stats.personality)||c.Stats.personality==Library.Actor(Library.Tanjiro)||c.Stats.personality==Library.Actor(Library.Lucy))
                        Roll.Select(c,Roster.All(true).First(p=>!p.nameStringKey.StartsWith("OSC_")&&!Roll.Taken(c,p)));
                }
                target=all.First(c=>Roll.CanSelect(c));
                Check(all.Where(Roll.CanSelect).All(c=>Reachable(c.GetComponentsInChildren<Button>().Single(b=>b.name=="OSC_Style"))),"Starter buttons reachable");
                OpenCard(target);Check(Studio.Current!=null,"Opened from starter card");
                Click("Actor0");
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL card "+e);}
            yield return new WaitForSecondsRealtime(1f);Snap("cardui");yield return new WaitForSecondsRealtime(.4f);
            try{
                int callbacks=0;
                void OnRoll(CharacterContainer c){if(c==target)callbacks++;}
                target.OnReshuffled+=OnRoll;
                try{Click("Done");}finally{target.OnReshuffled-=OnRoll;}
                Check(callbacks==1,"Character selection keeps world reshuffle callbacks");
                Check(target.Stats.personality==Library.Actor(Library.Tanjiro),"Direct character select");
                var second=screen.GetComponentsInChildren<CharacterContainer>().First(c=>c!=target&&Roll.CanSelect(c));
                OpenCard(second);Click("Actor1");Click("Done");
                Check(second.Stats.personality==Library.Actor(Library.Lucy),"Direct Lucy select");
                Check(second.Stats.overrideOutfitID==null&&target.Stats.overrideOutfitID==null,"Selected pack characters keep their custom clothes");
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL pick "+e);}
            yield return new WaitForSecondsRealtime(1.6f);Snap("chosen");yield return new WaitForSecondsRealtime(.5f);
            try{
                var before=target.Stats;var attr=before.StartingLevels;
                OpenCard(target);Click("Tab1");Click("Lucy");Click("Done");
                var a=Traverse.Create(target).Field<KBatchedAnimController>("animController").Value.GetComponent<Accessorizer>();
                Check(Look.Current(a).Hair=="hair_osc_5b9d8ea2"&&target.Stats==before&&target.Stats.StartingLevels==attr,"Apply on card keeps stats");
                before.ApplyAccessories(a.gameObject);
                Check(Look.Current(a).Coat=="torso_osc_5b9d8ea2","Carry outfit when printed");
                var lucy=Library.Preset(Library.Lucy);
                Check(Look.Current(a).Face==lucy.Face&&Look.Current(a).Pants==lucy.Pants,"Carry face and pants from starter card");
                var r=Roster.Current;var prev=r.Clone();
                try{
                    foreach(var p in Roster.All())if(p.nameStringKey!=Library.Tanjiro&&!r.NoStart.Contains(p.nameStringKey))r.NoStart.Add(p.nameStringKey);
                    var models=Traverse.Create(target).Field<System.Collections.Generic.List<Tag>>("permittedModels");var old=models.Value;
                    models.Value=new System.Collections.Generic.List<Tag>{GameTags.Minions.Models.Standard};
                    target.Reshuffle(true);models.Value=old;
                    Check(target.Stats.personality==Library.Actor(Library.Tanjiro)&&!CandidateLook.Pending.TryGetValue(target.Stats,out _),"Start filter and reroll isolation");
                    Check(r.NoPrint.SequenceEqual(prev.NoPrint),"Print and start pools independent");
                    foreach(var p in Roster.All(false))if(p.nameStringKey!=Library.Lucy&&!r.NoPrint.Contains(p.nameStringKey))r.NoPrint.Add(p.nameStringKey);
                    models.Value=new System.Collections.Generic.List<Tag>{GameTags.Minions.Models.Standard};
                    target.GenerateCharacter(false);models.Value=old;
                    Check(target.Stats.personality==Library.Actor(Library.Lucy),"Print pool filter");
                }finally{r.NoStart=prev.NoStart;r.NoPrint=prev.NoPrint;}
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL candidate "+e);}
            yield return new WaitForSecondsRealtime(.8f);
            if(Environment.GetCommandLineArgs().Contains("-oscColony")){
                try {
                    var all=screen.GetComponentsInChildren<CharacterContainer>();
                    Roll.Select(target,Library.Actor(Library.Tanjiro));
                    var third=all.First(c=>c!=target&&c.Stats.personality!=Library.Actor(Library.Lucy));
                    OpenCard(third);Click("Tab1");Click("Tanjiro");Click("Done");
                    Check(third.Stats.overrideOutfitID==null&&CandidateLook.Pending.TryGetValue(third.Stats,out var outfit)&&outfit.WearCoat,"Select suit through the card UI");
                    Game.Instance.StartCoroutine(Colony(third.Stats.personality.nameStringKey));
                    Traverse.Create(screen).Method("OnProceed").GetValue();
                    yield break;
                }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL embark "+e);}
            }
            Debug.Log("[OSC-Test] Finished");Application.Quit();
        }
        [HarmonyPatch(typeof(SaveLoader),nameof(SaveLoader.GetSavePrefix)),HarmonyPostfix]
        static void LocalSave(ref string __result){if(ran)__result=Directory.CreateDirectory(Path.Combine(dir,"saves")).FullName+Path.DirectorySeparatorChar;}
        [HarmonyPatch(typeof(SaveLoader),nameof(SaveLoader.GetCloudSavePrefix)),HarmonyPostfix]
        static void CloudSave(ref string __result){if(ran)__result=Directory.CreateDirectory(Path.Combine(dir,"cloud")).FullName+Path.DirectorySeparatorChar;}
        [HarmonyPatch(typeof(Util),nameof(Util.GetRetiredColoniesFolderName)),HarmonyPostfix]
        static void TestHistory(ref string __result){if(ran)__result=Path.Combine(dir,"history");}
        static IEnumerator Colony(string third){
            yield return new WaitForSecondsRealtime(7f);
            KButton begin=null;
            for(int i=0;i<30&&begin==null;i++){
                yield return new WaitForSecondsRealtime(.35f);
                var intro=UnityEngine.Object.FindFirstObjectByType<StoryMessageScreen>();
                if(intro!=null)begin=Traverse.Create(intro).Field<KButton>("button").Value;
                if(begin==null){
                    var choices=UnityEngine.Object.FindObjectsByType<TMPro.TextMeshProUGUI>(FindObjectsSortMode.None)
                        .Where(l=>l.isActiveAndEnabled&&l.text?.Trim()=="开始")
                        .Select(l=>l.GetComponentInParent<KButton>()).Where(b=>b!=null&&b.isActiveAndEnabled).Distinct().ToList();
                    if(choices.Count==1)begin=choices[0];
                }
            }
            if(begin!=null){
                yield return new WaitForSecondsRealtime(1.8f);
                begin.SignalClick(KKeyCode.Mouse0);
                yield return new WaitForSecondsRealtime(3.5f);
            }
            Check(!ReferenceEquals(begin,null)&&(begin==null||!begin.isActiveAndEnabled),"Opening message dismissed in isolated colony");
            var actors=Components.LiveMinionIdentities.Items;
            if(actors.Count==3){
                var centre=(actors[0].transform.position+actors[1].transform.position+actors[2].transform.position)/3f;
                CameraController.Instance.SnapTo(centre+Vector3.up,2.4f);
                yield return new WaitForSecondsRealtime(1.7f);Snap("arrival");
                yield return new WaitForSecondsRealtime(1.4f);Snap("live");
                yield return new WaitForSecondsRealtime(1.1f);Snap("live2");
                yield return new WaitForSecondsRealtime(.55f);
            }
            try {
                var all=Components.LiveMinionIdentities.Items;
                Check(all.Count==3,"New colony has 3 live dupes");
                var selected=all.First(v=>v.nameStringKey==Library.Lucy);
                var selectedLook=Look.Current(selected.GetComponent<Accessorizer>());
                var wardrobe=selected.GetComponent<WearableAccessorizer>();
                const ClothingOutfitUtility.OutfitType clothing=ClothingOutfitUtility.OutfitType.Clothing;
                Check(selectedLook.Coat==Library.Preset(Library.Lucy).Coat&&selectedLook.Pants==Library.Preset(Library.Lucy).Pants&&
                    !wardrobe.HasPermitCategoryItem(clothing,Database.PermitCategory.DupeTops)&&
                    !wardrobe.HasPermitCategoryItem(clothing,Database.PermitCategory.DupeBottoms),"Directly selected Lucy is not covered by wardrobe layers");
                var actor=all.First(v=>v.nameStringKey==third);
                var a=actor.GetComponent<Accessorizer>();
                Check(Look.Current(a).Hair==Library.Preset(Library.Tanjiro).Hair,"Edited starting appearance reaches live dupe");
                Check(a.GetAccessory(Db.Get().AccessorySlots.Foot)?.Id=="foot_osc_7e85383a"&&
                    !actor.GetComponent<WearableAccessorizer>().HasPermitCategoryItem(clothing,Database.PermitCategory.DupeShoes),
                    "Matching sandals reach the colony without wardrobe shoes");
                var tan=Library.Preset(Library.Tanjiro);
                Check(Look.Current(a).Face==tan.Face&&Look.Current(a).Pants==tan.Pants&&
                    !actor.GetComponent<WearableAccessorizer>().HasPermitCategoryItem(ClothingOutfitUtility.OutfitType.Clothing,Database.PermitCategory.DupeBottoms),"Edited face and pants visible in colony");
                Check(Look.Current(a).Coat==Library.Preset(Library.Tanjiro).Coat&&!actor.GetComponent<WearableAccessorizer>().HasPermitCategoryItem(ClothingOutfitUtility.OutfitType.Clothing,Database.PermitCategory.DupeTops),"Edited coat visible under wardrobe");
                actor.gameObject.Trigger((int)GameHashes.RefreshUserMenu);
                var buttons=Traverse.Create(Game.Instance.userMenu).Field<System.Collections.Generic.List<System.Collections.Generic.KeyValuePair<KIconButtonMenu.ButtonInfo,float>>>("buttons").Value;
                var button=buttons.Last(pair=>pair.Key.text=="复制人工坊").Key;
                button.onClick();Check(Studio.Current!=null,"Live action button");
                Click("Lucy");Click("Done");
                Check(Look.Current(a).Hair==Library.Preset(Library.Lucy).Hair&&actor.nameStringKey==third,"Colony change preserves identity");
                Check(a.GetAccessory(Db.Get().AccessorySlots.Foot)?.Id=="foot","Switching outfits removes matching sandals");
                var lucy=Library.Preset(Library.Lucy);
                Check(Look.Current(a).Face==lucy.Face&&Look.Current(a).Pants==lucy.Pants,"Colony change updates face and pants");
                var pad=GameUtil.GetTelepad(ClusterManager.Instance.GetStartWorld().id).GetComponent<Telepad>();
                ImmigrantScreen.InitializeImmigrantScreen(pad);
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL live "+e);}
            yield return new WaitForSecondsRealtime(2f);Snap("printing");yield return new WaitForSecondsRealtime(.5f);
            try{
                var target=ImmigrantScreen.instance.GetComponentsInChildren<CharacterContainer>().First(c=>Roster.Standard(c.Stats.personality));
                OpenCard(target);Check(Studio.Current!=null,"Open from printer");Click("Lucy");Click("Done");
                Check(CandidateLook.Pending.TryGetValue(target.Stats,out var value)&&value.Hair==Library.Preset(Library.Lucy).Hair,"Print card remembers outfit");
                var lu=Library.Preset(Library.Lucy);
                Check(value?.Face==lu.Face&&value?.Pants==lu.Pants,"Print card remembers face and pants");
            }catch(Exception e){Debug.LogWarning("[OSC-Test] FAIL printer "+e);}
            yield return new WaitForSecondsRealtime(.7f);
            if(ImmigrantScreen.instance!=null)ImmigrantScreen.instance.Deactivate();
            yield return new WaitForSecondsRealtime(1f);
            if(!SpeedControlScreen.Instance.IsPaused)SpeedControlScreen.Instance.Pause(false);
            yield return new WaitForSecondsRealtime(2f);
            Debug.Log("[OSC-Test] Finished");App.Quit();
        }
        static void OpenCard(CharacterContainer target){
            target.GetComponentsInChildren<Button>().Single(b=>b.name=="OSC_Style").onClick.Invoke();
        }
    }
}
