# Textarea

> Multi-line text input with the same box, sizes and states as `Input`,
> that can grow with what is typed.

Source: `src/components/textarea.tsx`. Requires no other NyctoUI
component. npm: none beyond the setup packages. Built on ui-sdk's Textarea
(`@ui-sdk/react/textarea`), a native `<textarea>`.

## When to use

Text that runs to more than one line: a description, a comment, steps to
reproduce, a bio.

Not for: one line (use `Input`), or rich text with formatting.

## Good for

- A comment or a reply box in a discussion thread.
- An issue description in a bug tracker.
- A message to support in a help widget.
- A product review on a store page.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Textarea` | `<textarea>` | Takes every native textarea prop plus ui-sdk’s `onValueChange` and `submitShortcut`. |
| `TextareaSize` | type | `'sm' \| 'md' \| 'lg'`. |

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Text size and padding, matching `Input`. With `rows={1}` it is exactly as tall as a button of the same size. |
| `rows` | `number` | `3` | Visible lines, or the starting height with `autoResize`. |
| `autoResize` | `boolean` | `false` | Grows and shrinks with the content instead of scrolling. |
| `maxRows` | `number` | | With `autoResize`, the height at which it stops growing and scrolls. |
| `onValueChange` | `(value: string, details) => void` | | Called with the new text on every change. |
| `submitShortcut` | `'enter' \| 'mod+enter'` | | Submits the form from the keyboard: `'mod+enter'` (⌘/Ctrl+Enter submits, Enter is a new line) or `'enter'` (Shift+Enter is a new line). |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

## Examples

```tsx
import { Field, FieldDescription, FieldLabel } from 'nyctoui/field'
import { Textarea } from 'nyctoui/textarea'

<Field>
  <FieldLabel>Description</FieldLabel>
  <Textarea placeholder="Add a description…" />
  <FieldDescription>Supports plain text and links.</FieldDescription>
</Field>
```

Growing with the text, from one line to six:

```tsx
<Field>
  <FieldLabel>Comment</FieldLabel>
  <Textarea autoResize rows={1} maxRows={6} submitShortcut="mod+enter" />
</Field>
```

With a character counter, which marks the field invalid past its limit:

```tsx
import { CharacterCounter } from 'nyctoui/character-counter'

<Field>
  <FieldLabel>Bio</FieldLabel>
  <Textarea />
  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
    <FieldDescription>Shown on your profile.</FieldDescription>
    <CharacterCounter max={160} />
  </div>
</Field>
```

Required, with an error message:

```tsx
import { Button } from 'nyctoui/button'
import { Field, FieldError, FieldLabel } from 'nyctoui/field'

<form noValidate onSubmit={(event) => event.preventDefault()}>
  <Field name="steps">
    <FieldLabel>Steps to reproduce</FieldLabel>
    <Textarea required placeholder="1. Open a project…" />
    <FieldError match="valueMissing">Add the steps so we can reproduce it.</FieldError>
  </Field>
  <Button type="submit" variant="primary">Send report</Button>
</form>
```

## Behavior and accessibility

- A native `<textarea>`. In a `Field` it is labelled, described and
  validated like `Input`; on its own, pass `aria-label`.
- `autoResize` uses CSS `field-sizing: content`. Browsers without it keep a
  fixed box the user can drag taller.
- Without `submitShortcut`, Enter always starts a new line; nothing submits
  while an input method is composing.
- On touch screens the text is 16px at every size, so iOS doesn’t zoom.

## Styling

- The same box as `Input`: hairline border on a transparent fill, `radii._4`
  (`radii._3` at sm), a 1px `accent` line inside the edge on focus, red
  when invalid.
- Line heights are whole pixels, so rows add up to the control heights.
- Resizable vertically unless `autoResize` or disabled. Disabled: 50%
  opacity, not resizable.
- Override with `sx`, merged last. No `className` or `style` props.

## Do and don't

- Do use `autoResize` with a `maxRows` for comment boxes.
- Do pick a `submitShortcut` for chat-like boxes and say which key sends.
- Do give it a visible label, and a description or placeholder that says
  what to write.
- Do add a character counter when there’s a limit.
- Don't set a fixed height in `sx`; use `rows`.
- Don't use a textarea for a one-line value, like a name or an email.
- Don't show an error message without also marking the field invalid, so
  people can see which one is wrong.
