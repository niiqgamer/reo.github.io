# Monster art and animation (v28k)

All 32 monsters use the paintings in `modular/monsters/` (NIIQ): every kind has its own painting (since v28k; the 12 kinds of v28a were recolours before, §6). Each painting is cut into parts, and the game moves the parts live. Stats, skills, spawns and AI are not affected.

## 1. Files
| File | What it is |
|---|---|
| `modular/monsters/*.png` | Source paintings (full body, transparent, **looking right**) |
| `modular/slice-monsters.js` | Cuts the parts. `node modular/slice-monsters.js [id ...]` (Node 22+ and Google Chrome) |
| `modular/monsters/parts/<id>.webp` | The part sheet the game loads (about 1000 KB for all 32; a map loads only its own kinds) |
| `images/monsters/<id>.png` | Trimmed picture for the wiki and the Idle settings, written by the same script |
| `MONRIG` in `index.html` | `MON_ART` (printed by the script), `FIT` (rig, shadow, lights per monster) and the rigs |

The old code drawings (`MDRAW`, `MPAL`) stay only as a stand-in until a sheet is loaded.

## 2. Rigs
| Rig | Monsters | What moves |
|---|---|---|
| `jelly` | Lumite, Nebulite, Glacilite | the bell pulses, 5 tentacles wave, blinks |
| `crawler` | Crawlix, Shardback, Rimeback, Faultcrawler, Magmaback | 3 legs step, the head nods and tosses its tusk, the crystals glow |
| `eyeball` | Oculoth, Cryoculus, Magnoculus, Gadolith | the iris looks around (at the player in a fight), stone eyelids, floating stones / shards, swinging spikes |
| `wraith` | Tidewraith | the cloak flows, 2 orbs circle the body |
| `flame` | Cinderling | the flame flickers, embers |
| `golem` | Strata Golem, Ashen Sentinel, Magma Gatekeeper | legs, arms, head; the Sentinel's halo floats, the Gatekeeper lifts its gate |
| `hound` | Scoria Hound | 4 legs, burning tail, head |
| `archer` | Cinderbow Revenant | legs, cape, bow recoil; the arrow leaves the bow and a new one is nocked |
| `magus` | Pyroclast Magus | robe, hood, staff with a glowing orb |
| `shroom` | Mirelite | hops, the cap wobbles after the body, spores |
| `snail` | Bogback | stretches along, the shell rocks, each eye sways on its stalk |
| `moth` | Phosphoculus | 4 wings flap; they open wide in a cast |
| `wolf` | Gale Hound | 4 legs, tail, a blowing mane behind the head |
| `bull` | Lodeback | 4 legs, butts with the magnet; 4 iron bits hang round its poles |
| `djinn` | Stormwraith | whirlwind tail, loose fists that punch, sparks between the horns in a cast |
| `angler` | Deepling | tail and fins swim, lunges to bite, the lure swings and lights up in a cast |
| `diver` | Drowned Archer | heavy legs, bubbles; the harpoon leaves the bow and a new one is laid in |
| `crab` | Trench Sentinel | 6 legs step, both claws strike, eyes on stalks |
| `scorp` | Isocrawler | legs, claws; the tail stabs forward, the sting glows |
| `sandmage` | Half-Life Magus | cape, floating gloves; the orb is thrown in a strike and grows in a cast |
| `ape` | Promethium Colossus | knuckle walk, the arms lift and slam |

## 3. States
- **Idle / walk:** always moving. The walk follows `mo.phase`, so the steps match the walking speed, and it blends in and out.
- **Wind-up and strike:** the last 0.26 s of `mo.atkCd` is the wind-up. `updateMon` sets `mo.atkA` when a basic attack or a skill lands; the strike lasts 0.42 s.
- **Skill cast:** the pose follows `mo.tele` (the red circle), and the lights get brighter.
- **Break / stun:** eyes closed, head down, floating monsters sink. **Freeze / Petrifaction** hold the pose (`UI-UX.md` §29).
- **Hit:** a short jolt back. **Death:** it tips over while it fades.

## 4. Size
Shown height = `MON[id].h` × `size` (Elite ×1.3), hovering included. v27h changed `h` to fit the paintings: Crawlix family 32 → 42, Oculoth family 66 → 62, Faultcrawler 38 → 40, Magmaback 38 → 46, Scoria Hound 44 → 58, Gadolith 100 → 104. v28k, for the new paintings: Mirelite 50 → 58, Bogback 42 → 54, Lodeback 46 → 58, Stormwraith 66 → 74, Trench Sentinel 84 → 72, Isocrawler 40 → 58, Half-Life Magus 80 → 86. `h` also places the name, the damage numbers and the click area; it is not used for combat.

## 5. Adding or changing a monster
1. Put the painting (looking right) in `modular/monsters/`.
2. Describe its parts in `MONS` in the script (outlines in source pixels, cut front to back; the options are listed at the top of the script) and run it.
3. Paste the printed table into `MON_ART` and add a `FIT` line. A new body type needs a new rig.

## 6. The 12 kinds of v28a
They were recolours until v28k. Ids, names, stats, skills and drops did not change when they got their own creatures. The simple vector designs that NIIQ painted from are in `concepts/monsters/<id>.svg` (overview: `preview.png`).

| Map | Kinds |
|---|---|
| Phosphor Mire | Mirelite (toadstool), Bogback (snail), Phosphoculus (moth) |
| Magnetic Highlands | Gale Hound (wind wolf), Lodeback (magnet bull), Stormwraith (storm spirit) |
| Abyssal Trench | Deepling (anglerfish), Drowned Archer (diver with a harpoon bow), Trench Sentinel (crab) |
| Promethium Hollow | Isocrawler (scorpion), Half-Life Magus (hourglass sorcerer), Promethium Colossus (crystal ape) |

`__reo.monPortrait(id, w, h, scale, state)` draws one pose. On `file://` it needs Chrome's `--allow-file-access-from-files`.

Performance: each sheet is kept shrunk to about its size on screen, and soft parts use one band per 7 px, so the frame rate stays the same as with the old drawings.
