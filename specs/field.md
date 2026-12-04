# Field

> Groups a control with its label, description and error, and wires up the
> ARIA between them.

Source: `src/components/field.tsx`. Requires no other NyctoUI component;
it holds an `Input`, `Textarea`, `NumberInput`, `PasswordInput`,
`Checkbox` or any other control. npm: none beyond the setup packages.
Built on ui-sdk's Field (`@ui-sdk/react/field`).

## When to use

Every labelled control in a form. The label and description are linked to
the control for you, so it needs no `id` or `aria-label`.

Not for: a control laid out by hand in a toolbar (use `Label`), or a
checkbox or switch with only a label (use `CheckboxLabel`).

## Good for

- Each field of a sign-up or checkout form, with its label, hint and error.
- A settings form in an admin panel, such as workspace name and URL.
- A custom control, like a segmented control or a color picker, that still
  needs a label and an error.
- An address form with native validation on required fields.

## Anatomy

```tsx
<Field>
  <FieldLabel />
  {/* the control */}
  <FieldDescription />
  <FieldError />
</Field>
```

## Parts and props

Every part takes `sx` (StyleX styles merged last).

| Part | Renders | Props |
|---|---|---|
| `Field` | `<div>`, a column | Wraps ui-sdk’s `Field` and takes its props. `invalid` (marks the field invalid regardless of native validity), `disabled` (disables the control and dims the label), `name` (what the control submits under when it sets none). |
| `FieldLabel` | `<label>` | Linked to the field’s control. 14px medium. |
| `FieldDescription` | help text | Linked with `aria-describedby`. 12px tertiary. |
| `FieldError` | error text | 12px red. Shown when the field is invalid. `match`: `true` shows it whenever the field is invalid; a `ValidityState` key (`'valueMissing'`, `'typeMismatch'`, `'tooLong'`, …) shows it for that problem only. |
| `useFieldText()` | hook | The enclosing field’s live text store (`subscribe`, `getValue`, `getControl`, `setOverLimit`), or `null` outside a field. For parts that show something about the text, as `CharacterCounter` does. |

Type: `FieldText`.

## Examples

```tsx
import { Field, FieldDescription, FieldLabel } from 'nyctoui/field'
import { Input } from 'nyctoui/input'

<Field>
  <FieldLabel>Team name</FieldLabel>
  <Input defaultValue="Engineering" />
  <FieldDescription>Shown in the sidebar and in URLs.</FieldDescription>
</Field>
```

Invalid from your own validation:

```tsx
<Field invalid={!/^[a-z0-9]{1,7}$/i.test(identifier)}>
  <FieldLabel>Identifier</FieldLabel>
  <Input value={identifier} onValueChange={setIdentifier} />
  <FieldError match>Use up to 7 letters or numbers, without spaces.</FieldError>
</Field>
```

Native validation, one message per problem. Errors show once a submit
finds the control invalid:

```tsx
import { Button } from 'nyctoui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from 'nyctoui/field'
import { Input } from 'nyctoui/input'

<form noValidate onSubmit={(event) => event.preventDefault()}>
  <Field name="email">
    <FieldLabel>Email</FieldLabel>
    <Input type="email" required placeholder="name@company.com" />
    <FieldDescription>We’ll send the invite here.</FieldDescription>
    <FieldError match="valueMissing">Enter an email address.</FieldError>
    <FieldError match="typeMismatch">That doesn’t look like an email address.</FieldError>
  </Field>
  <Button type="submit" variant="primary">Send invite</Button>
</form>
```

Disabled:

```tsx
<Field disabled>
  <FieldLabel>Workspace ID</FieldLabel>
  <Input defaultValue="ws_8f3k2m" />
</Field>
```

## Behavior and accessibility

- The label names the control; the description and visible error are
  linked with `aria-describedby`; the control gets `aria-invalid` while
  the field is invalid.
- Pass `noValidate` on the form so the browser’s own bubbles don’t show;
  `FieldError` takes their place.
- The field tracks its control’s text (typed, set from code, or reset with
  the form) in a store, so parts like `CharacterCounter` re-render without
  re-rendering the whole field.
- An error is text, a red control border and `aria-invalid`, never color
  alone.

## Styling

- A column with a small gap between label, control and messages.
- Data attributes from ui-sdk on every part: `[data-invalid]`,
  `[data-valid]`, `[data-focused]`, `[data-required]`, `[data-disabled]`;
  each part has a `data-slot` (`field`, `field-label`, …).
- Override with `sx` on any part, for example a row layout for a checkbox
  with a description. No `className` or `style` props.

## Do and don't

- Do write errors that say how to fix the problem.
- Do show errors on submit or blur, not on every keystroke.
- Do give every field a `FieldLabel`, even when the design hides it.
- Do use `FieldDescription` for format hints, like "At least 8 characters",
  before people type.
- Don't put two controls in one `Field`; each control gets its own.
- Don't use the placeholder as the label. It disappears as soon as people
  type.
- Don't mark every field as required. Mark the optional ones, or the
  required ones, whichever is fewer.
- Don't use a field’s error for a message about the whole form, such as a
  failed save. Put that above the form.
