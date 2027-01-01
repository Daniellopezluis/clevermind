# Clevermind — Design System (`DESIGN.md`)

## 1. Aesthetic Direction: Modern Heirloom Tabletop
Clevermind is a digital translation of a handcrafted wooden & ceramic tabletop deduction board. Every surface has material weight, directional light (top-left warm studio lamp), and tactile depth.

### Anti-Slop Rules
- **NO** generic dark-mode SaaS cards, glowing neon borders, or purple/indigo gradients.
- **NO** flat unshaded CSS circles for pegs—every peg must read as a physical glazed ceramic piece seated inside a recessed wooden socket.
- **NO** cluttered dashboard chrome, fake marketing hero sections, or redundant badges. The board *is* the interface.
- **YES** warm studio lighting, subtle paper/wood grain textures, crisp tabular numerals (`JetBrains Mono`), editorial serif wordmark (`Fraunces`), and clean humanist UI labels (`Plus Jakarta Sans`).

---

## 2. Material & Color Tokens

| Role | Token / Value | Material Reference |
| :--- | :--- | :--- |
| **Desk Backdrop** | `#F2ECE1` → `#E8DFD0` | Warm woven linen desk mat with subtle radial vignette |
| **Walnut Board** | `#5B3E2B` → `#452E20` | Oiled walnut hardwood with fine horizontal grain & beveled highlight |
| **Board Inner Well** | `#3B2619` | Recessed channel framing rows & active turn indicator |
| **Empty Socket** | `#2A1A10` (inner shadow) | Machined circular bore hole with bottom rim catch-light |
| **Code Shield** | `#6B4A34` + `#C59B5F` brass clasp | Sliding walnut cover with brushed brass emblem & pull tab |
| **Brass Accent** | `#C59B5F` / `#DFBD84` | Engraved title plaque, active row marker, exact-match key pegs |
| **Ivory Key Peg** | `#EFE7D6` | Misplaced-color feedback peg |
| **Ink (Primary)** | `#2C2119` | Warm espresso ink on linen surfaces |
| **Ink (Muted)** | `#6E5B4B` | Secondary labels, row numbers, hints |

### Ceramic Peg Glaze Palette (8 Colors)
Ordered for maximum contrast from the initial 4-color mode upward:
1. **Terracotta** (`#C94A38`) — Circle
2. **Cobalt** (`#2D5DA1`) — Triangle
3. **Ochre** (`#D99B26`) — Square
4. **Jade** (`#3B7D63`) — Diamond
5. **Plum** (`#7D4273`) — Star
6. **Ivory** (`#EDE5D5`) — Ring
7. **Persimmon** (`#E0724A`) — Cross
8. **Obsidian** (`#33302D`) — Hexagon

---

## 3. Typography
- **Wordmark & Headings:** `Fraunces` (optical size, semibold) — timeless parlor-game character.
- **UI Controls & Rules:** `Plus Jakarta Sans` (medium/semibold) — crisp legibility at small sizes.
- **Counters, Shortcuts & Row Numbers:** `JetBrains Mono` (`tabular-nums`) — aligned precision.

---

## 4. Layout & Spatial Rhythm
- **Single-viewport focus:** The entire game (header bar + walnut board + recessed ceramic peg tray) fits comfortably without awkward scrolling on desktop and scales gracefully on mobile.
- **Board Proportions:**
  - Top: **Physical Code Shield** (5 hidden sockets that reveal on win/loss).
  - Middle: **10–12 Guess Rows** stacked bottom-to-top or top-to-bottom (top-to-bottom matches natural reading flow, with the active row highlighted by a subtle brass indicator & recessed glow).
  - Right column of each row: **5-peg Feedback Cluster** arranged in a neat `3 + 2` (or `5`-dot staggered) machined brass-rimmed well so exact/misplaced counts read at a glance.
  - Bottom: **Recessed Ceramic Peg Tray** with keyboard number hints (`1–8`), quick Undo/Clear, and a tactile brass **Check** button.

---

## 5. Motion & Audio Choreography
- **Peg Placement:** Spring (`stiffness: 520, damping: 28, mass: 0.7`) dropping slightly from `scale: 1.18, y: -6` into the socket + soft wooden click.
- **Feedback Reveal:** Staggered pop-in (`55ms` per key peg) exact matches first (brass), then misplaced (ivory).
- **Code Shield Reveal:** Smooth horizontal/upward slide (`stiffness: 220, damping: 24`) exposing the 5 glazed pegs underneath.
- **Reduced Motion:** Respect `prefers-reduced-motion` gracefully.
