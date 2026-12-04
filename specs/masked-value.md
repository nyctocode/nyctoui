# Masked Value

> A secret drawn with most of it hidden, such as an API key, a token or a
> card number, from the parts the client is allowed to have.

Source: `src/components/masked-value.tsx`. Requires no other NyctoUI
component. npm: none beyond the setup packages. Renders through ui-sdk's
`renderElement` (`@ui-sdk/react/primitive`), so it takes `render`.

## When to use

Showing which key, token or card something is without showing the secret:
a list of API keys, a card on file, a webhook signing secret, a toast that
says which key was revoked.

Not for: a field people type a secret into (use `PasswordInput`).

## Good for

- API keys and tokens in a developer settings table, showing only the
  prefix.
- A saved card on a billing page, showing the last four digits.
- A bank account or IBAN in a payouts screen.
- A webhook signing secret after it was created.

## The secret never reaches the browser

The server sends only what may be shown (a key’s prefix, a card’s last
four digits), and `MaskedValue` draws the mask between `start` and `end`.
The mask’s length is a picture, not the secret’s real length. To reveal,
ask the server for the full value, render it with `maskLength={0}` so it
keeps the same face, and drop it again on hide.

## Props

`MaskedValue` renders a `<span>` with `data-variant`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `start` | `string` | | Readable characters before the mask, such as a key’s prefix. |
| `end` | `string` | | Readable characters after the mask, such as the last four digits. |
| `variant` | `'code' \| 'card'` | `'code'` | `code` is monospace; `card` uses the text face with tabular digits, 12 mask characters and groups of four. |
| `maskLength` | `number` | 8, or 12 for `card` | How many mask characters to draw. |
| `maskChar` | `string` | `'•'` | Drawn for each hidden character. |
| `groupSize` | `number` | 4 for `card`, else 0 | Splits the whole text into groups of this many characters, from the start. 0 turns it off. |
| `groupSeparator` | `string` | `' '` | Placed between groups. |
| `maskLabel` | `string` | `'hidden'` | Read by screen readers in place of the mask characters. |
| `render` | `ReactElement \| (props) => ReactElement` | | Replaces the span. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

Also exported:

- `maskValue(options)`: the same options, returned as a plain string, for
  a toast, a title or a log line.
- `maskRuns(options)`: the text as `{ text, masked }` runs, to draw it some
  other way.
- Types: `MaskedValueVariant`, `MaskOptions`, `MaskRun`, `MaskedValueProps`.

## Examples

```tsx
import { MaskedValue } from 'nyctoui/masked-value'

<MaskedValue end="d8af" />                    // ••••••••d8af
<MaskedValue start="sk_live_" />              // sk_live_••••••••
<MaskedValue start="sk_" end="d8af" />        // sk_••••••••d8af
<MaskedValue end="4242" variant="card" />     // •••• •••• •••• 4242
```

Groups:

```tsx
<MaskedValue start="DE89" end="3000" maskLength={12} groupSize={4} />
<MaskedValue start="NYC7Q" end="4XK2P" maskLength={10} groupSize={5} groupSeparator="-" />
```

Choose a `maskLength` that makes the total a multiple of the group size,
or the last group comes up short.

Reveal and copy beside it, in an `InputGroup`. The full key arrives only
on request:

```tsx
import { InputGroup } from 'nyctoui/input'
import { Button } from 'nyctoui/button'
import { CopyButton } from 'nyctoui/copy-button'
import { IconEye, IconEyeOff } from '@tabler/icons-react'

const [secret, setSecret] = React.useState<string | null>(null)

<InputGroup>
  {secret
    ? <MaskedValue start={secret} maskLength={0} />
    : <MaskedValue start={key.prefix} end={key.last4} />}
  <Button
    variant="ghost" size="sm" iconOnly
    aria-label="Show secret key" aria-pressed={secret !== null}
    onClick={async () => setSecret(secret ? null : await revealKey(key.id))}
  >
    {secret ? <IconEyeOff size={16} /> : <IconEye size={16} />}
  </Button>
  <CopyButton value={secret ?? ''} disabled={!secret} variant="ghost" size="sm" aria-label="Copy secret key" />
</InputGroup>
```

As a string:

```tsx
import { maskValue } from 'nyctoui/masked-value'

toast.success(`Revoked ${maskValue({ start: 'sk_live_', end: 'd8af', maskLength: 4 })}`)
```

## Behavior and accessibility

- Text only, so it sits in a sentence, a table cell or a title.
- The mask characters are `aria-hidden`; screen readers read `maskLabel`
  in their place, so `sk_••••••••d8af` reads as “sk_ hidden d8af”.
- The mask can’t be selected, so copying the text never copies bullets.

## Styling

- 14px, one line (`white-space: pre`); takes the weight and color around
  it, so a card number in a medium title stays medium.
- The mask is tertiary text so the readable characters carry the eye.
- Override with `sx`. No `className` or `style` props.

## Do and don't

- Do send only the readable parts from the server.
- Do drop a revealed secret from state when it’s hidden again.
- Do set `maskLabel` so screen readers hear something useful, such as "key
  ending d8af".
- Do put a copy button beside it only when the full value is safe to hand
  over, such as just after creation.
- Don't compute the mask from the real secret on the client.
- Don't load the whole secret into the page and mask it with CSS. Anyone can
  read it in the page source.
- Don't make the mask’s length match the secret’s. It should be a picture,
  not a hint.
