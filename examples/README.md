# Character packs for Duplicant Studio

**English** · [简体中文](README.zh-CN.md)

A character pack is a separate *Oxygen Not Included* mod. Players enable it alongside [Duplicant Studio](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480), which registers the characters and supplies the editor and rosters. Ship the data and art for your pack. The main mod provides the DLL.

## Choose a starting point

- **Use existing parts.** From the main menu, open **Duplicant Studio → Outfits**, choose a look, then click **Create Pack**. Enter the name, bio, reactions and availability. Select **Export Pack → Export Folder**. One `Crew_…` folder is created under `Documents\Klei\OxygenNotIncluded\mods\config\OSC.DuplicantStudio\Exports`. The in-game exporter supports base game and bundled parts.
- **Draw your own.** In **Create Pack**, click **Open Art Editor**. The tool runs offline. Click **Tools Folder** to locate `ONI-Studio.html` and `DuplicantStudio-Authors.zip`. You can also [download the kit from GitHub](https://github.com/GinirohikoCha/Duplicant-Studio/blob/main/dist/creator/DuplicantStudio-Authors.zip). Extract it outside the mod directory to avoid losing work during updates.
- **Edit a manifest.** Copy [MyFirstPack](MyFirstPack) for one character or [StudioExample](StudioExample) for two with different availability. The author kit also includes `examples/EmberCrew` with four custom hairstyles. In the source repository the release script puts that example under `dist/creator`.

## Prepare your art

Open the [offline editor](../dist/ONI-Studio.html) in a browser after downloading it. Load the [EmberCrew project](../dist/EmberCrew.oni.json) or start a team in **Profile**. Save your project before switching. Each project can hold 1–16 characters.

Download hair templates under **Hair Fit** and the rest under **Look**. Use transparent PNGs, up to 8 MB per file and 4096 pixels on the longest side. Leave the template canvas and transparent margins intact.

| Part | PNGs in import order | Fit notes |
| --- | --- | --- |
| Hair | Front, back, right | A single front image can be reused. Leave the face open in front and draw the full hair mass at the back. |
| Hat hair | Optional second set of three views | Supply all six hair images for separate hat art. Otherwise the editor crops the regular hair at the hat brim. |
| Face | Front, back, right | Three square images. Paint the head color, outline and markings. Keep the animated eyes and mouth clear. |
| Top | Front, back, right, upper sleeve, lower sleeve | Square torso images, then 1:2 and 6:7 sleeves. Preserve the elbow margin. |
| Pants | Front, back, right, leg, bent, folded, straight | Three square hip images and four 2:3 leg images. Keep the knee and ankle margins. |
| Collar and belt | Front and back for each optional piece | Expand **Collar** when importing a top or **Belt** when importing pants. Both views must be 25:16. Leave both empty to use the editor preset. |
| Footwear | Optional set of four 2:3 PNGs | Select Tanjiro's pants and download their templates for an example. Draw each shoe on the matching leg canvas, hide the leg before exporting the PNG, then import all four under **Footwear**. Leave empty to use the game's shoes. |

Hair positioning uses the imported aspect ratio. A 464 × 464 PNG uses the 116 × 116 head grid, regardless of the hairstyle selected before import. Use **Hair Fit** to adjust each view separately. If covering an ear, extend the lock below the ear in both the front and side views. Compare the hat preview too.

Export a ZIP, then save the editable `.oni.json` with the final IDs. Check idle, side, back, walking, bending, climbing and hat poses in the game. The offline preview uses reference poses. The game controls the live animations.

## Test and publish

1. Extract the ZIP if needed. Copy the folder containing `mod.yaml` directly into `Documents\Klei\OxygenNotIncluded\mods\Local`. Enable your pack and Duplicant Studio, then restart. Avoid enabling local and Workshop copies together.
2. Under **Characters**, use the arrows beside **All Packs** to find your pack. Check the two **Rosters** columns. Printing Pod Only characters should be absent from starting cards. Try a new colony, the Printing Pod, outfit changes and a save/reload.
3. Open **Oxygen Not Included Uploader** from Steam's Tools library. Use **Add** for the first upload or **Edit** on your existing item for updates. Upload only your pack folder. Exclude the main DLL, author kit and project files.
4. On your Workshop item, select **Add/Remove Required Items** and add [Duplicant Studio](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480). Verify that the link points to `3862144480`. The manifest dependency and the Workshop setting are separate.

A fresh in-game export creates new IDs. Keep the original `staticID` and character keys when updating. To merge characters, put the entries under one `Characters` object with unique keys and include the animation folders they use.

## Manifest reference

Use UTF-8. Set a unique `staticID` such as `Mira.Greenhouse` in `mod.yaml`. Its title appears in the source filter. Keep the game and API settings in `mod_info.yaml` and increment `version` on updates.

```text
Greenhouse/
  mod.yaml
  mod_info.yaml
  strings/
    duplicant-studio.json
```

Example `strings/duplicant-studio.json`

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

The only top-level fields are `Schema`, `Requires` and `Characters`. A manifest can contain 1–128 characters and must fit in 1 MiB. IDs are 2–96 characters, start with a letter and use ASCII letters, digits and underscores. They are uppercased on load. Prefix them with your author and pack names. `OSC_TANJIROLUCY_` is reserved.

| Field | Value and default |
| --- | --- |
| `Name`, `NameZh` | Default name required, Chinese translation optional. Up to 64 characters each. |
| `Description`, `DescriptionZh` | Up to 512 characters each. Chinese falls back to the default text. |
| `Gender` | `Male`, `Female` or `NB` (default). |
| `StressTrait` | `UglyCrier` (default), `Aggressive`, `BingeEater` or `StressVomiter`. |
| `JoyTrait` | `SuperProductive` (default), `BalloonArtist`, `SparkleStreaker` or `StickerBomber`. |
| `HeadShape`, `Eyes` | Game indices, each defaulting to 1. A painted face retains the native skin for the mouth and limbs. |
| `Hair`, `Body` | Game index (default 1) or a hair or torso symbol. |
| `Face`, `Pants` | Optional `headshape_` and `pelvis_` symbols. Pants require a matching `leg_` symbol. |
| `EyeStyle` | Optional animated `eyes_` symbol. Keep `Eyes` as the native fallback. |
| `Anim` | Custom KAnim name without `_kanim`. Omit for base and bundled parts. |
| `HairName`, `BodyName`, `FaceName`, `PantsName` | Optional part captions up to 64 characters. Fallback is the character name. |
| `Printable` | Defaults to `true`. Set to `false` to hide the character from regular selection and printing while registering their parts. |
| `StartingMinion` | Defaults to `true`. Set to `false` for Printing Pod Only when printable. |

Field names are case-sensitive. Use booleans without quotes. Text excludes control characters, angle brackets and braces. Use existing indices from 1 to 999. Exporting a look from the game is a good way to check them. Keep identical keys across languages.

### Built-in symbols

Use these directly without copying art. Faces, pants and custom eye animations require Duplicant Studio v0.9.0 or later.

| Field | Tanjiro | Lucy |
| --- | --- | --- |
| `Hair` | `hair_osc_7e85383a` | `hair_osc_5b9d8ea2` |
| `Body` | `torso_osc_7e85383a` | `torso_osc_5b9d8ea2` |
| `Face` | `headshape_osc_7e85383a` | `headshape_osc_5b9d8ea2` |
| `Pants` | `pelvis_osc_7e85383a` | `pelvis_osc_5b9d8ea2` |
| `EyeStyle` | Omit | `eyes_osc_5b9d8ea2` |

### Custom animation files

The editor generates these files. For manual builds, keep each character's custom symbols in the KAnim named by `Anim`. For `"Anim": "mira_sunny_parts"`, the layout is

```text
anim/assets/mira_sunny_parts/
  mira_sunny_parts.png
  mira_sunny_parts_build.bytes
  mira_sunny_parts_anim.bytes
```

Use lowercase ASCII letters, digits and underscores, starting with a letter. Symbol suffixes take 2–96 characters and animation names take 1–111.

- Pair `hair_` with `hat_hair_` using the same suffix.
- Pair `torso_` with `arm_sleeve_` and `arm_lower_sleeve_`. An optional `neck_` with that suffix uses frames 0 and 1.
- `headshape_`, `leg_` and optional `foot_` each need frames 0–3. `pelvis_` and an optional `belt_` need coverage for 0–4 and 10–26. The leg, belt and footwear use the pelvis suffix.
- `eyes_` needs frames 0–27 and 29–44. Packs without optional trim symbols use the game's collar or belt.

## Validation

From the kit or repository root, run PowerShell 7.4+ with your own folder as the final argument.

```powershell
pwsh -NoProfile -File .\tools\validate.ps1 .\examples\MyFirstPack
```

Associate the [JSON Schema](duplicant-studio.schema.json) with `**/strings/duplicant-studio.json` in your editor settings. The script checks layout, fields, dependencies, duplicate keys and required files. Confirm the actual indices and animation fit in game.

Search `%USERPROFILE%\AppData\LocalLow\Klei\Oxygen Not Included\Player.log` for `[DuplicantStudio]`. A line reading `registered 2/2` means both characters loaded. Check `Skipped` for rejection reasons. Duplicate fields or an invalid dependency or schema version invalidate the manifest. A bad character entry is skipped individually. Bundled characters load first, then packs in `staticID` order. A later duplicate cannot overwrite an earlier character.
