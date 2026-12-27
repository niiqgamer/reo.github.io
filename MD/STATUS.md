# Status Icons & Status Row

> Part of the REO docs. Build status: effect icons = real buffs; status row = FPS and clock live on device, ping/online simulated until a server exists.

## 1. Effect icons (under the character card)

- A row of round icons with countdown timers sits directly under the player ID card (top-left).
- Hover (desktop) or tap (phone) shows the name and description.
- Debuffs get a red border.
- **VIP (v28t):** while VIP is on, a gold crown labelled `VIP` always stands first. No countdown; a click shows what VIP gives.
- **v5:** icons are real buffs only: Momentum (stacks), War Cry, Evasive Leap, empowered shot, Blessing, Grace shield (amount), Sanctuary. The earlier mockup icons were removed.
- Future: buffs/debuffs come from the skill and item system; the row shows max 8 icons, then wraps.

## 2. Status row (in the minimap panel) — v28t

One row of small icons with a number, the bottom row of the minimap panel (portrait: 2 × 2). No labels: the unit is in the tooltip. Until v28t these were four islands beside the minimap.

```
🎮 60     📡 25     🌏 1,286     ⏱ 12:25 PM
```

| Icon | Source |
|---|---|
| FPS | measured every 0.5 s from the game loop with the real frame time (v26e; before, it could not show less than 20); green ≥ 50, amber ≥ 30, red below |
| ms (ping) | `REO_SERVER` round trip; simulated until a server exists; green < 40, amber < 120, red above, `—` if unknown |
| ONLINE | server count; simulated now |
| Clock | device clock, locale format (Thai: 24-hour) |

The row is always visible, also while the minimap is collapsed. Layout details are in `UI-UX.md` §37. Hovering ping or online says when the value is simulated.

## 3. Rules

- Stats update in the HUD about 8 times per second; the row is only re-rendered when a value changes.
- Colors use the same thresholds on phone and desktop.
- Never show private data (no account names in the strip).

## Open questions

1. Should the row be hideable in settings?
2. Ping source in production: WebSocket heartbeat or HTTP HEAD on the game server?
