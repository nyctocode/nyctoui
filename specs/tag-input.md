# Tag Input

> Collects tags in a field: typed, pasted as a list, or picked from
> suggestions.

Source: `src/components/tag-input.tsx`. Requires no other NyctoUI
component. npm: `@tabler/icons-react` (×, check). Built on ui-sdk's
Combobox (`@ui-sdk/react/combobox`) with `multiple` and
`allowCustomValue`.

## When to use

Several short values in one field: labels, topics, email addresses to
invite, allowed domains. With or without a list of suggestions.

Not for: one value from a fixed list (use `Select`), a few options always
visible (use checkboxes), or mentions inside free text.

## Good for

- Adding labels to an issue or a blog post.
- Inviting several people by email in team settings, pasting a list at once.
- Picking skills on a job application or a profile.
- Adding keywords to a product listing in a marketplace.

## Anatomy

```tsx
<TagInput>
  <TagInputField />
  <TagInputContent>
    <TagInputEmpty />
    <TagInputItem />
  </TagInputContent>
</TagInput>
```

Leave out `TagInputContent` and every tag is typed.

## Parts and props

| Part | Description | Props |
|---|---|---|
| `TagInput` | Wraps ui-sdk’s `Combobox` and takes its other props (`required`, `filter`, `onQueryChange`, …). Renders no element. | `value` / `defaultValue` (`string[]`, default `[]`) / `onValueChange(value, details)`; `delimiters` (`[',']`: keys that add the typed text; pasted text is split on them and on new lines); `maxSelected`; `name` (each tag submits as its own value); `disabled`. |
| `TagInputField` | The box around the tags and the text input. Renders a `<div>`. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`: the height of one row); `placeholder`; `inputProps` (for the text input, such as `aria-label` when there is no `Field`); `sx`. |
| `TagInputContent` | The popup of suggestions, anchored under the field. Opens as you type. | `align` (`'start'`); `sideOffset` (6); `sx`. |
| `TagInputItem` | One suggestion, with a check while it’s a tag. Choosing it again removes it. | `value`; `label` (text to match when children aren’t plain text); `disabled`; `sx`. |
| `TagInputEmpty` | Shown while no suggestion matches. | `sx`. |

Types: `TagInputSize`, `TagInputProps`, `TagInputFieldProps`.

## Examples

```tsx
import {
  TagInput, TagInputContent, TagInputEmpty, TagInputField, TagInputItem,
} from 'nyctoui/tag-input'
import { Field, FieldDescription, FieldLabel } from 'nyctoui/field'

const labels = ['Bug', 'Feature', 'Design', 'Documentation']

<Field>
  <FieldLabel>Labels</FieldLabel>
  <TagInput defaultValue={['Bug']}>
    <TagInputField placeholder="Add a label…" />
    <TagInputContent>
      <TagInputEmpty>Press Enter to add it as a new label.</TagInputEmpty>
      {labels.map((label) => (
        <TagInputItem key={label} value={label}>{label}</TagInputItem>
      ))}
    </TagInputContent>
  </TagInput>
  <FieldDescription>Pick from the list or type your own.</FieldDescription>
</Field>
```

Typed only, split on a comma or a space. Pasting “a@x.com, b@x.com” adds
both:

```tsx
<Field>
  <FieldLabel>Invite by email</FieldLabel>
  <TagInput delimiters={[',', ' ']}>
    <TagInputField placeholder="name@example.com" />
  </TagInput>
</Field>
```

In a form, capped at four; a form reset returns to `defaultValue`:

```tsx
<form onSubmit={(event) => save(new FormData(event.currentTarget).getAll('topics'))}>
  <Field>
    <FieldLabel>Topics</FieldLabel>
    <TagInput name="topics" defaultValue={['typography']} maxSelected={4}>
      <TagInputField placeholder="Add up to four…" />
    </TagInput>
  </Field>
  <Button type="submit" variant="primary">Save</Button>
</form>
```

Without a `Field`, name the input:

```tsx
<TagInputField inputProps={{ 'aria-label': 'Tags' }} />
```

## Behavior and accessibility

- Enter adds the typed text or the highlighted suggestion; a delimiter
  adds the text too. A tag that’s already there isn’t added twice.
- Backspace in the empty input removes the last tag. ArrowLeft and
  ArrowRight move focus between tags, where Backspace removes the focused
  one. ArrowDown and ArrowUp move through suggestions; Escape closes them.
- Each tag’s × button is named “Remove <tag>”.
- On touch screens the text is 16px, so iOS doesn’t zoom.

## Styling

- `TagInputField` draws the `Input` box, one row tall at 24 / 32 / 40px,
  and wraps onto more rows as tags are added, so it lines up with a button
  beside it.
- Tags look like a neutral `Badge` with a 12px remove ×.
- The suggestion list uses the popup surface and motion of `Select`.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do give suggestions when a known set exists, and allow new ones only if
  they make sense.
- Do set `delimiters` to match what people paste (commas, spaces, new
  lines).
- Do write a placeholder that says what to add, like "Add labels…" or "Email
  addresses".
- Do set `maxSelected` when the number is limited, like five reviewers.
- Don't use it for a single value.
- Don't color each tag differently. Keep the default look so the set reads
  as one.
- Don't hide the label; people need to know what the tags are for.
