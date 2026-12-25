# 复制人工坊 · Duplicant Studio

复制人工坊是《缺氧》（Oxygen Not Included）的游戏内角色编辑器。你可以开局直接选人，给已有的复制人换发型、搭衣服，还能分别设置开局和打印舱会随机刷出谁。自己捏的角色可以打包分享给其他玩家。

内置《鬼灭之刃》的灶门炭治郎和《赛博朋克：边缘行者》的露西。订阅后自带离线素材工具和作者工具包。

**[在 Steam 创意工坊订阅](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480)** · [本地安装包](dist/DuplicantStudio.zip) · [角色包制作指南](examples/README.md) · [作者工具包](dist/creator/DuplicantStudio-Authors.zip)

[![搭配套装实机截图，左侧预览炭治郎，右侧选择发型、眼睛、肤色和上衣。](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-tanjiro.png)](dist/in-game-tanjiro.png)

点击截图可查看仓库原图。如果单个文件下载失败，可以[从 GitHub 下载完整项目](https://github.com/GinirohikoCha/Duplicant-Studio/archive/refs/heads/main.zip)。解压后，截图和安装包在 `dist` 里，作者工具包在 `dist/creator` 里。

## 第一次使用

1. 在 Steam 订阅「复制人工坊」，进入《缺氧》的「模组」菜单，启用后重启游戏。
2. 在主菜单打开 **「复制人工坊」**，进入「搭配套装」。试试先选炭治郎，再从「上衣」里挑露西的「月白夹克」，点「行走」或「爬梯」看看效果。
3. 喜欢这套搭配就点带 **＋** 的空位保存。进入存档后，选中一名普通复制人，打开「复制人工坊」，选中刚才的套装，再点「应用外观」。

**兼容性**　v0.8.2 支持纯本体，主模组和编辑器导出的角色包都不要求购买 DLC。可以在本体和《眼冒金星！》模式下搭配内容包使用。切换模式后，如果主菜单没有「复制人工坊」，请在当前模式的「模组」菜单中确认已启用并重启游戏。

普通复制人的随机名单不会改变仿生人的抽取结果。切换 DLC 或停用角色包后，随机搭配会跳过缺少部件的套装，保留原来的保存位。所有套装都不可用时，复制人沿用游戏默认外观。

<details>
<summary>已验证的 DLC 范围</summary>

Windows 版 U60-766861 实测覆盖纯本体，以及《眼冒金星！》《寒霜行星包》《仿生增幅包》《史前行星包》的开关组合。测试包括内置角色、换装预览、随机名单和导出角色包。纯本体和四个 DLC 全开时还检查了开局选人、换装保留属性及打印舱候选人生成。

《水生行星包》《中子装扮包》和《经典小动物装扮包》没有加载限制，尚未在安装这些内容的环境里实测。选人沿用游戏的重抽流程，保留世界专属的开局处理。仿生人使用游戏原有的外观与特质规则。

</details>

<details>
<summary>手动安装或从旧版升级</summary>

退出游戏并备份存档。下文的 `mods` 指 Windows「文档」下的 `Klei\OxygenNotIncluded\mods` 文件夹。

- **手动安装**　下载 [DuplicantStudio.zip](dist/DuplicantStudio.zip)，解压到 `mods\Local`。确认能直接找到 `mods\Local\DuplicantStudio\mod.yaml`，再到游戏里启用并重启。
- **切换到 Steam 版**　先将 `mods\Local\DuplicantStudio` 移出模组目录，避免同时加载两个版本。
- **从旧双人包升级**　将 `mods\Local\TanjiroLucy` 移出模组目录。新版沿用两名角色及其部件的 ID。

</details>

## 开局选人和换装

**已经刷到喜欢的特质，只想换个样子？** 在开局卡片点「选人」，切到「搭配套装」，最后点「应用外观」。如果点的是「选定角色」，游戏会重新抽取这张卡的兴趣和特质。

| 想做什么 | 在哪里操作 |
| --- | --- |
| 指定开局人选 | 在普通复制人的[开局卡片](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-chosen.png)点「选人」→「选择角色」，点头像后选「选定角色」。其他卡片已选的人会显示为灰色。 |
| 给打印舱候选人换装 | 在候选卡上点「换装」，选好造型后点「应用外观」。 |
| 给已有复制人换装 | 在殖民地里选中普通复制人，从操作菜单打开「复制人工坊」。换装会保留姓名、技能和属性。 |
| 看衣服动起来的效果 | 在预览区切换待机、行走、侧身、弯腰、爬梯或欢呼。点「镜像」换方向，点「定格」可在同一帧对比两套衣服。 |

| 开局选人 | 给露西搭配套装 |
| :---: | :---: |
| [![开局选人时预览炭治郎](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-cardui.png)](dist/in-game-cardui.png) | [![露西的发型和服装预览](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-lucy.png)](dist/in-game-lucy.png) |

## 谁会随机出现，穿哪一套？

**「随机名单」决定谁会出现。** 比如想让露西只在打印舱随机出现，就把她的「开局随机」设为「关闭」，保留「打印舱随机」为「允许」，再点「保存名单」。下次生成候选人时生效，开局时仍可手动选她。

- 想只抽某个角色包，用「全部来源」旁的箭头切到该包，点「只选此包」再保存。如果包里的角色都只能进打印舱，开局名单会保持原样。要恢复默认名单，点「全部允许」再保存。
- 开局和打印舱的名单各需保留至少一名普通复制人。候选人数太少时可能重复。仿生人和剧情指定角色不受影响。

**「随机搭配」决定新候选人穿什么。** 最多可以保存 6 套造型。选中已保存的套装，点「加入随机搭配」。之后每次随机生成普通复制人，游戏都会从中抽一套。移出全部套装后，新候选人就会穿自己的默认服装。

| 分别设置开局和打印舱名单 | 只从示例扩展「星火小队」里选人 |
| :---: | :---: |
| [![随机名单中的两列开关](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-pool.png)](dist/in-game-pool.png) | [![以星火小队示例包为来源筛选随机名单](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-pack-pool.png)](dist/in-game-pack-pool.png) |

## 做一个自己的角色包

用原版和内置部件就能在游戏里做出第一个角色包，全程不用写代码。

1. 从**主菜单**进入「复制人工坊」，在「搭配套装」里选好外观，点「制作角色包」。
2. 给角色起个名字，选好性别、压力反应和喜悦反应，再选「开局与打印舱」或「仅打印舱」。简介可以留空。
3. 点「导出角色包」→「导出文件夹」。把整个 `Crew_…` 文件夹复制到 Windows「文档」下的 `Klei\OxygenNotIncluded\mods\Local`。
4. 在游戏中同时启用「复制人工坊」和新角色包，重启后进入「选择角色」，用「全部来源」旁的箭头找到自己的包。

[制作角色包（中文界面）](dist/in-game-creator.png) · [Create Pack (English UI)](dist/in-game-creator-en.png) · [按角色包查找人物](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-pack-actors.png) · [试穿扩展部件](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-pack-wardrobe.png)

### 自己画发型和衣服

从 0.8.1 开始，素材工具随主模组安装。进入**主菜单 → 复制人工坊 → 制作角色包 → 打开素材工具**，默认浏览器会打开本机的编辑器，离线也能用。游戏设置为中文时显示中文，其他语言使用英文。单独打开工具时跟随浏览器语言，右上角可以切换中英文。

点「工具文件夹」可找到 `ONI-Studio.html` 和完整的 `DuplicantStudio-Authors.zip`。Windows 订阅版通常在「文档」下的 `Klei\OxygenNotIncluded\mods\Steam\3862144480\Creator`。把压缩包解压到模组目录外，点编辑器右上角「打开」，选择解压后的 `dist/EmberCrew.oni.json` 就能查看示例。自己的工程也请保存在订阅目录外，以免更新时被覆盖。

未安装游戏也可以[单独下载作者工具包](dist/creator/DuplicantStudio-Authors.zip)，解压后打开 `dist/ONI-Studio.html`。

1. 在「角色档案」点「新建单人小队」，填写角色资料。开始前记得保存原工程。
2. 在「发型校准」下载发型模板，在「外观 → 上衣」下载衣服模板。用绘图软件在原画布上绘制透明 PNG。发型要画正面、背面和朝右侧面，衣服还要把上臂袖和前臂袖分开画。
3. 回到「外观」点「导入 PNG」和「导入上衣」，切换正面、侧面、背面和戴帽预览。需要微调时，去「发型校准」单独调整每个方向。
4. 点「导出角色包」，设置独有的模组 ID，下载 ZIP。再点「保存工程」保留可继续修改的 `.oni.json`。解压 ZIP，把含 `mod.yaml` 的文件夹放进 `mods\Local`，重启游戏后检查走路和爬梯动作。

[查看素材工具界面](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/studio.png) · [查看模板尺寸、导入顺序和发布步骤](examples/README.md)

### 分享到 Steam 创意工坊

导出只会在本机生成文件。要分享给其他玩家，用 Oxygen Not Included Uploader **只上传自己的角色包文件夹**，然后在该扩展的工坊页面点「添加或移除必需物品」，添加[复制人工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480)。扩展里不用附带主模组的 DLL。

| 在哪里设置 | 填什么 |
| --- | --- |
| 扩展的 Steam 必需物品 | 复制人工坊，物品 ID 为 `3862144480` |
| 扩展的 `strings/duplicant-studio.json` | `"Requires": "OSC.DuplicantStudio"`，游戏导出时已自动填写 |

每次导出都会创建新的文件夹和 ID。更新已发布的角色包时，请保留原包的 `staticID` 和角色 ID，以便旧存档继续识别这些角色。

<details>
<summary>多人角色包、自绘发型和上衣</summary>

[作者工具包](dist/creator/DuplicantStudio-Authors.zip) 提供模板、离线素材工具和检查脚本。游戏内导出支持原版及内置部件。想加入自己画的发型或上衣，可以用浏览器打开下载后的 [ONI-Studio.html](dist/ONI-Studio.html)，按[作者指南](examples/README.md)导入透明 PNG，生成游戏所需的动画资源。一个角色包最多可包含 128 名角色。

| 示例 | 适合了解什么 |
| --- | --- |
| [小葵](examples/MyFirstPack) · [下载模板](dist/creator/MyFirstPack.zip) | 从一个角色开始，修改姓名、外观和个性。 |
| [晴空小队](examples/StudioExample) · [下载示例](dist/creator/StudioExample.zip) | 把两人放进一个包，让小风可以开局出现，小雨只进打印舱。 |
| [星火小队](dist/creator/EmberCrew.zip) · [编辑工程](dist/EmberCrew.oni.json) | 四名角色使用自绘发型，包含戴帽时的样式。 |

这些示例单独提供。发布前可用 PowerShell 7.4 或更高版本检查角色包，在仓库或工具包根目录运行下方命令，将最后一个路径换成你的角色包目录。

```powershell
pwsh -NoProfile -File .\tools\validate.ps1 .\examples\MyFirstPack
```

[透明 PNG 模板](dist/TanjiroLucy-art.zip) · [内置角色编辑工程](dist/TanjiroLucy.oni.json) · [三视图与戴帽对照](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/TanjiroLucy-views.png) · [角色清单格式](examples/duplicant-studio.schema.json)

</details>

## 常见问题

**为什么换了上衣却看不到？**

应用上衣或整套造型时，模组会取下挡住它的衣橱上装，保留其他装扮和装备。防护服仍可能盖住上衣。

**换个存档还能用保存的套装吗？**

可以。套装和随机名单在本机各存档间共用，保存在 `mods\config\OSC.DuplicantStudio` 下的 `look-1.json` 至 `look-6.json` 和 `roster.json` 中。导出的角色包在同一目录的 `Exports` 文件夹里。存档用过第三方角色或部件时，请保留对应的扩展和主模组。

**为什么找不到刚导出的角色？**

确认已把角色包从 `Exports` 复制到 `mods\Local`，并在游戏中启用后重启。选了「仅打印舱」的角色不会出现在开局卡片上。如果角色图鉴里也找不到，在 `%USERPROFILE%\AppData\LocalLow\Klei\Oxygen Not Included\Player.log` 里搜索 `[DuplicantStudio]`，查看标有 `Skipped` 的记录。

## 源码与构建

游戏内界面和角色加载逻辑在 [native](native)。[Studio.cs](native/Studio.cs) 负责选人和换装，[Roster.cs](native/Roster.cs) 负责随机名单，[Creator.cs](native/Creator.cs) 导出角色包，[CharacterPacks.cs](native/CharacterPacks.cs) 读取扩展。离线工具在 [src](src)，其中 [pack.js](src/pack.js) 生成图集和 KAnim，[fit.js](src/fit.js) 处理衣袖与躯干的衔接。

<details>
<summary>编译主模组、运行测试和打包</summary>

**只编译游戏模组**需要 .NET SDK、PowerShell 和本机《缺氧》的游戏程序集。仓库已包含[内置资源](native/builtins)。在仓库根目录执行以下命令，将 `-GameDir` 换成自己的游戏安装目录。

```powershell
pwsh -NoProfile -File .\tools\build-native.ps1 -GameDir 'E:\SteamLibrary\steamapps\common\OxygenNotIncluded'
```

输出为 [主模组目录](dist/DuplicantStudio) 和 [本地安装包](dist/DuplicantStudio.zip)。

**完整构建**还需要 Node.js 20 或更高版本、Chrome 或 Chromium、PowerShell 7.4 或更高版本。可用环境变量 `CHROME_PATH` 指定浏览器可执行文件。若游戏安装路径与上例不同，先修改 [build-native.ps1](tools/build-native.ps1) 中的默认 `$GameDir`。

```powershell
npm ci
npm run release
```

- `npm test` 会构建离线工具，检查 ZIP 导出、发型和衣服的 PNG 导入导出、动画帧及图集。无需启动游戏。
- `npm run release` 会先运行上述测试，再生成素材、编译主模组、校验示例并打包作者工具。上传步骤见[工坊更新清单](workshop/README.md)。
- 给编译脚本传入 `-TestBuild` 才会编入 [实机测试代码](tests/Smoke.cs)，输出到 `.tmp/smoke`。普通玩家安装包不含自动测试逻辑。

下列动作对照图取自测试版。每组按原版复制人、炭治郎、露西排列，正式版一次预览一人。

[待机与爬梯](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-poses0.png) · [侧脸和背面](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-poses1.png) · [挥手与屈臂](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-poses2.png) · [跑动和工作](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-poses3.png) · [殖民地实拍](https://cdn.jsdelivr.net/gh/GinirohikoCha/Duplicant-Studio@6376c7fe8ccd22f6c16925f691631707fb679706/dist/in-game-colony.png)

</details>
