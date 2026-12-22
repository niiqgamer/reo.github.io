# Painted heroes (concept, not in the game)

Soft painted anime look for the player characters, after three reference pictures from NIIQ: thin dark-brown ink, storybook shading, hair in fine locks that runs from almost white to a deeper tone, about 3.5 heads tall, limbs split at the joints. Five jobs, male and female, all drawn in code as SVG. The costumes and the shield emblem (winged crystal) are our own designs.

Open `index.html` for the preview.

| File | What it is |
|---|---|
| `paint.js` | `PNT`: SVG builder. Smooth closed forms, shade and light taken from the form itself (light from upper left), tapered brush lines, OKLab tones, light paper grain, two-bone inverse kinematics |
| `head.js` | `PHEAD`: face, eyes, ten hair styles built from locks (`HAIR`, `mane`) |
| `heroes.js` | `PHERO`: skeleton, poses, clothes, weapons. `draw(job, girl, opts)` returns an SVG string, `frame(job, girl, move, t)` one animation frame (`idle`, `run`, `strike`) |
| `ground.js` | `PGROUND(w, h, opts)`: painted paving and meadow used behind the heroes |
| `export.js` | `node export.js` rebuilds `svg/`, the hero and motion files in `img/`, and `lineup.jpg` (about a minute; needs Playwright and Python with Pillow) |
| `svg/` | Ten standalone heroes, `<job>-<m|f>.svg` |
| `img/` | Baked heroes, motion strips (one row, 460 x 502 per frame), ground, and `town-now.jpg` / `town-new.jpg` |

`draw` options: `hair`, `eye`, `skin` (hex colours), `hairStyle`, `pose` (a name from `POSE` or a pose object), `mood`, `mouth`, `noHat`, `noFx`, `noShadow`, `view`, `attr`. Ground is y = 0, the hero faces right.

`town-now.jpg` and `town-new.jpg` are screenshots of the real game. For the second one a test page swapped `MODRIG.draw` for the baked heroes at scale 0.148; nothing in the game was changed.

## State
- Done: ten heroes in one job pose each; idle, run and sword strike checked for the male Beginner only.
- Not done: motion for the other jobs (the robes of Spellcaster and Supporter do not follow a running leg yet), cast / sit / hurt / die, the creator's hair styles, faces and hats, worn weapons, costumes.
- Not tested: phones, Safari, speed inside the game.

## Porting note
One SVG is about 320 to 390 KB with many blur filters, far too slow to draw live. Bake each look into bitmaps once (as `img/` does) and draw those, the way the pixel hero caches its frames.
