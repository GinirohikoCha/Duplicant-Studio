# Duplicant Studio

**English** · [简体中文](README.zh-CN.md)

Create your own Duplicants in *Oxygen Not Included*. Choose who starts your colony, give an existing Duplicant a new look, and decide who can appear at the Printing Pod. The mod includes Tanjiro Kamado from *Demon Slayer* and Lucy from *Cyberpunk: Edgerunners*.

**[Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480)** · [Local install ZIP](dist/DuplicantStudio.zip) · [Character pack guide](examples/README.md) · [Author kit](dist/creator/DuplicantStudio-Authors.zip)

[![Lucy in the in-game outfit editor, with Prism Eyes, a choice of faces and a matching jacket and belt](dist/in-game-face-en.png)](dist/in-game-face-en.png)

**New in v0.9.0** — Change faces and pants separately, draw collars and belts, and keep saving outfits as new slots open up. Use the local ZIP for these features if your Workshop copy is still on an earlier version.

## Getting started

1. Subscribe on Steam, enable **Duplicant Studio** in **Mods**, then restart the game. Keep only one copy of the mod enabled.
2. Open **Duplicant Studio → Outfits** on the main menu. Select Lucy, open **Pants**, and try Tanjiro's tapered pants. Click **Walk** or **Climb** to see how the pieces move together.
3. Click an empty **+** slot to save the look. In a colony, select a regular Duplicant, open **Duplicant Studio**, choose the outfit, and click **Apply Look**.

The in-game UI follows the game language. Chinese uses the Chinese translation. Other locales use English. The offline art editor also has a language switch.

<details>
<summary>Manual installation and upgrades</summary>

Close the game and back up your saves. On Windows, `mods` below refers to `Documents\Klei\OxygenNotIncluded\mods`.

- Extract [DuplicantStudio.zip](dist/DuplicantStudio.zip) into `mods\Local`. Check that `mods\Local\DuplicantStudio\mod.yaml` exists. Enable the mod and restart.
- When switching to Steam, move the local copy out of `mods`. Also remove the old standalone `TanjiroLucy` folder if you have it. Character and accessory IDs stay the same.
- Outfits saved before v0.9.0 open with the game's default face and pants. Tanjiro's scar now belongs to the **Scar** face. Select it and save again if you want the scar on an older outfit.
- If individual downloads fail, [download the repository](https://github.com/GinirohikoCha/Duplicant-Studio/archive/refs/heads/main.zip). The install ZIP and author kit are in `dist` and `dist/creator`.

</details>

## Characters and outfits

**Already rolled the traits you want?** Open **Choose → Outfits → Apply Look** on the starting card. Choosing a character under **Characters → Confirm** rerolls that card's interests and traits.

| Goal | Where to go |
| --- | --- |
| Pick a starting Duplicant | Open **Choose** on a regular starting card. Characters already on other cards are greyed out. |
| Dress a Printing Pod candidate | Click **Style** on the card and use **Apply Look**. |
| Restyle a colony member | Open the studio from the Duplicant's action menu. Their name, skills and attributes stay intact. |
| Mix facial features | Choose **Face** for a painted head or scar. Pick **Eyes** separately. Lucy uses the **Lucy** face and **Prism Eyes**. Selecting a **Skin** restores a base face. |
| Check the fit | Switch between idle, walk, side, bend, climb and cheer. Use **Flip** and **Freeze** to compare outfits at the same point in an animation. |

Collars go with tops. Belts and optional footwear go with pants. Tanjiro's pants include white leg wraps and sandals. Changing a piece removes the wardrobe layer covering it. Protective equipment may still cover clothing.

| Pants and belt | Saved outfits beyond slot six |
| :---: | :---: |
| [![Lucy wearing the Night City shorts](dist/in-game-pants-en.png)](dist/in-game-pants-en.png) | [![Outfit 07 in the random pool](dist/in-game-expanded-en.png)](dist/in-game-expanded-en.png) |

## Random candidates and outfits

**Rosters** controls who appears. To roll Lucy only at the Printing Pod, turn off **Game Start** for her, leave **Printing Pod** enabled, and click **Save Rosters**. You can still choose her manually at the start.

- Use the arrows beside **All Packs** to select a pack, then click **This Pack Only**. A pack with no starting candidates leaves the starting roster unchanged. **Allow All** restores the full roster after you save.
- Keep at least one regular candidate in each roster. Small pools can produce duplicates. Bionics and story-specific characters follow the game's rules.

**Add to Pool** controls what new candidates wear. Save an outfit, select its slot, then click **Add to Pool**. Additional slots appear as you fill the current ones. Remove all outfits from the pool to restore default clothes. If a pack is missing, its saved outfits stay in place and random rolls skip them.

## Make a character pack

### Use the in-game editor

1. From the main menu, choose a look in **Outfits** and open [Create Pack](dist/in-game-creator-en.png).
2. Enter a name, optional bio, gender, stress and overjoy responses. Choose **Start and Printing Pod** or **Printing Pod Only**.
3. Click **Export Pack → Export Folder**. Copy the complete `Crew_…` folder into `Documents\Klei\OxygenNotIncluded\mods\Local`.
4. Enable the main mod and your pack. Restart and find the pack with the arrows beside **All Packs** in **Characters**.

The in-game exporter uses base game and bundled parts. Each export gets a new ID. Keep the original `staticID` and character keys when updating a published pack.

### Draw your own parts

Open **Create Pack → Open Art Editor**. The editor runs locally in your browser. **Tools Folder** opens the folder containing `ONI-Studio.html` and `DuplicantStudio-Authors.zip`. The usual Windows Workshop location is `Documents\Klei\OxygenNotIncluded\mods\Steam\3862144480\Creator`.

You can also [download the author kit](dist/creator/DuplicantStudio-Authors.zip) without the game. Extract it outside the mod folder, open `dist/ONI-Studio.html`, and load `dist/EmberCrew.oni.json` to try the sample team.

1. Save your current work. Enter your character's details in **Profile**.
2. Download templates in **Hair Fit** and **Look**. Keep the transparent margins. A face takes three views. A top takes three views plus two sleeves. Pants take three hip views and four leg poses. Collars and belts each take an optional front and back pair.
3. Import the PNGs, compare the three directions and hat preview, then export a ZIP. Save the editable `.oni.json` outside the mod folder so updates cannot overwrite it.
4. Extract the pack to `mods\Local`, enable it, and restart. Check movement and fit in the in-game preview.

[Author guide](examples/README.md) · [PNG templates](dist/TanjiroLucy-art.zip) · [Built-in project](dist/TanjiroLucy.oni.json) · [Manifest schema](examples/duplicant-studio.schema.json)

| Example | Try this |
| --- | --- |
| [MyFirstPack](examples/MyFirstPack) · [ZIP](dist/creator/MyFirstPack.zip) | Edit one character's name, appearance and reactions. |
| [StudioExample](examples/StudioExample) · [ZIP](dist/creator/StudioExample.zip) | Make one character available at the start and the other only at the Printing Pod. |
| [EmberCrew ZIP](dist/creator/EmberCrew.zip) · [Project](dist/EmberCrew.oni.json) | Inspect four custom hairstyles with separate hat variants. |

### Publish on Steam

Use **Oxygen Not Included Uploader** to upload just your character pack folder. On your pack's Workshop page, choose **Add/Remove Required Items** and add [Duplicant Studio](https://steamcommunity.com/sharedfiles/filedetails/?id=3862144480) (`3862144480`). Both editors already set `"Requires": "OSC.DuplicantStudio"` in the manifest. Set the Steam dependency separately. Leave the main mod's DLL out of the pack.

## Compatibility and troubleshooting

Neither the main mod nor exported packs require DLC. After changing game modes, check that the mod is enabled in the active mode and restart.

- **Test coverage** — On Windows build U60-766861, v0.9.0 was tested with the base game and with *Spaced Out!*, *The Frosty Planet Pack*, *The Bionic Booster Pack* and *The Prehistoric Planet Pack* together. Checks included starting cards, a new colony and the Printing Pod. The full 16-combination matrix was run on v0.8.2. The Aquatic Planet Pack and the Neutron and Classic Critter cosmetic packs have no loading restrictions but remain untested.
- **Where are my outfits?** The `mods\config\OSC.DuplicantStudio` folder holds `look-1.json`, `look-2.json` and subsequent slots, `roster.json` and `Exports`. Outfits and rosters are shared across local saves. Keep any packs your saves use enabled.
- **Where is my character?** Copy the export to `mods\Local`, enable it and restart. Printing Pod Only characters do not appear on starting cards. Look for `[DuplicantStudio]` and `Skipped` in `%USERPROFILE%\AppData\LocalLow\Klei\Oxygen Not Included\Player.log`.

## Building from source

[Native game UI](native/Studio.cs) · [Rosters](native/Roster.cs) · [Pack loading](native/CharacterPacks.cs) · [In-game exporter](native/Creator.cs) · [Offline editor](src) · [Animation frames](src/parts.js)

For the native build, install the .NET SDK and PowerShell and supply your game directory. The [built-in art](native/builtins) is included.

```powershell
pwsh -NoProfile -File .\tools\build-native.ps1 -GameDir 'E:\SteamLibrary\steamapps\common\OxygenNotIncluded'
```

For a full build, use Node.js 20+, Chrome or Chromium (`CHROME_PATH` overrides discovery), and PowerShell 7.4+. Adjust the default game directory in [build-native.ps1](tools/build-native.ps1) if needed.

```powershell
npm ci
npm run release
```

`npm test` builds and tests the offline editor, both languages, PNG import, ZIP export, atlas placement and animation data. `npm run release` also regenerates art, validates examples, builds both kits and compiles the mod. Only `-TestBuild` includes the [in-game tests](tests/Smoke.cs). The regular build outputs [the mod folder](dist/DuplicantStudio) and [install ZIP](dist/DuplicantStudio.zip).
