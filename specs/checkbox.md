# Checkbox

> A box that checks and unchecks, alone or in a group with a select-all
> parent.

Source: `src/components/checkbox.tsx`. Requires no other NyctoUI
component. npm: `@tabler/icons-react` (check and dash glyphs). Built on
ui-sdk's Checkbox, CheckboxGroup and Label.

## When to use

- A yes/no choice saved with a form: "Remember me", "Notify on failed
  deploys".
- Several independent choices from a list, with an optional "All" parent.

Not for: a setting that applies at once (use a `Switch`), or one choice of
several exclusive options (use a segmented control or select).

## Good for

- Accepting terms or opting into a newsletter on a sign-up form.
- Choosing which columns to export from a report.
- Selecting rows in an email inbox or a file list, with a select-all at the
  top.
- Picking dietary options or toppings in a food ordering app.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Checkbox` | `<button role="checkbox">` + hidden native input | Wraps ui-sdk’s `Checkbox` and its indicator; takes their props (`onCheckedChange`, `readOnly`, `required`, `controller`, …). |
| `CheckboxLabel` | `<label>` | Lays a `Checkbox` or `Switch` beside its text, 8px apart; a click on the text toggles it. |
| `CheckboxGroup` | `<div>` | Wraps ui-sdk’s `CheckboxGroup` in a column; keeps one list of checked values. |

## Props

### Checkbox

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` | `boolean \| 'indeterminate'` | | Pass it to control the checkbox. |
| `defaultChecked` | `boolean \| 'indeterminate'` | `false` | Starting state, when uncontrolled. |
| `onCheckedChange` | `(checked, details) => void` | | Runs when it wants to change. |
| `name` | `string` | | The name it submits under. |
| `value` | `string` | `'on'` | What it submits while checked, and its value in a group. |
| `parent` | `boolean` | `false` | Checks or clears every checkbox in its group, and shows the mixed state in between. |
| `disabled` | `boolean` | `false` | Can’t be focused or changed, and isn’t submitted. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

### CheckboxLabel

`sx`, plus every `<label>` prop.

### CheckboxGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string[]` | | The checked values. Pass it to control the group. |
| `defaultValue` | `string[]` | | The values checked at first. |
| `onValueChange` | `(value: string[], details) => void` | | Runs when a checkbox in the group changes. |
| `allValues` | `string[]` | | Every value the parent checks, so the parent is right on the first render. |
| `name` | `string` | | The name every checked value submits under. |
| `sx` | `StyleXStyles` | | |

## Examples

```tsx
import { Checkbox, CheckboxLabel } from 'nyctoui/checkbox'

<CheckboxLabel>
  <Checkbox name="git" defaultChecked />
  Collect git metadata
</CheckboxLabel>
```

Mixed state. A press checks it; only your code puts it back into the mixed
state:

```tsx
<CheckboxLabel>
  <Checkbox defaultChecked="indeterminate" />
  Some files
</CheckboxLabel>
```

A group with select all:

```tsx
import { Checkbox, CheckboxGroup, CheckboxLabel } from 'nyctoui/checkbox'

const fields = [
  { value: 'hash', label: 'Commit hash' },
  { value: 'branch', label: 'Branch' },
  { value: 'author', label: 'Author email' },
]

<CheckboxGroup
  aria-label="Fields to collect"
  defaultValue={['hash', 'branch']}
  allValues={fields.map((field) => field.value)}
>
  <CheckboxLabel>
    <Checkbox parent />
    All fields
  </CheckboxLabel>
  {fields.map((field) => (
    <CheckboxLabel key={field.value}>
      <Checkbox value={field.value} />
      {field.label}
    </CheckboxLabel>
  ))}
</CheckboxGroup>
```

With a description, in a `Field` laid out as a row (nudge the box down 2px
to center it on the label’s first line):

```tsx
import * as stylex from '@stylexjs/stylex'
import { Checkbox } from 'nyctoui/checkbox'
import { Field, FieldDescription, FieldLabel } from 'nyctoui/field'
import { sizes } from 'nyctoui/tokens.stylex'

<Field sx={styles.row}>
  <Checkbox sx={styles.box} />
  <div>
    <FieldLabel>Notify on failed deploys</FieldLabel>
    <FieldDescription>Sends an email to everyone who touched the build.</FieldDescription>
  </div>
</Field>

const styles = stylex.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: sizes._4 },
  box: { marginBlockStart: sizes._1 },
})
```

## Behavior and accessibility

- Space toggles the focused checkbox. Enter submits its form and never
  toggles it, as on a native checkbox.
- A hidden native checkbox carries `name`, `value`, `required` and form
  reset.
- Needs a name: `CheckboxLabel`, a `Field`, or `aria-label` when there is
  no visible text. Name a group with `aria-label` or `aria-labelledby`.
- The parent reports `aria-checked="mixed"` when some children are checked.

## Styling

- A 16px box with `radii._2` corners and a hairline border; checked or
  mixed, it fills with `brandBg` and the glyph takes `brandText`. A 24px hit
  area surrounds it for touch. `[data-invalid]` draws a red border.
- The glyph (12px) pops in from half size and fades out; under reduced
  motion it only fades.
- Disabled: 50% opacity; `CheckboxLabel` text turns tertiary.
- Data attributes: `[data-checked]`, `[data-unchecked]`,
  `[data-indeterminate]`, `[data-disabled]`, `[data-invalid]`.
- Override with `sx`, merged last. No `className` or `style` props.

## Do and don't

- Do phrase the label as the positive choice ("Send weekly digest").
- Do use a group with a parent instead of a separate "Select all" button.
- Do give every checkbox a visible label with `CheckboxLabel`, written as
  what happens when it’s checked.
- Do add a description under a label that needs explaining, like what "Share
  usage data" actually shares.
- Do name the group for what the choices are: "Export formats" says more
  than "Options".
- Don't use a checkbox for an action that happens immediately.
- Don't use checkboxes when only one option can be picked. Use a segmented
  control or a select.
- Don't list more than about seven choices as checkboxes. A longer set needs
  search, such as a tag input with suggestions.
