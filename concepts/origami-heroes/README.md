# Origami heroes: concept sample

A concept sheet (not in the game yet) with the five player jobs, male and female, redrawn as folded origami paper in
pure SVG. Same 3/4 right-facing view and about the same head-to-body ratio as the 2.5D SD rig (`modular-rig.js`), so
the art can be mirrored for left / right facing the same way.

- `index.html`: the preview page (open it directly, no server needed). Line-up, each job large with a close-up, the
  heroes at in-game size on the Origami town sample, the current heroes beside the new ones, and a colour try-out.
- `lineup.jpg`: all ten heroes in one picture. `svg/<job>-<m|f>.svg`: ten standalone files.
- `ori.js`: the folded-paper builder. A sheet is a small relief mesh (vertices with a height, faces). Every facet is
  lit from its own normal (light from the upper left), shared edges become crease lines (mountain light, valley dark),
  and each sheet casts a shadow only on the figure below it. Also washi patterns, pleats, strips, gems, rings, and the
  paper-tooth filter.
- `heroes.js`: `HEROES[job](girl, opts)`; `opts` = `hair`, `eye`, `skin`, `cloth` colours, `grain: false` (no paper-tooth
  filter), `noFx: true` (no floating star / byte arrow). Feet on y = 520, body centre x = 200, viewBox `10 -70 350 620`.
- `scene.js`: the paper backdrops of the page. `export.js`: `node export.js` rebuilds `svg/` and `lineup.jpg`.
- `town.jpg` is a crop of `../origami/gadolinium-origami-sample.png`; `current.webp` is the v25f SD rig.

| Job | Folded parts | Paper |
|---|---|---|
| Beginner | paper-boat hat, wrapped jacket, eight-point star buckler | blue asanoha, cream back |
| Fighter | kabuto helm with gold horns, three-lame pauldrons, pleated cape | red uroko, silver, gold edge |
| Ranger | pointed cap with feather, leaf skirt, strip longbow, cyan byte arrow | green yagasuri |
| Spellcaster | twice-bent cone hat, open pleated robe, crystal staff, floating star | violet with gold stars, pale violet back |
| Supporter | pleated ring halo with rays, crown, shoulder cape, star mace, hexagon aegis | white with gold edge, gold seigaiha |

## Porting notes
- One hero is about 105-175 KB of SVG and roughly a thousand paths, so the game should bake parts or frames to canvas once and
  cache them, as the pixel hero does. Leave the paper-tooth filter off at town size (it cannot be seen there and
  shifts the colours at small sizes).
- Only the idle pose exists. Walk, attack, cast, sit, hurt and die poses, the equipment / costume parts, the ten hairstyles
  and ten faces of the character creator still have to be drawn in this style.
