# Attachment

> A file drawn as a card: its preview, name and size, with upload progress
> or an error in place of the size while it transfers.

Source: `src/components/attachment.tsx`. Requires `button` and `progress`.
npm: `@tabler/icons-react` (file and × icons). Built on ui-sdk's
`renderElement`.

## When to use

Show a file: one someone just chose in a `FileUpload`, one being uploaded,
or one already sent (a message attachment, a document on an issue).

Attachment draws a file; it doesn’t upload one. Pair it with `FileUpload`
to take files, and drive `status` and progress from your upload code.

## Good for

- Files attached to a message in a chat or email composer, each with its
  upload progress.
- Receipts on an expense report, with a thumbnail and the file size.
- Contracts and briefs on a project page, linking to the stored file.
- Files sent in a support ticket thread, after the upload finished.

## Anatomy

```tsx
<Attachment>
  <AttachmentPreview />
  <AttachmentContent>
    <AttachmentName />
    <AttachmentMeta /> or <AttachmentProgress />
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentRemove />
  </AttachmentActions>
</Attachment>
```

`AttachmentProgress` takes the place of `AttachmentMeta` at the same
height, so the card doesn’t move as an upload starts and ends.

## Parts and props

Every part takes `sx` (StyleX styles merged last).

| Part | Description | Props |
|---|---|---|
| `Attachment` | The card, a `<div>` by default. | `status`: `'idle' \| 'uploading' \| 'complete' \| 'error'` (default `'idle'`); sets `data-status`; `error` turns preview and meta red, `uploading` sets `aria-busy`. `render`: another element, such as a link to the file. |
| `AttachmentPreview` | The 32px tile at the start. Decorative. | `src` (an image in place of the icon); `children` (a 16px icon for the file’s type; default a file icon). |
| `AttachmentContent` | Stacks the name over the meta or progress. | |
| `AttachmentName` | The file name on one line, with an ellipsis. | |
| `AttachmentMeta` | Size, type or an error, in 12px text. | |
| `AttachmentProgress` | A `Progress` track and percentage on the meta line. Takes `Progress`’s props. | `value` (0–100, or `null` while unknown); `showValue` (true); `aria-label` (default `'Upload progress'`). |
| `AttachmentActions` | Buttons at the end of the card. | |
| `AttachmentRemove` | A small ghost icon `Button` with an ×. Takes `Button`’s props. | `aria-label` defaults to `'Remove'`; name it for the file (`"Remove report.pdf"`). |

Type: `AttachmentStatus`.

## Examples

Uploading, with a cancel:

```tsx
import {
  Attachment, AttachmentActions, AttachmentContent, AttachmentName,
  AttachmentPreview, AttachmentProgress, AttachmentRemove,
} from 'nyctoui/attachment'

<Attachment status="uploading">
  <AttachmentPreview />
  <AttachmentContent>
    <AttachmentName>report.pdf</AttachmentName>
    <AttachmentProgress value={62} />
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentRemove aria-label="Cancel report.pdf" onClick={cancel} />
  </AttachmentActions>
</Attachment>
```

Failed, with a retry:

```tsx
import { IconRefresh } from '@tabler/icons-react'
import { Button } from 'nyctoui/button'
import { AttachmentMeta } from 'nyctoui/attachment'

<Attachment status="error">
  <AttachmentPreview />
  <AttachmentContent>
    <AttachmentName>roadmap.key</AttachmentName>
    <AttachmentMeta>Upload failed. The file is over 50 MB.</AttachmentMeta>
  </AttachmentContent>
  <AttachmentActions>
    <Button iconOnly variant="ghost" size="sm" aria-label="Retry roadmap.key" onClick={retry}>
      <IconRefresh size={16} />
    </Button>
    <AttachmentRemove aria-label="Remove roadmap.key" />
  </AttachmentActions>
</Attachment>
```

An image thumbnail from a file someone just chose. Revoke the object URL
when the card goes away:

```tsx
function ImageAttachment({ file }: { file: File }) {
  const [url, setUrl] = React.useState<string>()
  React.useEffect(() => {
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return (
    <Attachment status="complete">
      <AttachmentPreview src={url} />
      <AttachmentContent>
        <AttachmentName>{file.name}</AttachmentName>
        <AttachmentMeta>{Math.round(file.size / 1024)} KB</AttachmentMeta>
      </AttachmentContent>
    </Attachment>
  )
}
```

The whole card as a link to the file:

```tsx
<Attachment render={<a href="/files/report.pdf" download />}>
  <AttachmentPreview />
  <AttachmentContent>
    <AttachmentName>report.pdf</AttachmentName>
    <AttachmentMeta>PDF · 1.2 MB</AttachmentMeta>
  </AttachmentContent>
</Attachment>
```

## Behavior and accessibility

- `status="uploading"` sets `aria-busy` on the card; the progress bar is a
  real `progressbar` named "Upload progress" unless you name it.
- An error is written out in `AttachmentMeta`, not shown by color alone.
- Name action buttons for their file, so a list of cards doesn’t read as
  "Remove, Remove, Remove".
- As a link (`render`), the card takes the row hover and the focus ring.

## Styling

- A card row: 32px preview tile, 14px name, 12px meta in tertiary text,
  turning red at `[data-status="error"]`.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do keep the card in place while it uploads; swap meta for progress, not
  the card for a spinner.
- Do say why an upload failed and offer a retry.
- Do pair it with File Upload for files someone just chose, and use it alone
  for files already stored.
- Do give an image an `AttachmentPreview` with a `src`, and let other files
  show their type icon.
- Don't put more than two actions on a card.
- Don't expect it to upload anything. It draws the file; your app moves the
  bytes.
- Don't leave `AttachmentRemove` without an `aria-label` that names the
  file, such as "Remove invoice.pdf", when several cards sit together.
- Don't use it for a gallery of photos. A card per file is for documents and
  a handful of images, not a camera roll.
