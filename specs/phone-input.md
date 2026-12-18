# Phone Input

> A phone number field with a country flag, a searchable country
> list and the calling code before the number. Takes the number in any
> form and gives back E.164.

Source: `src/components/phone-input.tsx`. Requires `command.tsx` and
`popover.tsx` (and what they bring). npm: `libphonenumber-js` (parsing,
formatting, example numbers, with Google’s libphonenumber data),
`country-flag-icons` (3:2 SVG flags), `@tabler/icons-react`
(chevron, check). Joins a surrounding `Field` through ui-sdk’s
`useFieldControl` (`@ui-sdk/react/field`).

## When to use

Any field that takes a phone number: sign-up and two-step verification,
contact details, checkout, an on-call or support number in settings.

Not for: a number that is only shown (format it with `libphonenumber-js`’
`parsePhoneNumber(value).formatNational()`), or codes sent by text (use an
`Input` with `autoComplete="one-time-code"`).

## Good for

- The phone number on a sign-up or two-step verification screen, before a
  code is sent by text.
- A contact’s phone in a CRM or an address book, where numbers come from
  many countries.
- A delivery or billing phone at checkout, with the shop’s own country
  pinned first.
- A support or on-call number in workspace settings, stored as E.164 for an
  SMS service.

## Anatomy

```tsx
<PhoneInput>
  <PhoneInputCountry />
  <PhoneInputPrefix />
  <PhoneInputControl />
</PhoneInput>
<PhoneInputFlag />
```

The root draws the field’s box, like `InputGroup`, and holds the number and
its country. Every part inside is optional except the control: leave out
`PhoneInputCountry` for one fixed country, or `PhoneInputPrefix` for a
shorter field. Form options go on `PhoneInput`; input attributes such as
`id` and `aria-label` go on the control.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `PhoneInput` | Holds the number and its country, and draws the box. Renders a `<div>`, and a hidden `<input>` with the E.164 value when it has a name. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`); `value` / `defaultValue` (E.164 string, `''` when empty); `onValueChange(value, details)` where `details` is `{ country, valid, possible, national, international }`; `country` / `defaultCountry` (ISO 3166 code, default `'US'`) / `onCountryChange(country)`; `format` (`'typing' \| 'blur' \| 'none'`, default `'typing'`); `locale` (country names, default `'en'`); `name`, `form`, `required`, `disabled`, `readOnly`. |
| `PhoneInputCountry` | The flag that opens a searchable country list below the whole field. A `<button>` opening a popover. | `preferred` (`CountryCode[]`, pinned above the rest until a search starts); `countries` (`CountryCode[]`, limits the list); `searchPlaceholder` (default `'Search countries…'`); `emptyText` (default `'No countries found.'`); `aria-label` (default `'Country: <name> +<code>'`). |
| `PhoneInputPrefix` | The calling code before the number, as `+44`. Hidden while the number is typed with its own `+`. Renders a `<span aria-hidden>`. | |
| `PhoneInputControl` | The native `<input type="tel">`. | `placeholder` (default: an example mobile number for the country); `autoComplete` (default `'tel'`); name it with `aria-label` or a `Field`. |
| `PhoneInputFlag` | A 3:2 flag for any country, for lists of numbers outside the field. Decorative (`aria-hidden`). Renders a `<span>`. | `country` (`CountryCode`); `size` (`'sm' \| 'md'`: 15 × 10px or 18 × 12px, default `'md'`). |

Types: `CountryCode`, `PhoneInputSize`, `PhoneInputFormat`,
`PhoneInputValueDetails`, `PhoneInputProps` and the props of each part.

## Examples

```tsx
import {
  PhoneInput, PhoneInputControl, PhoneInputCountry, PhoneInputPrefix,
} from 'nyctoui/phone-input'
import { Field, FieldLabel } from 'nyctoui/field'

<Field name="phone">
  <FieldLabel>Phone number</FieldLabel>
  <PhoneInput defaultCountry="US">
    <PhoneInputCountry preferred={['US', 'CA', 'GB']} />
    <PhoneInputPrefix />
    <PhoneInputControl />
  </PhoneInput>
</Field>
```

Controlled, checking the number before sending a code. Mark it invalid
once the field loses focus or the form is sent, not while it is typed:

```tsx
const [value, setValue] = React.useState('')
const [valid, setValid] = React.useState(false)

<PhoneInput
  defaultCountry="FR"
  value={value}
  onValueChange={(next, details) => {
    setValue(next) // '+33612345678'
    setValid(details.valid)
  }}
>
  <PhoneInputCountry />
  <PhoneInputPrefix />
  <PhoneInputControl aria-label="Mobile number" />
</PhoneInput>
```

One country, no picker:

```tsx
<PhoneInput country="GB" name="phone">
  <PhoneInputPrefix />
  <PhoneInputControl aria-label="UK phone number" />
</PhoneInput>
```

## Behavior and accessibility

- Accepts the number however it is written: plain digits; spaces, dashes,
  dots, slashes or parentheses; the trunk `0`; `+44`, `0044` or `011 44`;
  a pasted `tel:` link. Letters and other characters are dropped.
- A number typed or pasted with its `+` code picks its country as soon as
  the code is known. A leading `00` is read as `+` when the country’s own
  rules find no number (the US dials `011`, but people everywhere type `00`).
- `format="typing"` formats as you type and keeps the caret beside the digit
  it was next to; Backspace after a space or parenthesis deletes the digit
  before it. `format="blur"` keeps what was typed and tidies it when the
  field loses focus; `format="none"` never changes it.
- On blur, a finished number reads the national way. After a
  `PhoneInputPrefix` it drops the trunk `0` (`+44 20 7946 0958`, not
  `+44 020…`); without one it keeps it (`020 7946 0958`).
- The value is always E.164 (`+14155552671`), or `''` while there is no
  number; a number still being typed is reported too, so check
  `details.valid`. The form submits E.164 under `name`, or under the
  `Field`’s name; the visible input has no name.
- The country list opens below the whole field, on the selected country,
  and focus moves to its search. It matches names (accents ignored), ISO
  codes (`de`), calling codes (`44`, `+44`, the main country first) and a
  few everyday names (`uk`, `usa`, `uae`, `holland`). Arrow keys move,
  Enter picks and moves focus to the number; Escape clears the search, then
  closes and returns focus to the flag.
- The flag button is named “Country: Germany +49”. Inside a `Field`, the
  label names the number input; the country picker stays out of the field,
  so it never takes its name or label.
- A form reset returns to `defaultValue` and `defaultCountry`.
- On touch screens the text is 16px, so iOS doesn’t zoom.

## Styling

- The same box as `Input`: hairline border, `radii._4`, 24 / 32 / 40px,
  red border when invalid. The flag sits where `Input`’s text starts.
- Flags keep their 3:2 shape, 18 × 12px (15 × 10px at `sm`), with
  `radii._1` (2px) corners and a translucent hairline edge,
  so white flags hold their shape on white and dark ones on dark.
- The flag button is a flush, borderless button inside the box, tertiary
  until hovered or open. The prefix is tertiary text on the number’s size
  and baseline. Digits use tabular figures.
- The list uses the popover surface and `Command` rows: flag, name, the
  calling code at the end in tertiary text, and a check on the current
  country.
- Data attributes: `data-disabled` on the root; `data-country` on
  `PhoneInputFlag`; `data-slot="phone-input-control"` on the input.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do start from the country people most likely have, with
  `defaultCountry`, from the shop, the account or the browser’s region.
- Do pin the few countries most of your people use with `preferred`.
- Do store and send the E.164 value, and keep the national format for
  display only.
- Do check `details.valid` before sending a code, and say what’s wrong
  next to the field.
- Don’t split the number into separate boxes for area code and line.
- Don’t block spaces, dashes or a leading `+`.
- Don’t mark the field invalid while it’s still being typed.
