# Design

**World:** a printed subway map in daylight. The roadmap is a transit diagram: one neutral trunk line through numbered stages, domains as stations, concepts as stops on a coloured branch line. Home repeats the idea: the learner's current domain drawn as one line with the next stop enlarged. In dark mode the same map is lit for the evening.

## Tokens (src/styles/tokens.css)
- Every colour is a `light-dark(light, dark)` pair and follows the operating system. There is no theme switch.
- Ground is a pale green-grey, with white surfaces for whatever you read or write on (lesson, question, summary, "continue" panel).
- All text colours are ≥4.5:1 on every surface; borders of things you fill in (`--control`) are ≥3:1.
- Line colours = content tiers (PLAN.md §4.2): A core green, B design orange, C stack blue, D supporting purple. A concept page takes its tier colour (`[data-tier]` sets `--tier`) for icons, checkboxes and difficulty bars.
- Ratings: missed red, partial ochre, solid green (`[data-rating]` sets `--r`). Primary action = tier A green.
- Type: Be Vietnam Pro (Google Fonts, `display=swap`; falls back to the system UI font), drawn for Vietnamese diacritics. Code in Cascadia Code / JetBrains Mono / ui-monospace. Body 16px, lesson 17px/1.75 at 68ch.
- Radius 12px (controls), 18px (panels). Motion: one reveal rise (0.45s, expo ease-out); everything else is 0.15s colour transitions and a 2px press. Reduced motion turns all of it off.
- Main controls are at least 44px tall; map stops 42px; question numbers 36px with 8px gaps.

## State language
- Station or stop dot: hollow ring = not started, half-filled = in progress, filled with a check = done, dashed grey = not written yet ("soon").
- Ratings always pair colour with an icon: cross, minus, check.
- Choice answers carry a letter; picked = tier tint; correct = green with a check; wrong = red with a cross; other options fade.
- "Skip to the model answer" stays a secondary button until the learner has written something.
- No eyebrows, no side-stripe accents, no decorative gradients. Icons are one hand-drawn 24px stroke set (components/Icon.tsx).
