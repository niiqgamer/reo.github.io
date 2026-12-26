# Economy & Currencies

> Part of the REO docs. Rules and glossary live in `REO-INSTRUCTIONS.md`.

---

## 1. Major currencies

Byte and Token were renamed in v24k (NIIQ): Scandium → **Byte**, Yttrium → **Token**. **There are only these two (NIIQ):** Byte is the in-game money, Token the premium money. The old third currency, Lanthanum, is gone; v28b removed its last traces from the Cash Shop, and lanthanum is now only an ore. The save keys stay `S.sc` (Byte) and `S.y` (Token).

| Currency | Symbol | Type | Tradable | Used for |
|---|---|---|---|---|
| **Byte** | `B` | Common in-game gold | Yes | General trading, NPC fees |
| **Token** | `T` | **Premium money**, also earnable in play | **No** (bound to account/character) | Cash Shop |

### Byte (B)
- Main currency from monster kills, quests and selling to NPCs.
- **Every monster drops Bytes (v24k, NIIQ):** a normal monster drops **Level × rand(1, 2)**, an **Elite Level × rand(3, 5)** (the Elite's Level, which is the kind's Level + 2). Bosses drop like an Elite (their own Level × rand(3, 5)). The multiplier is a random real number in the range and the result is rounded (`byteDrop`, `BYTE_R` in `index.html`). Examples: Lumite Lv 1 drops 1–2, an Elite Lumite (Lv 3) 9–15, Gadolith Lv 20 60–100, Magma Gatekeeper Lv 55 165–275. The party size bonus still multiplies it. `MON[k].sc` is now worked out from the Level (the normal range; bosses the Elite range) and feeds the Map Info, the hunt-quest rewards (kills × average × 1.6) and the Idle / offline estimate.
- Spent on NPC shops and fees (e.g. refine fees: 50% of the sell price per attempt, about 2.9 million Bytes for a Legendary Lv 50 piece from +0 to +20 (v28q, `ITEMS.md` §3); teleports, repairs, job change fees if any).
- Can be traded between players.

### Token (T)
- Earned through play (e.g. dailies, achievements, events).
- **Cannot be traded** — bound to the owner.
- Spent in the Cash Shop.

---

## 2. Display rules

- Wallet shows both, in order: **Byte · Token**.
- In-game unit words come from `t("cur_sc")` (Bytes / Byte / バイト) and `t("cur_y")` (Tokens / Token / トークン). English uses the plural in amounts ("150 Bytes"); Thai uses Byte / Token.
- Each has its own icon and color; never show a bare number without the icon or symbol.
- Numbers use locale formatting (`th-TH` / `en-US`).
- Currency names stay in English in both languages unless Thai names are approved.

| Currency | Suggested color |
|---|---|
| Bytes | Silver-gold `#D9C27A` |
| Tokens | Teal `#3FC6A8` |

---

## 3. Implementation rules

- All balance changes happen **server-side** with a transaction log (source, amount, before, after, timestamp).
- Bound currency (Tokens) must never move between accounts through any path: trade, mail, market, guild storage.
- Prototype rename: `S.gold` → `S.sc`; add `S.y` (`S.la` was removed in v28b). Labels “Gold / ทอง” → “Scandium” → “Byte” (v24k).

---

## 4. Party rewards (v20.3)

Applies to monster kills (`killMon`). Idle and offline rewards are not changed yet.

- **Size bonus** (EXP, Items and Bytes you receive): each extra member adds to the bonus. 2 people +5% · 3 +12% · 4 +21% · 5 +32% · 6 +47% (the step per member is +5, +7, +9, +11, +15, added together). The bonus applies even when nothing is shared. Table: `PT_BONUS` in `index.html`.
- **Level gap**: a party needs `max level − min level ≤ 20`. The invite is refused if it would break this. If a level-up breaks it later, the bonus and sharing pause until it is back in range (the Party tab says so).
- **EXP sharing** (leader setting):
  - *Off*: you get `EXP × (1 + bonus)`.
  - *Split equally*: the party pool is `EXP × (1 + bonus)`, split evenly, so you get `EXP × (1 + bonus) ÷ members`. Example, 2 people, 20 EXP: Off → 21 · Split → 10.5 each.
- **Item & Byte sharing** (leader setting; Bytes follow this setting):
  - *Off*: you keep your own drops. In the simulation the simulated members deal no damage, so you always have the top damage and get the loot.
  - *On*: drops rotate through `[you, members…]`, one item or Byte pile at a time. Turns that belong to a member go to that member (shown in the Party chat).
- **Item quantity bonus**: a stack `q` becomes `q × (1 + bonus)`, rounded stochastically so the average is exact. Gear gets one extra piece with chance = bonus.

---

## Open questions

1. How are Tokens bought with real money, and what do they cost?
2. Is Tokens bound per account or per character?
3. Trading channels: direct trade, player shops/vending, auction house/market — which exist and which currencies does each accept?
4. Fees/taxes on player trades (Byte sink).
5. Exchange between currencies (e.g. La → Y, or none)?
6. What does each shop sell (NPC, Token shop, premium shop)?
7. Thai display names for the three currencies.

## 5. Byte sink: No Arrow (v21f)
A Ranger who learned **No Arrow** pays Bytes for every arrow shot: 20 / 16 / 12 / 8 / 4 Bytes by skill level (v22d; was 20 / 18 / 15 / 13 / 10) (`SKILL-SPEC.md` §3j). With too few Bytes the bow does not shoot. Offline idle subtracts the arrows too (the net can be negative; the wallet stops at 0). Simulated net per hour at Lv 5 (v22d, 4 Bytes an arrow): Field 01 +1.5k, Field 02 +4.2k, Field 03 +18.6k, Geosyncline +14.9k, Ruins +11.8k; at Lv 1 every map is negative (table in `SKILL-SPEC.md` §3n). ⚠ Open: this is the first big Byte sink tied to fighting, and it hits one archetype only.

## 6. Item source: AI-Droid digging (v27d)
**AI-Agents (v28r, VIP):** up to 3 agents dig at the same speed as the AI-Droid, so ore income can be up to 4 × the numbers below. Token sink: agent licenses, 300 and 600 Tokens (provisional, `AG_LIC`).

About 800 tiles per hour with the game open, chances per map in `AI-DROID.md`. Gadolinium Ore is a quest item that cannot be sold. Expected value of the ore that can be sold, at list price, per hour, shards counted as a tenth of an ore (v28b, provisional): Field 01 1,400, Field 02 1,800, Field 03 2,400, Phosphor Mire 3,100, Magnetic Highlands 3,700, Geosyncline 4,100, Ruins 5,400, Abyssal Trench 6,000, Ashfall 5,800, Promethium Hollow 10,900 Bytes (the last two went down in v28o, when Promethium became the rarest).
