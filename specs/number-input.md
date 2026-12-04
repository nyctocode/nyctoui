# Number Input

> A field for quantities, prices and measurements, with step buttons,
> locale formatting and drag-to-scrub.

Source: `src/components/number-input.tsx`. Requires no other NyctoUI
component. npm: `@tabler/icons-react` (minus and plus). Built on ui-sdk's
Number Input (`@ui-sdk/react/number-input`).

## When to use

A number people type or nudge: a quantity, a price, a percentage, a size
in a design panel.

Not for: identifiers that happen to be digits (a phone number, a ZIP code,
a card number: use `Input`), or a value where position matters more than
the number (use `Slider`).

## Good for

- Quantity in a shopping cart or a stock adjustment form.
- Price and discount fields in an invoicing app, formatted as currency.
- Width, height and opacity in a design tool’s inspector, with drag to
  scrub.
- Guest count on a restaurant reservation.

## Anatomy

```tsx
<NumberInput>
  <NumberInputScrubArea />
  <NumberInputGroup>
    <NumberInputDecrement />
    <NumberInputControl />
    <NumberInputIncrement />
  </NumberInputGroup>
</NumberInput>
```

The step buttons sit inside the group in the order you write them.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `NumberInput` | Holds the value. Renders a `<div>`. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`, for group, input and buttons); `value` / `defaultValue` (`number \| null`; `null` while empty); `onValueChange(value, details)` (as a typed number becomes valid, and on every step); `onValueCommit(value, details)` (once an interaction ends: Enter, blur, a released button, the end of a scrub; for saving); `min` / `max` (typed values outside are clamped on commit); `step` (1; committed values snap to it); `largeStep` (`step × 10`); `format` (`Intl.NumberFormatOptions`); `locale` (defaults to the page’s `lang`); `wheel` (false: lets the mouse wheel step the focused field); `disabled` / `readOnly` / `required`; `name` (submits the plain number). |
| `NumberInputGroup` | The field’s box around the input and buttons, the same box as `InputGroup`. | `render`. |
| `NumberInputControl` | The text `<input>`, with tabular digits. | `placeholder`; name it with `aria-label` or a `Field`. |
| `NumberInputDecrement`, `NumberInputIncrement` | Ghost icon buttons that step the value and repeat while held; dimmed at the bound. | `aria-label` (default `'Decrease'` / `'Increase'`); `children` replaces the glyph. |
| `NumberInputScrubArea` | Changes the value while dragged, with a cursor of its own. Renders a `<span>`. | `orientation` (`'horizontal'`; right and up increase); `pixelsPerStep`. |

Types: `NumberInputSize`, `NumberInputProps` and the props of each part.

## Examples

```tsx
import {
  NumberInput, NumberInputControl, NumberInputDecrement,
  NumberInputGroup, NumberInputIncrement,
} from 'nyctoui/number-input'

<NumberInput defaultValue={1} min={0}>
  <NumberInputGroup>
    <NumberInputControl aria-label="Quantity" />
    <NumberInputDecrement />
    <NumberInputIncrement />
  </NumberInputGroup>
</NumberInput>
```

Formatted. The field shows and reads the format while the value stays a
plain number; percentages are fractions, so 15% is 0.15:

```tsx
<NumberInput defaultValue={0.15} step={0.01} format={{ style: 'percent' }}>
  <NumberInputGroup>
    <NumberInputControl aria-label="Discount" />
  </NumberInputGroup>
</NumberInput>

<NumberInput defaultValue={49} format={{ style: 'currency', currency: 'EUR' }}>
  <NumberInputGroup>
    <NumberInputControl aria-label="Price" />
  </NumberInputGroup>
</NumberInput>
```

Scrub, as in a design tool: a one-letter `InputAddon` is the handle.

```tsx
import { InputAddon } from 'nyctoui/input'
import { NumberInputScrubArea } from 'nyctoui/number-input'

<NumberInput size="sm" min={0} defaultValue={240}>
  <NumberInputGroup>
    <NumberInputScrubArea pixelsPerStep={2}>
      <InputAddon aria-hidden>W</InputAddon>
    </NumberInputScrubArea>
    <NumberInputControl aria-label="Width" />
  </NumberInputGroup>
</NumberInput>
```

In a `Field`, saving on commit:

```tsx
<Field>
  <FieldLabel>Seats</FieldLabel>
  <NumberInput defaultValue={seats} min={1} max={500} onValueCommit={(value) => value !== null && saveSeats(value)}>
    <NumberInputGroup>
      <NumberInputControl />
      <NumberInputDecrement />
      <NumberInputIncrement />
    </NumberInputGroup>
  </NumberInput>
</Field>
```

## Behavior and accessibility

- Arrow Up / Down step from the input; Shift, Page Up and Page Down take
  `largeStep`; Home and End go to `min` / `max` when set.
- The step buttons repeat while held and stay out of the Tab order (the
  arrow keys do the same).
- The input has `role="spinbutton"` semantics with the value and bounds.
- The wheel doesn’t change a value unless `wheel` is set, so scrolling the
  page never edits a field.
- On touch screens the text is 16px, so iOS doesn’t zoom.

## Styling

- Heights 24 / 32 / 40px, the same as `Input` and `Button`; the group draws
  the input box and focus line.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do set `min`, `max` and `step` whenever they exist.
- Do use `format` for units instead of an addon when the unit is part of
  the number (currency, percent).
- Do show the unit with `format` or beside the field, such as "%", "GB" or a
  currency.
- Do turn off `wheel` in a panel that scrolls, so scrolling the page doesn’t
  change the value.
- Don't use it for numbers people don’t do arithmetic on.
- Don't use it for a value people pick roughly, such as volume. A slider is
  easier.
