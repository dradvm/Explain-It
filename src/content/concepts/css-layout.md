---
summary: Every element is a box made of content, padding, border and margin. Use flexbox to lay out items in one direction and grid for rows and columns together, start with the small screen, and know how CSS decides which rule wins.
prerequisites: semantic-html
related: components-composition, react-performance
---

# Lesson

### The box model

From inside to outside: **content**, **padding**, **border**, **margin**. By default `width` sets only the content, so padding and border make the element bigger. Most projects change that:

```css
*, *::before, *::after { box-sizing: border-box; }
```

Now `width: 300px` means 300 pixels including padding and border. Margin is always outside.

### `display`

- **block** (`div`, `p`): takes the full width and starts a new line.
- **inline** (`span`, `a`): flows with the text and ignores `width` and `height`.
- **inline-block**: flows with the text but accepts a size.
- **none**: removed from the layout and from screen readers. `visibility: hidden` hides the element but keeps its space.

### Flexbox: one direction

```css
.toolbar {
  display: flex;
  justify-content: space-between;  /* along the main axis */
  align-items: center;             /* across it */
  gap: 1rem;
}
.toolbar .search { flex: 1; }      /* takes the remaining space */
```

The main axis is horizontal by default. `flex-direction: column` makes it vertical, and `justify-content` and `align-items` swap their visual directions.

### Grid: rows and columns

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
}
```

This fits as many columns of at least 16rem as possible and shares the rest equally, with no media query. As a rule of thumb: **flexbox for a line of items, grid for a page or a gallery**. You can put one inside the other.

### Responsive design

Write the small screen first, then add rules for larger ones:

```css
.layout { display: grid; gap: 1rem; }

@media (min-width: 48rem) {
  .layout { grid-template-columns: 16rem 1fr; }
}
```

- The page needs `<meta name="viewport" content="width=device-width, initial-scale=1">`, or phones show a tiny desktop page.
- Use `rem` for text and spacing, so the page follows the user's font size setting.
- Give images `max-width: 100%`.

### Position

- `relative`: moved from its normal place, and a reference point for absolute children.
- `absolute`: out of the flow, placed relative to the nearest positioned ancestor.
- `fixed`: attached to the screen.
- `sticky`: normal until it reaches an edge while scrolling, then it stays there.

### Which rule wins?

When two rules set the same property, a more **specific** selector wins: an id beats a class, and a class beats an element name. With equal specificity, the later rule wins. An inline `style` beats them all, and `!important` jumps the queue, which is why it is hard to undo.

# Common mistakes

- Fixing a layout with `!important` instead of finding which rule wins.
- Fixed pixel widths that cause horizontal scrolling on phones.
- Using `position: absolute` for a layout that flexbox or grid solves.
- Forgetting `min-width: 0` on a flex item whose long text refuses to shrink.
- Setting `z-index` on an element with no `position`. It works only on positioned elements and on flex or grid items.

# In practice

When a layout looks wrong, open the browser's DevTools, select the element and read the box model and the crossed-out rules. Tools such as Tailwind write the CSS in another place, but the same rules decide the result.

# Question: css-flex-grid
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
When do you use flexbox and when do you use grid?

## Answer
Flexbox lays out items in one direction, a row or a column, and the size of the content influences the result. I use it for toolbars, navigation, or a button next to an input. Grid controls rows and columns together, so I use it for page layouts and card galleries where things must line up in both directions. For a responsive gallery I use `repeat(auto-fill, minmax(16rem, 1fr))`, which changes the number of columns without media queries. They work together: a grid for the page, with flexbox inside each card.

## Key points
- Flexbox: one dimension
- Grid: two dimensions
- An example for each
- They can be combined

## Why it matters
A practical question that shows whether you build layouts or copy them.

# Question: css-box
intent: CodeAnalysis
format: SingleChoice
difficulty: 1

## Prompt
How wide is this element on the screen, from border to border, with the default `box-sizing`?

```css
.card { width: 200px; padding: 20px; border: 1px solid; margin: 10px; }
```

## Choices
- [ ] 200px :: That is the result with `box-sizing: border-box`.
- [x] 242px :: Right: 200 for the content, 40 for padding on two sides and 2 for the borders.
- [ ] 262px :: Margin is space around the box, not part of it.

## Answer
By default `width` covers only the content, so 200 + 20 + 20 + 1 + 1 = 242px. The margin adds space outside. With `border-box` the element would be exactly 200px wide.

## Key points
- The default is content-box
- Padding and border are added on both sides
- Margin is outside the box

## Why it matters
Explains many layouts that break by a few pixels.

# Question: css-override
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
You add `.title { color: red; }`, but the title stays blue. How do you find out why?

## Answer
I select the element in DevTools and look at the Styles panel. If my rule is not there, either the file did not load or is cached, or the selector does not match, for example because of a typo in the class name. If it is there but crossed out, another rule wins. The panel shows which one: perhaps a more specific selector such as `.page h2.title`, an equal rule that comes later, an inline style or an `!important`. I then fix the cause by making the selectors simpler or changing the order, rather than adding my own `!important`. If neither appears, the text may be inside a child element that sets its own colour.

## Key points
- Inspect the element in DevTools
- Not listed: file or selector problem
- Crossed out: specificity or order
- Avoid !important as the fix

## Why it matters
Shows a method instead of trying things at random.
