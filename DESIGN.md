# Design

**World:** a subway map at night. The roadmap is a transit diagram: one neutral trunk line through numbered stages, domains as stations, concepts as stops on a coloured branch line. Pinned by the user's reference screenshots (dark node map with a side reading panel, a lesson view, and a question card).

## Tokens (src/styles/tokens.css)
- Ground `#0e1217`, map pane `#12171e`, surfaces `#181e27` / `#1f2631`, lines `#262e39` / `#364050`.
- Text `#e7eaef`, secondary `#b0b8c4`, tertiary `#8a94a3` (≥4.5:1 on every surface).
- Line colours = content tiers (PLAN.md §4.2): A core `#3fcf9a`, B design `#f0b44c`, C stack `#6ea8fe`, D supporting `#c39bf5`. A concept page takes its tier colour (`[data-tier]` sets `--tier`) for tabs, checkboxes and difficulty bars.
- Ratings: missed `#f2766b`, partial `#f0b44c`, solid `#3fcf9a`. Primary action = tier A green with dark ink `#052417`.
- Type: system UI stack (Segoe UI Variable / system-ui); code in Cascadia Code / JetBrains Mono / ui-monospace. Lesson body 16.5px/1.72 at 70ch; page titles clamp(1.75rem → 2.375rem), weight 700, −0.02em.
- Radius 10px (controls), 12px (larger blocks). Motion: one reveal rise (0.45s, expo ease-out); everything else is 0.15s colour transitions. Reduced motion turns both off.

## State language
- Station or stop dot: hollow ring = not started, half-filled = in progress, filled with a check = done, dashed grey = not written yet ("soon").
- Choice answers: picked = tier ring; correct = green border and tint; wrong = red border and tint; other options dim.
- No cards as page structure, no eyebrows, no side-stripe accents, no gradients. Icons are one hand-drawn 24px stroke set (components/Icon.tsx).
