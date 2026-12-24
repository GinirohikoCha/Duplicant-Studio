# 给《复制人工坊》制作角色包

玩家启用 **复制人工坊 | Duplicant Studio** 和你的扩展即可。主模组负责注册人物、读取部件、显示原生界面和管理随机名单。你只发布自己的数据和素材，不需要写 C# 或分发 DLL。

## 从游戏里做第一个角色

1. 在游戏主菜单打开「复制人工坊」，在「搭配套装」中选好发型、肤色、眼睛和上衣。可以先点「选择角色」挑一个基础外观。
2. 点「制作角色包」，输入姓名、简介，选择性别、压力反应、喜悦反应，再选择「开局与打印舱」或「仅打印舱」。点「导出角色包」和「打开文件夹」。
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
| `HeadShape`、`Eyes` | 可用的游戏整数编号。肤色同时作用于头、嘴和四肢 | 各为 1 |
| `Hair`、`Body` | 原版编号或自定义发型、上衣符号 | 各为 1 |
| `Anim` | 自绘部件的动画资源名，省略 `_kanim` 后缀 | 使用原版和内置部件时省略 |
| `HairName`、`BodyName` | 自绘部件在搭配页显示的名称，各最多 64 个字符 | 角色名 |
| `Printable` | `false` 会从开局、打印舱和常规图鉴都隐藏该人物，保留注册记录和部件 | `true` |
| `StartingMinion` | `false` 表示仅打印舱，受 `Printable` 限制 | `true` |

字段区分大小写，布尔值不加引号。名字和简介不含控制字符、尖括号或花括号。部件编号范围为 1 至 999，实际以游戏中存在的部件为准。最稳妥的取号方法是先在游戏中试穿，再导出查看。内置部件可直接使用下列符号，无需复制资源。

| 内置造型 | `Hair` | `Body` |
| --- | --- | --- |
| 炭治郎 | `hair_osc_7e85383a` | `torso_osc_7e85383a` |
| 露西 | `hair_osc_5b9d8ea2` | `torso_osc_5b9d8ea2` |

## 加入自绘部件

1. 用 Chrome 或 Edge 打开 [离线素材工具](../dist/ONI-Studio.html)。可打开 [星火工程](../dist/EmberCrew.oni.json) 或在「角色档案」中新建单人小队。离线工程支持 1 至 16 人。
2. 在「发型校准」下载模板，按正面、背面、朝右侧面绘制三张透明 PNG。独立帽下版按同一顺序再准备三张，保持各方向画布和定位一致。到「外观」导入 PNG，逐方向检查眉眼、帽沿和后脑。
3. 在「外观」下载上衣模板。按正面、背面、朝右侧面、上臂袖、前臂袖一次导入五张透明 PNG。三张躯干为正方形，上臂袖为 1∶2，前臂袖为 6∶7。保持透明留白，避免袖口、领口、腰带错位。保留原始高清稿，工程导入时会缩小大图。
4. 取独有的模组 ID 和人物 ID，点「导出角色包」，再「保存工程」。`.oni.json` 是编辑用的工程，游戏读取解压后的扩展文件夹。更新时沿用原 ID，避免存档丢失部件。
5. 自绘发型须含 `hair_作者后缀` 和 `hat_hair_作者后缀`，自绘上衣须含 `torso_作者后缀`、`arm_sleeve_作者后缀`、`arm_lower_sleeve_作者后缀`。实际后缀使用小写英文字母开头的 2 至 96 位小写字母、数字或下划线。`Anim` 使用小写英文字母开头的 1 至 111 位小写字母、数字或下划线。一个角色的自绘部件需来自其指定的同一份 KAnim，工具会自动生成相关文件。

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
- 用 Oxygen Not Included Uploader 只上传你自己的角色包文件夹。在**你的扩展物品页**打开「添加或移除必需物品」，选择[复制人工坊 | Duplicant Studio](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480)。保存后点击必需物品，确认打开的链接包含 `id=3862144480`。
- Steam 工坊物品 ID 为 `3862144480`。游戏内清单保留 `"Requires": "OSC.DuplicantStudio"`。这两处都要设置，扩展不需要附带主模组 DLL。
