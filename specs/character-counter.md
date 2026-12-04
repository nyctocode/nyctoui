# Character Counter

> Counts the characters or words in a field and shows them against a
> limit, turning to a warning near it and an error past it.

Source: `src/components/character-counter.tsx`. Requires `field` (it reads
the field’s live text). npm: none beyond the setup packages. Built on
ui-sdk's Field description part.

## When to use

A text field with a limit people should see: a title, a status message, a
bio, a commit subject, a word-limited summary.

Not for: a hard limit nobody needs to see (a native `maxLength` alone is
enough).

## Good for

- A post composer in a social app, counting toward the character limit.
- A bio or profile description field with a word limit.
- A product description in a marketplace listing form.
- An SMS or push notification editor in a marketing tool, where length
  decides the cost.

## Parts and props

| Export | Description |
|---|---|
| `CharacterCounter` | Renders the count as the field’s `FieldDescription`, plus a hidden live region beside it. |
| `countCharacters(text)` | Counts what a person sees as characters: an emoji or an accented letter is one. For checking a value before submit. |
| `countWords(text)` | Counts words as `mode="words"` does. |
| `CharacterCounterMode`, `CharacterCounterStatus`, `CharacterCounterState` | types |

### CharacterCounter

| Prop | Type | Default | Description |
|---|---|---|---|
| `max` | `number` | | The limit. Without one the counter shows the count alone. |
| `mode` | `'characters' \| 'words'` | `'characters'` | What to count. |
| `warnAt` | `number` | `ceil(max × 0.9)` | Count at which it turns to a warning. |
| `value` | `string` | | Text to count. Read from the field’s control when left out. |
| `children` | `(state) => ReactNode` | | Replaces the visible text. `state` holds `count`, `max`, `remaining`, `mode` and `status` (`'within' \| 'warning' \| 'exceeded'`). |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

Data attributes: `[data-warning]` (count reached `warnAt`),
`[data-exceeded]` (past `max`), `[data-disabled]` (field disabled).

## Examples

```tsx
import { CharacterCounter } from 'nyctoui/character-counter'
import { Field, FieldDescription, FieldLabel } from 'nyctoui/field'
import { Input } from 'nyctoui/input'

<Field>
  <FieldLabel>Issue title</FieldLabel>
  <Input defaultValue="Sync cycle dates with the team calendar" />
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
    <FieldDescription>Shown in lists and notifications.</FieldDescription>
    <CharacterCounter max={60} />
  </div>
</Field>
```

Words, in a textarea:

```tsx
import { Textarea } from 'nyctoui/textarea'

<Field>
  <FieldLabel>Project summary</FieldLabel>
  <Textarea autoResize rows={2} />
  <CharacterCounter mode="words" max={30} />
</Field>
```

Over the limit, with an error saying what to do:

```tsx
import { Field, FieldError, FieldLabel } from 'nyctoui/field'

<Field>
  <FieldLabel>Status message</FieldLabel>
  <Input />
  <FieldError match>Shorten the message to send it.</FieldError>
  <CharacterCounter max={40} />
</Field>
```

A hard stop at the limit: give the control `maxLength` and the counter the
same number.

```tsx
const LIMIT = 32

<Field>
  <FieldLabel>Label name</FieldLabel>
  <Input maxLength={LIMIT} />
  <CharacterCounter max={LIMIT} />
</Field>
```

Custom visible text (screen readers keep the built-in sentence):

```tsx
<CharacterCounter max={72}>
  {({ remaining = 0 }) => (remaining < 0 ? `${-remaining} too many` : `${remaining} left`)}
</CharacterCounter>
```

Outside a `Field`, pass the text and link the counter yourself:

```tsx
<Input aria-label="Title" aria-describedby="title-count" value={title} onValueChange={setTitle} />
<CharacterCounter id="title-count" value={title} max={60} />
```

## Behavior and accessibility

- Reads the field’s control as the user types, controlled or not, and
  values set from code too; it needs no `value` inside a `Field`.
- Text may run past `max`, so people can paste and then trim. Past it, the
  counter marks the field invalid: the control turns red, gets
  `aria-invalid`, and a `FieldError match` shows.
- With a native `maxLength` on the control, the counter counts UTF-16 code
  units as the browser does (an emoji such as 🚀 is two), so it never shows
  room the browser won’t allow; it stays at the warning at the limit and
  the field never turns invalid.
- It is one of the field’s descriptions, so screen readers read it with the
  control on focus, as a sentence ("12 characters left of 60").
- A polite live region announces the count after a one-second pause in
  typing, only near or past the limit or when it comes back under. Changes
  from code are not announced.
- Words are runs of text between spaces holding a letter or number, so
  "keyboard-first" is one; scripts written without spaces are split by the
  browser’s dictionary.

## Styling

- 12px tertiary text with tabular numbers; orange ink at the warning, red at
  the limit; dims with the label in a disabled field.
- Override with `sx`, merged last. No `className` or `style` props.

## Do and don't

- Do put it on the same row as the description, at the end.
- Do keep `max` and any `maxLength` in one constant so they can’t drift.
- Do put it inside the `Field` of the control it counts, so it reads the
  field as people type.
- Do set `warnAt` so the counter turns before the limit, while there’s still
  room to edit.
- Do count words with `mode` when the limit is in words, as for an abstract
  or an essay answer.
- Do let text run past `max` and show the error, so people can paste and
  then trim.
- Don't show a counter on fields without a real limit unless the count
  itself is useful.
- Don't cut people off at the limit with `maxLength` and a counter that
  never warns them.
