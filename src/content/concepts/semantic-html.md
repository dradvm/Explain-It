---
summary: Semantic HTML uses elements for what they mean, such as button, nav and label. You get keyboard support, screen reader support and better structure for free, which a styled div does not give you.
related: css-layout, controlled-components, react-testing
---

# Lesson

### Elements have meaning

```html
<!-- looks like a button, but is not one -->
<div class="btn" onclick="save()">Save</div>

<!-- is a button -->
<button type="button" onclick="save()">Save</button>
```

The real button can be reached with the Tab key, works with Enter and Space, can be disabled, and is announced as "Save, button" by a screen reader. To give the `div` all of that you would have to write it yourself.

### The page structure

| Element | Use it for |
|---|---|
| `header`, `footer` | The top and bottom of a page or section |
| `nav` | A main group of links |
| `main` | The main content, once per page |
| `article` | Content that makes sense on its own, such as a post |
| `section` | A part of the page with its own heading |
| `div`, `span` | Only grouping or styling, no meaning |

Use headings `h1` to `h6` in order, to show structure and not to choose a text size. Screen reader users often jump from heading to heading.

### Link or button?

- **Link** (`<a href>`): goes to another page or place.
- **Button**: does something here, such as save, open or delete.

Inside a form, a `button` submits by default. Add `type="button"` when it should not.

### Forms

```html
<label for="email">Email</label>
<input id="email" type="email" autocomplete="email" required
       aria-describedby="email-error" />
<p id="email-error">Enter an address like an@example.com.</p>
```

- The `label` gives the field its name, and clicking it moves the focus to the field.
- A `placeholder` is not a label. It disappears when the user types.
- The right `type` gives phone users the right keyboard.

### Accessibility basics

**Accessibility** (a11y) means that people can use the page whether or not they can see it well, hear it or use a mouse. The basics:

- Everything works with the keyboard, and you can see where the focus is.
- Images have `alt` text. Decorative ones have an empty `alt=""`.
- Text has enough contrast: at least 4.5 to 1 for normal text.
- Colour is never the only signal. Add text or an icon to a red border.

**ARIA** attributes add meaning when HTML has no suitable element. The first rule is to prefer a real HTML element, because ARIA changes only what is announced, not how the element behaves.

# Common mistakes

- Making everything from `div`, including buttons and links.
- Removing the focus outline without giving another visible style.
- Using a placeholder instead of a label.
- Adding `role="button"` to a `div` and forgetting the keyboard.
- Skipping heading levels because a smaller one looks better.

# In practice

Test your page for two minutes without a mouse: Tab, Shift+Tab, Enter, Space, Escape. Semantic HTML also makes tests better, because React Testing Library finds elements by role and label, as a user does.

# Question: html-semantic
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is semantic HTML, and why not build everything with `div`?

## Answer
Semantic HTML means choosing elements by their meaning: `button` for actions, `a` for navigation, `nav`, `main` and headings for structure, `label` for form fields. A `div` has no meaning. If I build a button from a `div`, the keyboard does not reach it, Enter does nothing and a screen reader does not say it is a button. The real element gives me all of that. Search engines and other developers also understand the structure better, and tests can find elements by role. I still use `div` when I only need a box for layout.

## Key points
- Choose elements by meaning
- Keyboard and screen reader support come built in
- Clearer structure for search engines, tests and developers
- div is fine for pure layout

## Why it matters
Shows you care about real users, not only about how the page looks.

# Question: html-icon-button
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
You need a button that shows only a trash icon and deletes an item. Which is best?

## Choices
- [ ] `<div class="icon trash" onclick="remove()"></div>` :: No keyboard access and no name.
- [ ] `<a href="#" onclick="remove()"><svg /></a>` :: A link is for going somewhere, and this one has no name.
- [x] `<button type="button" aria-label="Delete item"><svg aria-hidden="true" /></button>` :: Right. It works with the keyboard and has a name that is announced.

## Answer
It is an action, so it must be a `button`. An icon has no text, so `aria-label` gives the button a name, and `aria-hidden` stops the drawing from being announced. `type="button"` prevents it from submitting a form.

## Key points
- An action is a button
- An icon needs a text name
- Hide the decorative drawing

## Why it matters
Icon buttons without a name are among the most common accessibility problems.

# Question: html-check
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
How would you check that a sign-up form you built is accessible?

## Answer
First I put the mouse away and fill in the form using only the keyboard. I check that the order makes sense, the focus is always visible and I can submit. Then I check that each field has a real label, that errors appear as text next to the field and are linked with `aria-describedby`, and that they are not shown by colour alone. I check the contrast and zoom the page to 200%. After that I run an automatic tool such as Lighthouse or axe, knowing that it finds only part of the problems. If there is time I listen to the form once with a screen reader, for example NVDA on Windows.

## Key points
- Keyboard only: order, visible focus, submit
- Real labels, and errors as text
- Contrast and zoom
- Automatic tools find only some of the problems

## Why it matters
Turns "I know accessibility" into steps you can really do.
