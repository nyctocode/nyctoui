# Password Input

> A native password field with a button that shows what’s typed, a Caps
> Lock hint and a checklist for new passwords.

Source: `src/components/password-input.tsx`. Requires no other NyctoUI
component. npm: `@tabler/icons-react` (eye, arrow, check, dot). Built on
ui-sdk's Password Input (`@ui-sdk/react/password-input`).

## When to use

Any field that takes a password or a secret people type: sign in, sign up,
reset, an API key they paste and want to check.

Not for: one-time codes (use an `Input` with `autoComplete="one-time-code"`),
or a secret people only copy (show it masked with `MaskedValue`).

## Good for

- The password field on a sign-in page, with a show button.
- Choosing a new password on sign-up, with a checklist of rules.
- Changing a password in account security settings.
- Entering a Wi-Fi or a database password in a setup flow.

## Anatomy

```tsx
<PasswordInput>
  <PasswordInputControl />
  <PasswordInputCapsLock />
  <PasswordInputToggle />
</PasswordInput>
<PasswordRequirements>
  <PasswordRequirement />
</PasswordRequirements>
```

The root draws the field’s box, like `InputGroup`. Form options go on
`PasswordInput`; input attributes such as `placeholder` go on the control.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `PasswordInput` | Holds the value and whether it shows, and draws the box. Renders a `<div>`. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`); `autoComplete` (`'current-password' \| 'new-password' \| 'off'`); `value` / `defaultValue` / `onValueChange(value, details)`; `visible` / `defaultVisible` / `onVisibleChange(visible, details)` (also runs when a submit or page hide hides it); `name`, `required`, `disabled`, `readOnly`, `form`; `controller` (from ui-sdk’s `createPasswordInputController()`). |
| `PasswordInputControl` | The native `<input>`. | `placeholder`; name it with `aria-label` or a `Field`. |
| `PasswordInputToggle` | Shows and hides the password. A `<button>` with `aria-pressed`. | `aria-label` (default `'Show password'`; stays the same in both states); `children` (`ReactNode \| (state) => ReactNode`) replaces the eye glyph. |
| `PasswordInputCapsLock` | An arrow shown while Caps Lock is on and the field has focus. A `<span role="status">`. Its space is kept, so the toggle never moves. | `label` (default `'Caps Lock is on'`; announced and shown as a tooltip). |
| `PasswordRequirements` | A checklist of rules for a new password. Renders a `<ul>`. | |
| `PasswordRequirement` | One rule: a dot while unmet, a green check once met. Renders an `<li>`. | `met` (`false`). Screen readers hear “Done:” or “Not yet:” before the rule. |

Types: `PasswordInputSize`, `PasswordInputProps` and the props of each part.

## Examples

```tsx
import {
  PasswordInput, PasswordInputCapsLock, PasswordInputControl, PasswordInputToggle,
} from 'nyctoui/password-input'
import { Field, FieldLabel } from 'nyctoui/field'

<Field name="password">
  <FieldLabel>Password</FieldLabel>
  <PasswordInput autoComplete="current-password">
    <PasswordInputControl />
    <PasswordInputCapsLock />
    <PasswordInputToggle />
  </PasswordInput>
</Field>
```

A new password with its rules. The list doesn’t read the password; you
decide what each rule means:

```tsx
import { PasswordRequirement, PasswordRequirements } from 'nyctoui/password-input'

const rules = [
  { label: '8 or more characters', test: (v: string) => v.length >= 8 },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
]

const [value, setValue] = React.useState('')
const listId = React.useId()

<Field name="new-password">
  <FieldLabel>New password</FieldLabel>
  <PasswordInput autoComplete="new-password" value={value} onValueChange={setValue}>
    <PasswordInputControl aria-describedby={listId} />
    <PasswordInputToggle />
  </PasswordInput>
  <PasswordRequirements id={listId}>
    {rules.map((rule) => (
      <PasswordRequirement key={rule.label} met={rule.test(value)}>
        {rule.label}
      </PasswordRequirement>
    ))}
  </PasswordRequirements>
</Field>
```

In a row with an input and a button of the same size:

```tsx
<Input size="sm" placeholder="Email" aria-label="Email" />
<PasswordInput size="sm">
  <PasswordInputControl placeholder="Password" aria-label="Password" />
  <PasswordInputToggle />
</PasswordInput>
<Button size="sm" variant="primary">Sign in</Button>
```

## Behavior and accessibility

- The input stays a native password field, so password managers and
  autofill work. `autoComplete` tells them whether to fill or to suggest.
- A pointer press on the toggle keeps focus and the caret in the input; a
  keyboard press keeps focus on the toggle. Enter in the input submits the
  form and never presses the toggle.
- A shown password hides again when its form submits or resets, and when
  the page is hidden, so the browser offers to save it and never caches it
  in plain text.
- Read-only fields can still be shown. Disabled disables the toggle too,
  including through a `Field` or a disabled `<fieldset>`.
- On touch screens the text is 16px, so iOS doesn’t zoom.

## Styling

- The same box as `Input`: hairline border, `radii._4`, 24 / 32 / 40px,
  red border when invalid.
- The toggle is tertiary text that turns primary on hover and while shown.
- Data attributes on every part: `data-visible`, `data-filled`,
  `data-disabled`, `data-readonly`, `data-required`, `data-capslock`.
  `PasswordRequirement` carries `data-met`.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do set `autoComplete` on every password field.
- Do point the input’s `aria-describedby` at the requirements list.
- Do show the rules with `PasswordRequirements` while people type a new
  password, ticking each as it’s met.
- Do keep the show toggle, so people can check what they typed on a phone.
- Don’t block paste, and don’t change the toggle’s label between states.
- Don't show the rules only as an error after submitting.
