# Hardrock 4 alloy bench

An alloy calculator and field guide for players of the Minecraft modpack **HardRock TerraFirmaCraft 4**.

### [Open the alloy bench](https://ostamustafa.github.io/htfc4-alloy-bench/)

It runs in your browser, on a computer or a phone. There is nothing to install.

![The bench showing the materials for 40 ingots of andesite alloy, with the first load ready to melt](screenshot.jpg)

## Why use it

TerraFirmaCraft alloys only work when every metal is within its range. Miss it and you melt your ore into unknown metal. This pack also changes many of the usual numbers: a small ore melts to only 5 mB, and poor, normal and rich ore don't melt at all until you wash them. The bench does the maths with the pack's own values, so you know the mix works before you light the kiln.

## How to use it

1. **Say what you want,** such as 40 ingots of andesite alloy. There are 17 alloys, from bronze to nethersteel.
2. **See what to collect.** Each metal shows how many pieces you need. Pick another kind, such as gravel instead of loose rocks, and the number changes. It also shows how many small vessel or crucible loads it takes.
3. **Tick off what you have.** Press "I have these", or enter your own counts of ores, powder, pellets, briquets, nuggets or ingots. Bigger ores are counted as the powder they give when washed.
4. **Press "Fill it for me"** to get a mix that works, then "Melt it". For a big goal, repeat until it is done. You can also click pieces in yourself and watch the ranges.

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

The item icons in `icons.css`, also visible in the screenshot, come from two mods. They were converted to data URIs, some are recoloured, and the gravel, cobble, raw stone and ore deposit textures are drawn as 3D blocks.

| Icons | Source | Licence |
|---|---|---|
| Pellets, briquets, rocky chunks, chunks and dirty dust | TFC Ore Washing 1.0.6, by sirRobson | [AFL-3.0](licenses/AFL-3.0.txt) |
| All other icons | [TerraFirmaCraft](https://github.com/TerraFirmaCraft/TerraFirmaCraft) 3.2.22, by AlcatrazEscapee, Disastermoo, Dries007, Bunsan, Claycorp, DavidTriphon, EERussianguy, Gaelmare and many others, based on the original work by Bioxx, Dunk and Kitty | [EUPL-1.2](licenses/EUPL-1.2.txt) |
