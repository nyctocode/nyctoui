# Copy Button

> Copies text to the clipboard and shows for a moment that it did.

Source: `src/components/copy-button.tsx`. Requires `button`. npm:
`@tabler/icons-react` (copy and check icons). Built on `Button` and
ui-sdk's `renderElement`.

## When to use

Copy an ID, a link, a command, an API key or a code sample with one press.

Not for: copying rich content, or a copy action whose result needs a long
explanation (show a toast from `onCopiedChange` instead).

## Good for

- An API key or a webhook secret on a developer settings page.
- A code sample in docs, at the corner of the block.
- An invite or share link in a team settings dialog.
- An order or tracking number on a confirmation page.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `CopyButton` | `Button` | Takes every `Button` prop (`variant`, `size`, `sx`, …). Plus a visually hidden live region. |
| `CopyButtonProps`, `CopyButtonState` | types | `CopyButtonState` is `{ copied: boolean }`. |

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| () => string` | | Text to copy, or a function that returns it when pressed. |
| `children` | `ReactNode \| ({ copied }) => ReactNode` | copy icon → check | Content, or a function of the copy state. |
| `copied` | `boolean` | | Copied state, when controlled. |
| `defaultCopied` | `boolean` | `false` | Copied state on mount, when uncontrolled. |
| `onCopiedChange` | `(copied: boolean) => void` | | `true` after a copy, `false` when the timeout runs out. |
| `onCopyError` | `(error: unknown) => void` | | The clipboard refused the write. |
| `timeout` | `number` | `1500` | How long the copied state lasts, in ms. |
| `copiedLabel` | `string` | `'Copied'` | Announced to screen readers after a copy. |
| `iconOnly` | `boolean` | `true` without children | Square button. Named “Copy” unless you pass an `aria-label`. |
| `render` | `ReactElement \| (props, { copied }) => ReactElement` | `<Button />` | Replaces the button, e.g. with a `DropdownItem`. |

## Examples

Icon only, inside an input:

```tsx
import { CopyButton } from 'nyctoui/copy-button'
import { Input, InputGroup } from 'nyctoui/input'

const url = 'https://nycto.dev/invite/7Kq2xd'

<InputGroup>
  <Input readOnly value={url} aria-label="Invite link" />
  <CopyButton value={url} variant="ghost" size="sm" aria-label="Copy invite link" />
</InputGroup>
```

With a label that changes. "Copied" is wider than "Copy", so put it where
its width can change, such as the end of a row:

```tsx
<CopyButton value="pnpm dlx some-cli init">
  {({ copied }) => (copied ? 'Copied' : 'Copy')}
</CopyButton>
```

Read the text when pressed:

```tsx
const input = React.useRef<HTMLInputElement>(null)

<InputGroup>
  <Input ref={input} defaultValue="Offline drafts" aria-label="Issue title" />
  <CopyButton value={() => input.current?.value ?? ''} variant="ghost" size="sm" aria-label="Copy title" />
</InputGroup>
```

As a menu item. Keep the menu open so the item can show that it worked:

```tsx
import { IconCheck, IconLink } from '@tabler/icons-react'
import { DropdownItem } from 'nyctoui/dropdown'

<CopyButton
  value="https://nycto.dev/issue/ENG-214"
  render={(props, { copied }) => (
    <DropdownItem
      {...props}
      closeOnSelect={false}
      icon={copied ? <IconCheck size={16} /> : <IconLink size={16} />}
    />
  )}
>
  {({ copied }) => (copied ? 'Copied' : 'Copy link')}
</CopyButton>
```

With a toast, and handling a refused write:

```tsx
import { useToast } from 'nyctoui/toast'

const toast = useToast()

<CopyButton
  value="ENG-214"
  onCopiedChange={(copied) => copied && toast.success('Issue ID copied')}
  onCopyError={() => toast.error('Couldn’t copy to the clipboard')}
>
  Copy issue ID
</CopyButton>
```

## Behavior and accessibility

- Writes with the async Clipboard API. Browsers refuse it on insecure
  origins (plain `http:` other than localhost) and in some embedded frames;
  `onCopyError` reports that.
- A polite live region says `copiedLabel` after a copy, so screen reader
  users hear it worked even when only an icon changes.
- With the default icon and no name of its own, the button is named
  “Copy”. Better, give it an `aria-label` naming what is copied (“Copy
  invite link”).
- Pressing again during the copied state copies again and restarts the
  timeout.

## Styling

- Exactly a `Button`: same variants, sizes, states and `sx`. Use `ghost`
  inside a field or toolbar.
- The default icon swaps from copy to check for `timeout` ms.

## Do and don't

- Do name what is copied in the `aria-label`.
- Do show the copied state where the user pressed, not only in a toast.
- Do put it right beside the text it copies, so it’s clear what lands on the
  clipboard.
- Do pass a function as `value` when the text must be read at the moment of
  the click, like a link that includes the current filters.
- Do handle `onCopyError`, since the clipboard can be blocked, and say so in
  a toast.
- Don't copy secrets silently; make it clear what was copied.
- Don't use it as the only way to see the value. People should be able to
  read and select the text too.
