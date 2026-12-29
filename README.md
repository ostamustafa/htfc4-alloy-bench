# Hardrock 4 alloy bench

An alloy calculator and field guide for players of the Minecraft modpack **HardRock TerraFirmaCraft 4**.

### [Open the alloy bench](https://ostamustafa.github.io/htfc4-alloy-bench/)

It runs in your browser, on a computer or a phone. There is nothing to install.

![The bench showing the pieces for 14 ingots of bismuth bronze, with the crucible filled and ready to melt](screenshot.jpg)

## Why use it

TerraFirmaCraft alloys only work when every metal is within its range. Miss it and you melt your ore into unknown metal. This pack also changes many of the usual numbers: a small ore melts to only 5 mB, and poor, normal and rich ore don't melt at all until you wash them. The bench does the maths with the pack's own values, so you know the mix works before you light the kiln.

## How to use it

1. **Say what you want,** such as 40 ingots of andesite alloy. There are 17 alloys, from bronze to nethersteel.
2. **See what to collect.** Each metal shows how many pieces you need, mixing sizes where that helps, such as 3 briquets and 2 pellets. Click a size to use it or leave it out, and the numbers change. It also shows how many small vessel or crucible loads it takes.
3. **Enter what you have.** Type your counts under each size, or press "I have these" if you have what it suggests. Bigger ores are counted as the powder they give when washed.
4. **Add what is already in your crucible,** if there is anything. Pick "Crucible" and copy the mB from its screen in the game. It counts towards your goal, and the bench tells you if you need to pour some out first.
5. **Press "Fill it for me"** to get a mix that works from your own pieces, then "Melt it". For a big goal, repeat until it is done. You can also click pieces in yourself and watch the ranges.
6. **Check what is left.** Metal too small for a full ingot stays in the vessel or crucible, and the bench tells you what to do with it.

If you don't have enough, it tells you what is missing. Your counts are saved in your own browser.

## What's in the field guide

| Chapter | What it covers |
|---|---|
| First bronze | From small ores on the ground to your first ingot |
| Gravel | Panning and sluicing plain gravel, and what each ore deposit gives |
| Where to dig | The heights and rock types for each ore |
| Heat | The game's heat levels, when each metal melts, and how hot every fuel gets with and without bellows |
| Pellets and briquets | How to wash ore so it melts, with recipe grids |
| Other pieces | How to get nuggets, rods, andesite, quartz dust and more |
| Road to steel | From the bloomery to red and blue steel |
| Easy mistakes | What commonly goes wrong |

## Is it accurate?

The recipes, veins and temperatures were read from the files of an installed copy of the pack with TerraFirmaCraft 3.2.22. They were not all tested in the game, and other pack versions may differ.

Found something wrong? [Open an issue](https://github.com/ostamustafa/htfc4-alloy-bench/issues) with your pack version, what the page says and what the game does.

## For contributors

The page is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to run it.

- `index.html` holds the page, the guide, the pack's numbers and the calculator.
- `icons.css` holds the item icons.
- `alloy.test.mjs` checks the calculator. Run it with Node.js after changing any numbers:

```bash
node alloy.test.mjs
```

## Credits

This is a fan-made project. It is not official and not connected to the authors of the modpack or its mods.

The item icons in `icons.css`, also visible in the screenshot, come from the mods below. They were converted to data URIs, some are recoloured, and block textures such as gravel, ore deposits, peat and the blast furnace are drawn as 3D blocks. The coal coke, stick, paper and external heater icons were drawn for this page and are not the game's own.

| Icons | Source | Licence |
|---|---|---|
| Pellets, briquets, rocky chunks, chunks and dirty dust | TFC Ore Washing 1.0.6, by sirRobson | [AFL-3.0](licenses/AFL-3.0.txt) |
| Bark | TFC Debark 1.0.4, by sirRobson | [AFL-3.0](licenses/AFL-3.0.txt) |
| Sawdust | TFC LumberJack 1.0.2, by sirRobson | [AFL-3.0](licenses/AFL-3.0.txt) |
| Crimson and warped logs | [Beneath](https://github.com/eerussianguy/beneath) 1.0.6, by EERussianguy | [MIT](licenses/MIT-Beneath.txt) |
| Tiny coal and tiny charcoal | Tiny Coal 1.1.5, by AzureDoom | [MIT](licenses/MIT-TinyCoal.txt) |
| Bitumen and bagasse | [TFC Artisanal](https://github.com/MrHiTech123/Artisanal) 1.7.5, by MrHiTech | [GPL-3.0](licenses/GPL-3.0.txt) |
| Anthracite | Immersive Geology 0.8.3, by Muddykat-Tech and UnSchtalch | [LGPL-3.0](licenses/LGPL-3.0.txt) |
| All other icons | [TerraFirmaCraft](https://github.com/TerraFirmaCraft/TerraFirmaCraft) 3.2.22, by AlcatrazEscapee, Disastermoo, Dries007, Bunsan, Claycorp, DavidTriphon, EERussianguy, Gaelmare and many others, based on the original work by Bioxx, Dunk and Kitty | [EUPL-1.2](licenses/EUPL-1.2.txt) |
