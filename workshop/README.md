# 《复制人工坊》工坊更新清单

**主模组只建一个创意工坊物品。** 游戏内编辑器、角色包加载器、灶门炭治郎、露西和作者工具都在 `DuplicantStudio` 里。不要单独上传旧双人包、测试样例或作者工具包。

## 更新已发布的主模组

[复制人工坊 | Duplicant Studio](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480) 的 Steam 物品 ID 为 `3862144480`，游戏内 `staticID` 为 `OSC.DuplicantStudio`。发布 0.8.2 时，在原条目更新主模组和兼容性标签，核对订阅安装后的 14 个文件。

### 更新说明和展示图

在物品页「所有者控制 → 编辑标题与描述」中切换语言。简体中文标题为「复制人工坊 | Duplicant Studio」，英文标题为「Duplicant Studio」。两种语言的正文分开保存，各自在顶部保留对应语言的测试阶段和留言反馈提示。更新后分别检查这两个页面。

| 语言 | 对应文案 | 公开页面 |
| --- | --- | --- |
| 简体中文 | [DuplicantStudio.txt](DuplicantStudio.txt) | [查看简体中文介绍](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480&l=schinese) |
| 英语 | [DuplicantStudio.en.txt](DuplicantStudio.en.txt) | [查看英文介绍](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480&l=english) |

用「所有者控制 → [添加/编辑图片与视频](https://steamcommunity.com/sharedfiles/managepreviews/?id=3862144480)」管理展示图。说明和图库都可以在物品页编辑，无需重新上传模组。

### 单独更换右侧主封面

右侧方形主封面和左侧轮播图库分开管理。要换成[动态封面](Duplicant-Studio-Cover.gif)，在 Windows 上登录发布此物品的 Steam 账号，用 PowerShell 7 在项目根目录执行以下命令。脚本需要 .NET SDK 和本机《缺氧》的 Steamworks 库。

```powershell
# 只检查图片、所有权和原封面
pwsh -File .\tools\workshop-cover.ps1

# 确认后只发布主封面
pwsh -File .\tools\workshop-cover.ps1 -Publish
```

[封面脚本](../tools/workshop-cover.ps1)通过《缺氧》上传器的 Steam 接口只更新物品 `3862144480` 的主图。发布前会将原图备份到项目的 `.tmp/workshop-cover/` 子目录，完成后从 Steam 下载主图比对。图片相同时跳过提交。可用 `-Image .\workshop\Duplicant-Studio-Cover.png` 选择[静态版](Duplicant-Studio-Cover.png)，或用 `-GameDir` 指定游戏目录。

### 更新模组文件

从 Steam 库「工具」打开 **Oxygen Not Included Uploader**，本机也可以打开[上传器快捷方式](OniUploader.url)。点 **Refresh**，选中原条目，核对物品 ID 后点 **Edit**。请勿再点 **Add**，否则会创建新物品。若列表为空，先核对登录账号。只勾选需要更新的字段。

| 字段 | 选择 |
| --- | --- |
| Name | 保留各语言原有标题 |
| Update Data | [主模组文件夹](../dist/DuplicantStudio) |
| Update Preview Image | 只更新模组文件时取消勾选，保留当前主封面。换动图请使用上方的封面脚本。 |
| Update Details | 只更新文件时取消勾选，避免覆盖英文默认说明。更新说明时按上表分语言保存。 |
| Mod Type | new features、ui |
| DLC Compatibility | Base Game、Spaced Out!、The Frosty Planet Pack、The Bionic Booster Pack、The Prehistoric Planet Pack、The Aquatic Planet Pack |
| Visibility | 首次提交后 Steam 返回 Public。此版上传器的编辑窗口没有可见性选项 |
| 必需物品 | 主模组留空 |

在上传器选目录时，第一层应能看到 `mod.yaml`、`mod_info.yaml`、`DuplicantStudio.dll`、`anim`、`strings` 和 `Creator`。不要选择整个 `dist`、本地安装 ZIP 或单独的工具目录。

`Creator` 内应有离线素材工具 `ONI-Studio.html`、作者工具包 `DuplicantStudio-Authors.zip` 和两个语言入口 `locale/zh.html`、`locale/en.html`。保留 ZIP 压缩格式，避免游戏把示例识别成已安装的角色包。订阅后，可在[中文「制作角色包」](../dist/in-game-creator.png)或[英文 Create Pack](../dist/in-game-creator-en.png)页面检查底部的工具按钮。

```text
E:\Project\oni_skin\dist\DuplicantStudio
```

1. 勾选上表的六个兼容性标签。两款装扮包没有单独的兼容性标签。保持主模组和通用角色包的 `mod_info.yaml` 不设 `requiredDlcIds` 或 `forbiddenDlcIds`，也不要添加已弃用的 `supportedContent`。在中英文说明中列明[实测范围](../README.zh-CN.md#第一次使用)。
2. 核对文件、标题、说明和分发权限后点击 **Publish!**。若 Steam 提示需要[创意工坊协议](https://steamcommunity.com/sharedfiles/workshoplegalagreement)，由账号所有者阅读并决定是否接受。
3. 更新成功后用 **View this mod on Steam Workshop** 打开主模组物品页，核对 ID 仍为 `3862144480`，检查封面、描述和版本记录。
4. 推荐图库顺序为[开局选人](../dist/in-game-cardui.png)、[露西换装](../dist/in-game-lucy.png)、[随机名单](../dist/in-game-pool.png)、[制作新角色](../dist/in-game-creator.png)、[动作对照](../dist/in-game-poses0.png)。最后一张取自测试版的同帧比较，正式版的动作区一次预览一人。
5. 如展示[按包选择](../dist/in-game-pack-actors.png)、[扩展搭配](../dist/in-game-pack-wardrobe.png)或[整包随机](../dist/in-game-pack-pool.png)，请注明晴空小队和星火小队属于作者示例，默认仅含炭治郎和露西。

## 订阅测试和更新

退出游戏，先将 `mods\Local\DuplicantStudio` 暂时移出模组目录，避免本地版和工坊版重复。订阅主模组，启用后重启，用新测试档检查选人、随机名单、换装、打印舱和读档。后续在原物品上更新，保持 `staticID` 和已有角色、部件 ID 不变。

## 扩展作者怎么依赖主模组

作者可在主菜单通过「制作角色包」导出扩展，再用上传器发布自己的扩展文件夹。在**扩展的物品页**选择 **Add / Remove Required Items**，添加[复制人工坊 | Duplicant Studio](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480)。确认必需物品列表指向 `3862144480`。依赖方向为「扩展 → 复制人工坊」。主模组的必需物品留空。

[作者指南](../examples/README.zh-CN.md) · [作者工具包](../dist/creator/DuplicantStudio-Authors.zip) · [Steamworks 创意工坊](https://partner.steamgames.com/doc/features/workshop/implementation?l=schinese)
