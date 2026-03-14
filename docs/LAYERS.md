# Layers

## Source folder

All source SVG assets live under `zkPhilLayers`.

The current catalog was built from:

- `481` raw SVG files
- `455` selectable variants
- `13` colors
- `13` ordered layers

If a `zkPhilLayers/BodyBase/` folder is added, the empty placeholder slot under `Body` is replaced by `BodyBase`. In that configuration the catalog grows to `533` SVG files and `507` selectable variants, and `BodyBase` is automatically matched to the selected `Body` style and color.

## Colors

The supported color set is:

- `Brown`
- `Bubblegum`
- `Coral`
- `Espresso`
- `Grape`
- `Green`
- `Midnight`
- `Onyx`
- `Purple`
- `Saphire`
- `SkyBlue`
- `Teal`
- `Turquoise`

## Stack order

This is the canonical stack order stored in the registry, from top to bottom:

| Order | Layer | Selection rule | Assets | Variants |
| --- | --- | --- | ---: | ---: |
| 1 | `Top` | exactly 1 | 13 | 13 |
| 2 | `Eyes` | exactly 1 | 65 | 39 |
| 3 | `JawNose` | exactly 1 | 26 | 26 |
| 4 | `Teeth` | exactly 1 | 26 | 26 |
| 5 | `Spikes` | exactly 1 | 65 | 65 |
| 6 | `Body` | exactly 1 | 52 | 52 |
| 7 | `Special` | placeholder, skip unless `BodyBase/` is present | 0 | 0 |
| 8 | `BgOverlay` | 1 to 3 | 39 | 39 |
| 9 | `BgDust` | exactly 1 | 13 | 13 |
| 10 | `BgSpiral` | exactly 1 | 39 | 39 |
| 11 | `BgStars` | exactly 1 | 13 | 13 |
| 12 | `BgNebula` | exactly 1 | 117 | 117 |
| 13 | `BgColor` | exactly 1 | 13 | 13 |

`PhilRenderer` and `PhilNFT` both render these in reverse order so `BgColor` appears at the bottom and `Top` appears at the top.

## Folder mapping

### Top

- Subfolders: `Top1/`
- Styles: `Top1`
- Notes: 1 style, 13 colors, always exactly 1 selection

### Eyes

- Subfolders:
- `Eyes1/`
- `Eyes2/Eyes2Frame/`
- `Eyes2/Eyes2Lens/`
- `Eyes3/Eyes3Frame/`
- `Eyes3/Eyes3Lens/`
- Styles: `Eyes1`, `Eyes2`, `Eyes3`
- Notes:
- `Eyes1` is a single-asset selection
- `Eyes2` and `Eyes3` are two-asset selections composed from frame plus lens

### JawNose

- Subfolders: `JawNose1/`, `JawNose2/`
- Styles: `JawNose1`, `JawNose2`
- Notes: 2 styles, 13 colors each

### Teeth

- Subfolders: `Teeth1/`, `Teeth2/`
- Styles: `Teeth1`, `Teeth2`
- Notes: 2 styles, 13 colors each

### Spikes

- Subfolders: `Spikes1/`, `Spikes2/`, `Spikes3/`, `Spikes4/`
- Styles: `Spikes1`, `Spikes2`, `Spikes3`, `Spikes3Alt`, `Spikes4`
- Notes:
- `Spikes3` contributes 26 selectable files
- the 26 files are treated as independent selections, not paired logic

### Body

- Subfolders: `Body1/`, `Body2/`, `Body3/`, `Body4/`
- Styles: `Body1`, `Body2`, `Body3`, `Body4`
- Notes: 4 styles, 13 colors each

### Special

- Subfolders: none
- Styles: none
- Notes: empty placeholder for future use and currently skipped by selection logic

### BodyBase

- Activation: enabled automatically when `zkPhilLayers/BodyBase/` exists
- Expected subfolders: `BodyBase1/`, `BodyBase2/`, `BodyBase3/`, `BodyBase4/`
- Expected file pattern: `BodyBase{style}{Color}.svg`
- Notes:
- occupies the same stack slot as the old `Special` placeholder
- auto-matches the selected `Body` style and color
- renders underneath `Body`

### BgOverlay

- Subfolders: `Overlay33/`, `Overlay42/`, `Overlay69/`
- Styles: `Overlay33`, `Overlay42`, `Overlay69`
- Notes: 3 styles, 13 colors each, with 1 to 3 overlays per Phil

### BgDust

- Subfolders: flat folder
- Styles: `Dust`
- Notes: 1 style, 13 colors, no nested style folders

### BgSpiral

- Subfolders: `Spiral1/`, `Spiral2/`, `Spiral3/`
- Styles: `Spiral1`, `Spiral2`, `Spiral3`
- Notes: 3 styles, 13 colors each

### BgStars

- Subfolders: flat folder
- Styles: `Stars`
- Notes: 1 style, 13 colors, no nested style folders

### BgNebula

- Subfolders: `BgNebula1/` through `BgNebula9/`
- Styles: `BgNebula1` through `BgNebula9`
- Notes: 9 styles, 13 colors each

### BgColor

- Subfolders: flat folder
- Styles: `BgColor`
- Notes: 1 style, 13 colors, no nested style folders

## Chunking rules

SVG handling is size-based only:

- `<= 24,576` bytes: upload in a single transaction
- `> 24,576` bytes: upload in chunks, then finalize on-chain

No SVG files are compressed or rewritten during upload.
