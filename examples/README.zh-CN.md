# 给《复制人工坊》制作角色包

[English](README.md) · **简体中文**

玩家启用 **复制人工坊 | Duplicant Studio** 和你的扩展即可。主模组负责注册人物、读取部件、显示原生界面和管理随机名单。你只发布自己的数据和素材，不需要写 C# 或分发 DLL。

## 先选一种做法

| 你想做什么 | 从哪里开始 | 导出结果 |
| --- | --- | --- |
| 用现有发型、脸型、眼睛、肤色、上衣和裤子拼一个新角色 | 游戏主菜单 → 复制人工坊 → 搭配套装 → 制作角色包 | 一个可直接测试的 `Crew_…` 文件夹 |
| 把自己画的发型、脸型和衣服带进游戏 | 游戏主菜单 → 复制人工坊 → 制作角色包 → 打开素材工具 | 可继续编辑的 `.oni.json` 工程，以及可解压测试的 ZIP |

从 0.8.1 起，订阅主模组就有离线工具。点「工具文件夹」可以找到 `ONI-Studio.html` 和 `DuplicantStudio-Authors.zip`。前者可直接用浏览器打开，后者解压到模组目录外可查看示例、指南和检查脚本。请把自己的工程和素材保存在订阅目录外，以免更新时被覆盖。

未安装游戏时也可[下载作者工具包](https://github.com/GinirohikoCha/Duplicant-Studio/blob/main/dist/creator/DuplicantStudio-Authors.zip)，解压后用浏览器打开 `dist/ONI-Studio.html`。两种方式做出的角色包都可以作为独立扩展发布到 Steam 创意工坊。

## 第一次用离线素材工具

1. **试一套现成的造型。** 点右上角「打开」，选择工具包里的 `dist/EmberCrew.oni.json`。在左侧切换成员，在中间看「正面」「侧面」「背面」和「戴帽」。点「保存工程」可下载一份可编辑的副本。
2. **创建自己的角色。** 进入「角色档案」点「新建单人小队」，填写名字、角色 ID 和简介，选好压力反应和喜悦反应。新建会替换当前工程，先保存想保留的修改。
3. **下载模板并画图。** 发型在「发型校准 → 下载发型模板」，脸型、上衣、裤子在「外观」里各有「下载模板」。用绘图软件打开模板，保留画布、透明背景和四周留白。以狐耳发型为例，耳朵和发饰一起画进发型，正面给脸留空，背面画完整后脑。袖子分两段，方便手肘弯曲。
4. **导入并检查。** 在「外观」选择对应部件的导入按钮，按下表逐格选文件。用「发型校准」逐方向调整位置和大小。先看正面发际线有没有挡眼睛，再看背面有没有露出头皮，最后检查戴帽时是否穿过帽沿。
5. **保留工程并测试。** 点「导出角色包」，填写模组显示名和独有的模组 ID，点「下载 ZIP」。再点「保存工程」保存最终 ID。解压后把直接包含 `mod.yaml` 的文件夹放到 Windows 文档下的 `Klei\OxygenNotIncluded\mods\Local`，同时启用主模组和角色包，重启后试走路、弯腰和爬梯。

| 入口 | 对应的透明 PNG | 定位要点 |
| --- | --- | --- |
| 导入 PNG | 正面、背面、朝右侧面 | 建议备齐三个方向。只传正面时，其他方向会复用正面。 |
| 单独绘制帽下发型 | 可选，同样三个方向 | 不上传时工具自动裁去帽沿上方。想单独绘制时需同时提供三张常规图和三张帽下图。 |
| 导入上衣 | 正面、背面、朝右侧面、上臂袖、前臂袖 | 三张躯干为正方形，两张袖子的宽高比分别为 1∶2、6∶7。保留模板留白，避免动作时错位。 |
| 导入脸型 | 正面、背面、朝右侧面 | 三张正方形图。画脸型、肤色、疤痕和脸部纹饰，留出眼睛和嘴巴的位置。 |
| 导入裤子 | 正面、背面、朝右侧面、裤腿、弯腿、屈膝、直腿 | 腰胯三张正方形图，裤腿四张 2∶3 图。保留模板关节处的透明边。 |
| 领口和腰带 | 每种各有可选的正、背面两张 25∶16 图 | 在导入上衣时展开「领口」，在导入裤子时展开「腰带」。两张一起上传，留空则使用工具预设。 |
| 鞋子 | 可选四张 2∶3 的动作图 | 选中炭治郎的裤子下载模板，查看以 `foot-` 开头的示例。在对应的裤腿画布上画鞋，导出时隐藏裤腿。导入裤子时展开「鞋子」并上传四张图，留空则使用游戏原有鞋子。 |

导入发型时，工具按图片的宽高比识别模板。比如三张图都是 464 × 464 时，按 116 × 116 的头部坐标放置，导入前选哪个发型都一样。非模板比例会补透明边。要让鬓发盖住人耳，正面和侧面都要画到耳朵下方，切换方向检查眼睛有没有被遮住。旧工程会保留原来的定位，如果之前导入的方图被压扁，请重新导入原图。

正面以待机为参考，侧面和背面以爬梯为参考。侧身扶梯时可以看到衣服背面的图案。检查侧身走路、弯腰和欢呼时的效果，请把导出的角色包放进游戏，在「搭配套装」里切换动作。

单张 PNG 最大 8 MB，长边不超过 4096 像素。一个离线工程可编辑 1 至 16 人。保留绘图源文件和 `.oni.json`，以后修改同一个扩展时沿用模组 ID 和角色 ID。

## 把角色包发布到 Steam 创意工坊

1. 在 Steam 库的「工具」里启动 **Oxygen Not Included Uploader**。首次发布选 **Add**，更新时选原条目再点 **Edit**。
2. **只上传自己的角色包文件夹**，也就是打开后能直接看到 `mod.yaml`、`mod_info.yaml` 和 `strings` 的那一层。自绘包还会有 `anim`。无需附带主模组 DLL、作者工具包或工程文件。
3. 填写名称、说明和预览图，测试确认后发布。进入**自己新发布的扩展页面**，在「所有者控制」中点「添加/移除必需物品」（Add/Remove Required Items），选择[复制人工坊 | Duplicant Studio](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480)。
4. 保存后检查扩展页上的必需物品能否跳到 `3862144480`。工具会在包内清单写入 `"Requires": "OSC.DuplicantStudio"`，Steam 的必需物品仍需在网页上添加。其他玩家订阅并启用这两个物品后即可使用。

## 从游戏里做第一个角色

1. 在游戏主菜单打开「复制人工坊」，在「搭配套装」中选好发型、脸型、肤色、眼睛、上衣和裤子。可以先点「选择角色」挑一个基础外观。
2. 点「制作角色包」，输入姓名、简介，选择性别、压力反应、喜悦反应，再选择「开局与打印舱」或「仅打印舱」。点「导出角色包」和「导出文件夹」。
3. Windows 文档目录下的 `Klei\OxygenNotIncluded\mods\config\OSC.DuplicantStudio\Exports\Crew_…` 就是新包。复制整个 `Crew_…` 文件夹到 `Klei\OxygenNotIncluded\mods\Local`，启用扩展并重启。
4. 主菜单进入「选择角色」，用「全部来源」两侧箭头切换到你的包。点角色试穿，在「随机名单」核对两列开关。「仅打印舱」的角色不会出现在开局选人卡上。

每次导出会新建目录和 ID。更新已发布的角色时，在上次发布的目录中保留 `staticID` 和 `Characters` 下的角色 ID，只替换该角色的字段。要合并多人，将其他文件中 `Characters` 下的键和值复制到同一个 `Characters` 对象内，确保键名唯一。游戏内导出可引用原版与主模组内置部件，选用了其他作者的自绘部件时会提示更换。

## 从模板开始

| 文件夹 | 可以试什么 |
| --- | --- |
| [MyFirstPack](MyFirstPack) | 改小葵的名字、外观和个性。只需要三个文件。 |
| [StudioExample](StudioExample) | 晴空小队有两名成员。小风可在开局出现，小雨只进打印舱。 |
| `EmberCrew` | 星火小队有四套自绘发型，包含普通与帽下帧。作者工具包内放在 `examples`，源码工程中由发行脚本生成在 `dist/creator`。 |

复制 `MyFirstPack` 并改文件夹名。在 `mod.yaml` 填入自己的标题、说明、唯一的 `staticID`，例如 `Mira.Greenhouse`。游戏中的来源名使用该标题。保留 `mod_info.yaml` 的游戏版本和 API 设置，更新时增加 `version`。保持下面的层级和文件名，使用 UTF-8。

```text
Greenhouse/
  mod.yaml
  mod_info.yaml
  strings/
    duplicant-studio.json
```

`strings/duplicant-studio.json` 的可用示例

```json
{
  "Schema": 1,
  "Requires": "OSC.DuplicantStudio",
  "Characters": {
    "MIRA_GREENHOUSE_SUNNY": {
      "Name": "Sunny",
      "NameZh": "小葵",
      "DescriptionZh": "小葵记得每棵米虱木的生日。",
      "Gender": "Female",
      "HeadShape": 3,
      "Eyes": 2,
      "Hair": 1,
      "Body": 1,
      "StressTrait": "UglyCrier",
      "JoyTrait": "BalloonArtist",
      "StartingMinion": true,
      "Printable": true
    }
  }
}
```

## v1 字段

清单顶层只接受 `Schema`、`Requires`、`Characters`。每包可有 1 至 128 人，清单最大 1 MiB。角色 ID 为 2 至 96 位，以英文字母开头，允许英文字母、数字和下划线，加载时转为大写。建议使用作者和包名作前缀。主模组保留 `OSC_TANJIROLUCY_` 开头的角色 ID。

| 字段 | 可填内容 | 缺省值 |
| --- | --- | --- |
| `Name`、`NameZh` | 默认名必填，可另填中文名，各最多 64 个字符 | 中文缺省时使用默认名 |
| `Description`、`DescriptionZh` | 简介各最多 512 个字符，中文缺省时使用默认简介 | 空 |
| `Gender` | `Male`、`Female`、`NB` | `NB` |
| `StressTrait` | `UglyCrier` 大哭、`Aggressive` 毁坏、`BingeEater` 狂吃、`StressVomiter` 呕吐 | `UglyCrier` |
| `JoyTrait` | `SuperProductive` 超级生产力、`BalloonArtist` 气球艺术家、`SparkleStreaker` 闪光飞奔者、`StickerBomber` 贴纸炸弹人 | `SuperProductive` |
| `HeadShape`、`Eyes` | 可用的游戏整数编号。自绘脸型自带颜色，原版肤色仍用于嘴和四肢 | 各为 1 |
| `Hair`、`Body` | 原版编号或自定义发型、上衣符号 | 各为 1 |
| `Face`、`Pants` | `headshape_`、`pelvis_` 开头的部件名，裤子必须同时有配套 `leg_` | 沿用原版 |
| `EyeStyle` | `eyes_` 开头的眼睛动画符号，`Eyes` 保留为原版编号 | 使用 `Eyes` |
| `Anim` | 自绘部件的动画资源名，省略 `_kanim` 后缀 | 使用原版和内置部件时省略 |
| `HairName`、`BodyName`、`FaceName`、`PantsName` | 自绘部件在搭配页显示的名称，各最多 64 个字符 | 角色名 |
| `Printable` | `false` 会从开局、打印舱和常规图鉴都隐藏该人物，保留注册记录和部件 | `true` |
| `StartingMinion` | `false` 表示仅打印舱，受 `Printable` 限制 | `true` |

字段区分大小写，布尔值不加引号。名字和简介不含控制字符、尖括号或花括号。部件编号范围为 1 至 999，实际以游戏中存在的部件为准。最稳妥的取号方法是先在游戏中试穿，再导出查看。内置部件可直接使用下列符号，无需复制资源。

| 内置造型 | `Hair` | `Body` | `Face` | `Pants` | `EyeStyle` |
| --- | --- | --- | --- | --- | --- |
| 炭治郎 | `hair_osc_7e85383a` | `torso_osc_7e85383a` | `headshape_osc_7e85383a` | `pelvis_osc_7e85383a` | 省略 |
| 露西 | `hair_osc_5b9d8ea2` | `torso_osc_5b9d8ea2` | `headshape_osc_5b9d8ea2` | `pelvis_osc_5b9d8ea2` | `eyes_osc_5b9d8ea2` |

## 加入自绘部件

使用脸型、裤子或眼睛动画时，主模组需要 v0.9.0 或更新版本。角色名和简介优先填好 `Name`、`Description`，中文翻译填到 `NameZh`、`DescriptionZh`。同一角色在不同语言下应保持同一个 ID。

手工制作 KAnim 时，`headshape_`、`leg_` 和可选的 `foot_` 各需要 0–3 帧，`pelvis_` 和可选的 `belt_` 需要覆盖 0–4、10–26 帧，`eyes_` 需要覆盖 0–27、29–44 帧。可选的 `neck_` 需要 0、1 两帧。领口沿用上衣后缀，裤腿、腰带和鞋子沿用腰胯后缀。缺少可选部件的旧包会用游戏原版部件。

上面的[离线素材工具](../dist/ONI-Studio.html)会自动生成动画资源，可用[星火工程](../dist/EmberCrew.oni.json)查看示例。手动制作时，自绘发型须含 `hair_作者后缀` 和 `hat_hair_作者后缀`，自绘上衣须含 `torso_作者后缀`、`arm_sleeve_作者后缀`、`arm_lower_sleeve_作者后缀`。实际后缀使用小写英文字母开头的 2 至 96 位小写字母、数字或下划线。`Anim` 使用小写英文字母开头的 1 至 111 位小写字母、数字或下划线。一个角色的自绘部件需来自其指定的同一份 KAnim。

```text
anim/assets/mira_sunny_parts/
  mira_sunny_parts.png
  mira_sunny_parts_build.bytes
  mira_sunny_parts_anim.bytes
```

这组文件对应 `"Anim": "mira_sunny_parts"`。游戏使用原生骨架和动作，离线预览仅供绘制时参考。进游戏后检查正面、侧身、背面、行走、弯腰、爬梯、戴帽与定格换装。

## 检查和发布

在作者工具包根目录可用 PowerShell 7.4 或更高版本运行下列可选检查。把最后的路径换成你的扩展目录。脚本检查目录、依赖、字段、重复键和动画文件是否齐全。具体部件编号、图集和动作还需实机确认。

```powershell
pwsh -NoProfile -File .\tools\validate.ps1 .\examples\MyFirstPack
```

[JSON Schema](duplicant-studio.schema.json) 可在编辑器设置中关联到 `**/strings/duplicant-studio.json`。无需向清单中添加额外字段。

- 游戏内看不到角色时，在 Windows 的 `%USERPROFILE%\AppData\LocalLow\Klei\Oxygen Not Included\Player.log` 搜索 `[DuplicantStudio]`。`registered 2/2` 表示两人都已注册。`Skipped` 后会标明包名、角色或清单和原因。
- 重复清单字段、错误的前置或版本会跳过整份清单。单人字段或部件无效时跳过该人。同名角色不会覆盖已经加载的人物。先加载内置角色，其他扩展按 `staticID` 排序。缺少主模组时扩展不会自行注册人物。
- 在新测试档实测开局、打印舱、换装和存读档。使用这些角色或部件的存档需要保留相应扩展。不要同时启用本地版和工坊版的同一扩展。
