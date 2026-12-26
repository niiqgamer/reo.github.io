# Audio (8-bit chip music and sound effects)

> Part of the REO docs. Code: `AUDIO (v18)` section in `index.html` (`AUD`). Status: working; first pass, all sounds are generated live, except the AI-Droid's drill, a recorded loop (v27f).

## 1. How it works
- Everything is synthesized with the browser's WebAudio: square and pulse waves (25%, 12.5%), triangle bass, noise for drums. No files to download (the one recorded loop is inside `index.html`).
- Browsers do not allow sound before the player touches the page, so the music starts on the **first tap or key press**.
- Settings > Sound has two switches: **Sound effects** and **Music**. Both are saved.
- Music pauses while the tab is hidden and does not stack up when you come back.

## 2. Music per map
Each track is built from a scale, a chord progression (4 bars) and a seed, so it loops without repeating exactly.
| Track | Where | Tempo | Mood (scale) |
|---|---|---|---|
| town | Gadolinium | 112 | bright but strange (Lydian), light drums |
| field1 | Field 01 | 92 | calm, curious (Dorian), soft drums |
| field2 | Field 02 | 80 | dusk (Phrygian), long bass |
| field3 | Field 03 | 72 | icy, sparkling (whole tone), no drums |
| geo | Path to the Geosyncline | 76 | ancient, heavy (harmonic minor), soft drums, long bass |
| ruins | Road to the Ruins | 104 | scorched, driving (double harmonic), driving drums, pulsing bass |
| ashfall | Ashfall Ruins | 118 | ashen, ominous (Phrygian dominant), driving drums, pulsing bass |
| mire | Phosphor Mire | 84 | murky, glowing (diminished), soft drums |
| highland | Magnetic Highlands | 100 | open, windy (Mixolydian), light drums |
| abyss | Abyssal Trench | 66 | deep, slow (hirajoshi), soft drums, long bass |
| hollow | Promethium Hollow | 126 | radiant, uneasy (Locrian), driving drums, pulsing bass |
| boss | any map while its boss is fighting (Gadolith, Magma Gatekeeper) | 152 | tense (harmonic minor), driving drums, pulsing bass |
Changing map fades the new track in. The boss track plays while the boss is aggressive and the normal track returns when the fight ends.

## 3. Sound effects
UI: click, window open, window close, error. Combat: dodge, Perfect Dodge (`perfect`) and Break (`brk`) (v27a), hit, critical, miss, hurt, Beginner second Hit (`hit2`, v24j: a brighter tick), Beginner Slash (`slash`, v24i: a short whoosh and a low thump, played as the dash starts), skill, kill, boss slam warning, boss slam, boss defeated, death, shard absorb (normal / Elite & boss: a soft whoosh then a rising triangle sparkle, played 0.78 s after the kill so it lands as the death-crumble shards reach the player; `AUD.sfx(name, delay)` schedules a sound ahead on the audio clock). Progress: level up, quest accepted, quest done, announcement. Items: pickup, equipment drop, potion, equip, refining (v28p: `refinehit` hammer on steel, twice per attempt; `refineok` for +1 to +9, `refineok2` for +10 to +19, `refinemax` for +20; `refinefail`, soft because it is heard often), combine shards (`fuseok`), coin (buy or sell). AI-Droid: tent (`tent`, v27d) and digging (a recorded loop, §3.1). Travel: warp (map change and teleport), Idle on, Idle off.
Fast repeats are limited (for example hits at most every 60 ms) so it never turns into noise.

### 3.1 Recorded loops (v27f)
- **Digging:** `sounds/REO_Roadbreaker_Drill_Loop.mp3` (NIIQ's recording, 1.3 s) loops without a gap while the AI-Droid drills a tile and is silent while it moves to the next one. Full volume within 4 tiles of the player, fading to silence at 14. Follows the Sound effects switch.
- **Volume:** `LOOPS.drill.gain` (0.35): a little above the music, below a hit.
- The sound is stored as text in the `SND` table of `index.html`, so it also plays when the page is opened from disk. After replacing the mp3 run `node sounds/embed.js`; if its length changed, update `LOOPS.drill.len`.
- `AUD.loop(name, volume)` is called every frame; when the calls stop (job ends, map change, hidden tab) the loop fades out by itself.

## 4. Open questions
1. Real music: replace the generated tracks with composed ones when available (same hook: `AUD.setMap`).
2. Volume sliders for music and effects (today: on or off).
3. Per-skill and per-monster voices; footsteps; ambient sounds.
