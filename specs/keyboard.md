# Keyboard

> An on-screen keyboard with the phone and tablet key layouts people know.
> It types into the focused field, with shift, symbol layers and number
> keypads.

Source: `src/components/keyboard.tsx`. Requires `Button` (`button.tsx`).
npm: `@tabler/icons-react` (shift, delete, return, hide glyphs). Its own
behavior, not a ui-sdk component.

## When to use

- Mock-ups and demos of a mobile screen, usually inside `Phone`.
- Kiosks, touch terminals and games where the system keyboard isn’t
  available or wanted.
- A custom keypad for an amount or a PIN.

Not for: replacing the system keyboard on a real phone or desktop, where
people already have one.

## Good for

- A kiosk or a point-of-sale screen with no physical keyboard.
- A PIN or amount entry screen, using the number keypad.
- Showing a mobile app’s typing flow inside a Phone frame on a landing page.
- A tablet check-in app where the system keyboard would cover the form.

## Props

`Keyboard` renders a `<div role="group">` of `<button>` keys and takes
`sx`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `device` | `'auto' \| 'phone' \| 'tablet'` | `'auto'` | Phone or tablet keys. `auto` picks by width: phone under 600px, tablet above. |
| `layout` | `'text' \| 'number' \| 'decimal' \| 'tel'` | `'text'` | The full keyboard, or a phone keypad (`decimal` adds a point, `tel` a plus). |
| `numberRow` | `boolean` | `false` | Adds digits above the letters, so codes and IDs need no layer switch. |
| `shift` / `defaultShift` | `'off' \| 'on' \| 'locked'` | `'off'` | Shift state, controlled or uncontrolled. |
| `onShiftChange` | `(shift) => void` | | Called when shift changes. |
| `target` | `RefObject<HTMLInputElement \| HTMLTextAreaElement>` | | The field to type into, focused or not. Defaults to the focused field. |
| `onKey` | `(key: string, details) => void` | | Each key, named as `KeyboardEvent.key` names it, before the edit. `details.cancel()` skips the edit; `details.field` is the field. |
| `onDismiss` | `() => void` | | Adds a hide-keyboard key to the tablet keyboard. |

Types: `KeyboardDevice`, `KeyboardLayout`, `KeyboardShift`,
`KeyboardField`, `KeyboardKeyDetails`, `KeyboardProps`.

## Examples

```tsx
import { Keyboard } from 'nyctoui/keyboard'
import { Input } from 'nyctoui/input'

<Input inputMode="none" aria-label="Message" />
<Keyboard />
```

Give the field `inputMode="none"` so a phone doesn’t open its own keyboard
over this one. Use text inputs: a `type="number"` input clears values like
“1.” while they are typed.

Shown while a field has focus, with “next” moving on:

```tsx
const [focused, setFocused] = React.useState<'name' | 'code' | null>(null)

<Input inputMode="none" enterKeyHint="next" aria-label="Name"
  onFocus={() => setFocused('name')} onBlur={() => setFocused(null)} />
<Input inputMode="none" enterKeyHint="done" aria-label="Code"
  onFocus={() => setFocused('code')} onBlur={() => setFocused(null)} />
{focused && (
  <Keyboard
    numberRow={focused === 'code'}
    onKey={(key, details) => {
      if (key === 'Enter' && focused === 'name') {
        details.cancel()
        codeRef.current?.focus()
      }
    }}
  />
)}
```

A decimal keypad held to two places:

```tsx
<Input inputMode="none" aria-label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
<Keyboard
  layout="decimal"
  onKey={(key, details) => {
    const next = key === 'Backspace' ? amount.slice(0, -1) : amount + key
    if (!/^\d*(\.\d{0,2})?$/.test(next)) details.cancel()
  }}
/>
```

Keys without a field, for a game or a kiosk:

```tsx
<Keyboard onKey={(key) => game.press(key)} />
```

## Behavior and accessibility

- It types like the system keyboard: into whichever input or textarea has
  focus, at the caret, without taking focus away. A controlled field
  updates through its own `onChange`; `maxLength`, `readOnly` and
  `disabled` are respected.
- Return reads the field’s `enterKeyHint`: “go”, “search”, “send”, “next”
  or “done” replace the return glyph and fill the key. By default return
  adds a line in a textarea and submits the form around an input.
- Phone layout: letters, then numbers behind 123 and symbols behind #+=; a
  space after a number returns to letters. Tap shift for one capital,
  twice to lock caps. Holding delete repeats it.
- The keyboard is a group labelled “Keyboard” and one Tab stop; while it
  has focus, keys held on a physical keyboard show as pressed. The keys
  stay out of the tab order, but screen readers and switch access can
  press them. Each key has a spoken name (“shift”, “delete”), and shift
  reports whether it is on.

## Styling

- Each key is a `Button` with the tinted fill on a card surface; presses
  show at once, as menu rows do.
- Override with `sx`. No `className` or `style` props.

## Do and don't

- Do set `inputMode="none"` and `enterKeyHint` on the fields it types into.
- Do dock it to the bottom of a `Drawer` or a `Phone` screen.
- Do use a keypad `layout`, such as `number` or `decimal`, for a PIN or an
  amount.
- Don't use `type="number"` inputs with it.
- Don't use it on a normal website people visit on their own phones. Their
  system keyboard is better.
