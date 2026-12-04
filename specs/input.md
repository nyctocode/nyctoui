# Input

> A text input with a hairline border. Use it alone, with icons and addons
> in an `InputGroup`, or inside a `Field`.

Source: `src/components/input.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Built on ui-sdk's Input
(`@ui-sdk/react/input`).

## When to use

Single-line text: a title, an email, a URL, a search query.

Not for: several lines (use `Textarea`), numbers with steps (use
`NumberInput`), passwords (use `PasswordInput`), tags (use `TagInput`), or
picking from a list (use `Select` or `Command`).

## Good for

- Name and email on a sign-up form.
- A search field at the top of a list, with a search icon.
- A price or a URL with an addon such as "$" or "https://".
- A share link with a Copy button attached.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Input` | `<input>` | Wraps ui-sdk’s `Input`; takes every native input prop. Inherits `size` from an `InputGroup`. |
| `InputGroup` | `<div>` | Draws the box and focus line around an `Input` and its addons; the `Input` inside goes bare. Pressing an addon focuses the input. |
| `InputAddon` | `<span>` | An icon, prefix, suffix or key hint beside the input, in tertiary text. |
| `InputSize` | type | `'sm' \| 'md' \| 'lg'`. |

## Props

### Input

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Height 24, 32 or 40px, the same scale as buttons. Inside a group, the group’s size. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

Plus every `<input>` prop (`value`, `defaultValue`, `onChange`, `type`,
`disabled`, `required`, …) and ui-sdk’s `onValueChange`.

### InputGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size of the group and the `Input` inside it. |
| `sx` | `StyleXStyles` | | |

### InputAddon

`sx`, plus every `<span>` prop.

## Examples

```tsx
import { Input } from 'nyctoui/input'

<Input placeholder="Issue title" aria-label="Issue title" />
```

With an icon and a key hint:

```tsx
import { IconSearch } from '@tabler/icons-react'
import { Input, InputAddon, InputGroup } from 'nyctoui/input'
import { Kbd } from 'nyctoui/kbd'

<InputGroup>
  <InputAddon>
    <IconSearch size={16} />
  </InputAddon>
  <Input placeholder="Search issues" aria-label="Search issues" />
  <InputAddon>
    <Kbd>/</Kbd>
  </InputAddon>
</InputGroup>
```

A prefix:

```tsx
<InputGroup>
  <InputAddon>nycto.app/</InputAddon>
  <Input defaultValue="nyctocode" aria-label="Workspace URL" />
</InputGroup>
```

With a button inside; controls in a group stay interactive, and a small
button fits a medium group:

```tsx
import { IconMail } from '@tabler/icons-react'
import { Button } from 'nyctoui/button'

<InputGroup>
  <InputAddon><IconMail size={16} /></InputAddon>
  <Input type="email" placeholder="name@company.com" aria-label="Invite by email" />
  <Button variant="primary" size="sm">Invite</Button>
</InputGroup>
```

Labelled, described and validated, in a `Field`:

```tsx
import { Field, FieldError, FieldLabel } from 'nyctoui/field'

<Field name="email">
  <FieldLabel>Email</FieldLabel>
  <Input type="email" required />
  <FieldError match="typeMismatch">Enter an email address.</FieldError>
</Field>
```

## Behavior and accessibility

- A native `<input>`: typing, selection, autofill and form submission are
  the browser’s.
- Without a `Field` or `Label` there is no visible label: pass
  `aria-label`.
- `aria-invalid="true"` or `[data-invalid]` (set by `Field`) draws the red
  border and focus line.
- On touch screens (`pointer: coarse`) the text is 16px at every size, so
  iOS doesn’t zoom in on focus.

## Styling

- Full width of its container. A hairline border on a transparent fill, so
  it takes the color of its surface; corners `radii._3` (sm) or `radii._4`.
- Focus draws a 1px `accent` line just inside the edge rather than a glow.
  Hover darkens the border on `motion.control`.
- Text 12 / 14 / 16px by size, placeholder in `textQuaternary`.
- Disabled: 50% opacity and a not-allowed cursor.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do size every control in a row the same.
- Do use `type` (`email`, `url`, `search`, `tel`) and `autoComplete` so
  phones show the right keyboard and autofill works.
- Do label every input. Hide the label only when the context is obvious,
  like a search field with its icon, and keep it for screen readers.
- Do size the input to what goes in it: narrow for a ZIP code, wide for a
  URL.
- Do use an `InputGroup` with an `InputAddon` for a unit or a prefix, so the
  format is clear.
- Don't use a placeholder as the label.
- Don't use an input for several lines of text. Use a textarea.
- Don't put two inputs in one input group. Give each its own field.
