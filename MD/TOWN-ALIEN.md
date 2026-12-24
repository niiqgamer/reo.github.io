# Gadolinium: space settlement on an alien world (v18 / v25b)

## 1. Look
- **Ground** alien violet-to-magenta terrain with teal blades and glowing flowers surrounding a **space settlement colony**: modular composite-alloy walkways with glowing cyan trim, a titanium-silver central hub plaza with radial cyan/violet energy conduits, and alloy-rimmed aqua reservoir basins. Cliff edge dark purple with a teal rim.
- **Sky** (behind the town): stars, a ringed planet, a teal moon and nebula glows that move slowly with the camera (skipped when the opaque ground diamond covers the viewport).
- **Space Settlement Buildings (v25b):** ceramic-white and brushed-titanium aerospace modules with pressurized airlocks, metal entry steps, glowing cyan/amber viewports, and gold Kapton thermal foil panels:
  - **Command Center (`guild`):** multi-tier modular HQ with twin roof solar arrays, observation bridge, radar dish, and blinking comms mast.
  - **Research & Supply Station (`tool`, `h3`, `h8`):** chamfered lab pod with exterior telemetry display and roof-mounted parabolic satellite dish.
  - **Living Quarters Biodome (`inn`):** large ribbed habitat dome with glowing skylight crown and attached Kapton thermal utility pod.
  - **Fabrication Foundry (`smith`):** industrial armored refinery with Kapton shields and twin heat-exchanger cooling towers venting ion vapor.
  - **Colony Modules (`h0`–`h9`):** 5 rotating styles — Ribbed Habitat Dome (`dome`), Geodesic Glass Biodome enclosing a green terraformed colony (`biodome`), Arched Hydroponic Space Greenhouse (`greenhouse`), Research Station (`research`), and Elevated Modular Hab Pod on hydraulic struts (`hab`).
- **Space Settlement Props (v25b):**
  - **Spaceport Landing Pads (`lander`):** two 3×3 octagonal hazard-striped landing pads (`01`, `02`) with corner beacon bollards and conical spacecraft landers.
  - **Supply Kiosks (`stall`):** metallic trade consoles with glowing canisters and translucent solar/holographic canopies.
  - **Solar Beacon Pylons (`lamp`):** titanium light pylons with mini solar fins and glowing cyan LED strips.
  - **Cryo/O2 Cylinders (`barrel`) & Aerospace Cargo Containers (`crate`).**
  - **Solar Panel Arrays (`solar`), 6-Wheeled Planetary Rovers (`rover`), and Comms/Radar Towers (`dish`)** around the inner colony ring and buildings.
  - **Outer alien flora:** teal/purple/pink alien trees, glowing mushrooms, Rune Monoliths, Eye Stalks, Spore Pods, Tentacle Blooms, and Floating Crystal Rocks remain in the outer wild ring (>26–30 tiles from center) surrounding the settlement.
- **Performance (v25b):** static building geometry, space-settlement props, and the Gadolinium Crystal monument (pit, crystal, front curb: `cry_back`, `cry_gem`, `cry_front`) are baked once into display-scaled offscreen sprite caches (`drawCached`), radial glows reuse a cached RGB sprite table (`glow`), static prop glows are pre-baked to minimize GPU composite-mode switches, NPC plates avoid `shadowBlur`, sky/vignette redraws are culled/cached, wanderer 2.5D looks are cached, and the minimap updates at 15 fps.
- **Air:** glowing spores drift up across the screen while you are in town.

## 2. NPC spots (nothing may cover an NPC)
- On start the game finds, for each NPC, the nearest open road or plaza tile where **no prop drawn later overlaps the NPC's sprite or name plate** (checked with each prop's screen box). NPCs stay at least 5.0 tiles from each other, at least 3.5 tiles from `TOWN_SPAWN`, outside the crystal circle and away from the portal.
- Each placed NPC reserves an empty clearance zone in `town.blk` (`NPC_OCC_OFFS`: the 3×3 tile ring around the NPC plus the two front isometric occlusion tiles `(ix+2, iy+1)` and `(ix+1, iy+2)`), so the player cannot walk onto or visually block any NPC. Clicking an NPC (`talkTo` → `npcTalkSpot`) routes the player to a clean side spot beside the NPC.
- Wandering townspeople never spawn or pick targets within 4.2 tiles of an NPC and stop if they approach within 3.4 tiles.
- **Name plate:** a bigger gold-edged plate above the head with the NPC name and a role tag (GUIDE, SHOP, QUESTS, ARCHETYPE, POCKET DIMENSION). The quest "!" sits cleanly above it.

- **Gates (v19 / v25b):** the east, west and south road ends are portals. Nothing is planted within 4 tiles of any gate, and NPC or decor search keeps 5 tiles away. The west and south gates have a **holographic perimeter warning beacon**: twin titanium stanchions with pulsing red beacons, a cyan-framed dark holographic display, a pulsing red banner (WARNING / คำเตือน) and the text "Monster Lv.25+" or "Monster Lv.30+".

## 3. If you add props or NPCs
- **Every main town has a Narvis** (Pocket Dimension NPC, v20.4). A new main town must place one; the storage it opens is the same for the character in every town.
Give every new prop kind a depth key `k` and an entry in `staticBox` (screen box) — including `solar`, `rover`, `dish`, and `lander`. The NPC spot search then avoids it automatically.
