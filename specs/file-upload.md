# File Upload

> Takes files from a drop zone, the system picker or a paste, checks them,
> and hands them to your app to upload.

Source: `src/components/file-upload.tsx`. Requires `attachment`, `button`
(and through `attachment`, `progress`). npm: `@tabler/icons-react`. Built on
ui-sdk's File Input (`@ui-sdk/react/file-input`).

## When to use

Taking files from people: avatars, documents, attachments on a message,
imports.

FileUpload holds the files and checks them; it doesn’t send them anywhere.
The drop zone is its empty state. It shows no file details of its own: draw
each file with an `Attachment`, which shows name, size, progress and errors.

## Good for

- Attaching files to a message or a support ticket.
- Uploading a profile photo or a company logo in settings.
- Importing a CSV of contacts into a CRM.
- Adding receipts to an expense report, with a drop zone.

## Anatomy

```tsx
<FileUpload>
  <FileUploadDropzone>
    <FileUploadIcon />
    <FileUploadTitle />
    <FileUploadDescription />
    <FileUploadTrigger />
  </FileUploadDropzone>
  <FileUploadList>
    <FileUploadItem>
      {/* an Attachment, with <FileUploadItemRemove /> */}
    </FileUploadItem>
  </FileUploadList>
</FileUpload>
```

## Parts and props

Every part except `FileUploadItemRemove` takes `sx`.

| Part | Description | Props |
|---|---|---|
| `FileUpload` | Root. Wraps ui-sdk’s `FileInput`; takes its props (`name`, `required`, `validate`, `directory`). Children can be a function of its state. | `multiple` (false: a new file replaces the one held); `accept` (`string \| string[]`: MIME types, wildcards, extensions such as `image/*`, `.pdf`); `maxFiles`; `maxSize` (bytes); `value` / `defaultValue` (`File[]`) / `onValueChange(value, { added, removed })`; `onReject(rejected: FileRejection[])`; `disabled`; `controller`. |
| `FileUploadDropzone` | Where files are dropped or pasted. Sets `data-dragging`, `data-drag-accept`, `data-drag-reject`; children can be a function of that state. | `variant` (`'dashed'` default, a drop area of its own; `'plain'`, shows only while files are dragged over, to wrap other content); `openOnClick` (true for dashed); `pasteTarget` (`'document' \| Element \| selector \| () => Element`: another place to take pasted files from); `target` (`'document'`: take drops anywhere on the page). |
| `FileUploadIcon` | A 32px tile above the title. Decorative. | `children` (a 16px icon; default upload arrow). |
| `FileUploadTitle` | A `<p>` saying what to do. | |
| `FileUploadDescription` | A `<p>` saying what’s accepted. | |
| `FileUploadTrigger` | A `Button` that opens the file picker. | `variant` (`'secondary'`), `size` (`'sm'`), `iconOnly`, `controller` (connects a trigger outside the root). |
| `FileUploadList` | The files, one item each, as a single Tab stop. Name it with `aria-label`. | |
| `FileUploadItem` | One file in the list. Children can be a function of `{ file, index }`. | |
| `FileUploadItemRemove` | An `AttachmentRemove` that removes its item’s file, named for the file and out of the Tab order. | |

Also exported: `createFileUploadController()` (open the picker, add or
remove files from anywhere), `formatFileSize(bytes)`, and the types
`FileUploadController`, `FileRejection`.

## Examples

With attachments. Keep an upload per file in your state and pass the files
back as a controlled `value`, so `maxFiles` counts files already there:

```tsx
import {
  Attachment, AttachmentActions, AttachmentContent, AttachmentMeta,
  AttachmentName, AttachmentPreview, AttachmentProgress,
} from 'nyctoui/attachment'
import {
  FileUpload, FileUploadDescription, FileUploadDropzone, FileUploadIcon,
  FileUploadItem, FileUploadItemRemove, FileUploadList, FileUploadTitle,
  FileUploadTrigger, formatFileSize,
} from 'nyctoui/file-upload'

type Upload = { file: File; progress: number; status: 'uploading' | 'complete' | 'error' }

export function Uploader() {
  const [uploads, setUploads] = React.useState<Array<Upload>>([])
  return (
    <FileUpload
      multiple
      maxFiles={6}
      maxSize={10_000_000}
      value={uploads.map((upload) => upload.file)}
      onValueChange={(_, { added, removed }) => {
        setUploads((current) => [
          ...current.filter((upload) => !removed.includes(upload.file)),
          ...added.map((file) => ({ file, progress: 0, status: 'uploading' as const })),
        ])
        added.forEach(startUpload) // your code: update progress and status as it runs
      }}
    >
      <FileUploadDropzone>
        <FileUploadIcon />
        <FileUploadTitle>Drop files here or click to browse</FileUploadTitle>
        <FileUploadDescription>Up to 6 files, 10 MB each</FileUploadDescription>
        <FileUploadTrigger>Choose files</FileUploadTrigger>
      </FileUploadDropzone>
      <FileUploadList aria-label="Uploads">
        <FileUploadItem>
          {({ file }) => {
            const upload = uploads.find((entry) => entry.file === file)
            if (!upload) return null
            return (
              <Attachment status={upload.status}>
                <AttachmentPreview />
                <AttachmentContent>
                  <AttachmentName>{file.name}</AttachmentName>
                  {upload.status === 'uploading' ? (
                    <AttachmentProgress value={Math.round(upload.progress)} />
                  ) : (
                    <AttachmentMeta>
                      {upload.status === 'error' ? 'Upload failed. Check your connection.' : formatFileSize(file.size)}
                    </AttachmentMeta>
                  )}
                </AttachmentContent>
                <AttachmentActions>
                  <FileUploadItemRemove />
                </AttachmentActions>
              </Attachment>
            )
          }}
        </FileUploadItem>
      </FileUploadList>
    </FileUpload>
  )
}
```

Validation. Rejected files never join the value; show them from
`onReject`. The drop zone’s function children get the drag state:

```tsx
<FileUpload accept={['image/*']} maxSize={5_000_000} onReject={(rejected) => setRejected(rejected)}>
  <FileUploadDropzone>
    {(state) => (
      <>
        <FileUploadIcon />
        <FileUploadTitle>{state.dragReject ? 'Only images up to 5 MB' : 'Drop an image'}</FileUploadTitle>
        <FileUploadTrigger>Choose image</FileUploadTrigger>
      </>
    )}
  </FileUploadDropzone>
</FileUpload>
```

A message composer: the `plain` zone wraps the composer and only appears
while files are dragged over; pasted files attach, pasted text stays text:

```tsx
<FileUpload multiple value={files} onValueChange={setFiles}>
  <FileUploadDropzone variant="plain" pasteTarget={() => textareaRef.current!}>
    <Textarea ref={textareaRef} aria-label="Message" />
  </FileUploadDropzone>
</FileUpload>
```

A button alone; without `multiple`, a new file replaces the one held:

```tsx
<FileUpload accept="image/*" onValueChange={([file]) => setAvatar(file)}>
  <FileUploadTrigger>Upload avatar</FileUploadTrigger>
</FileUpload>
```

## Behavior and accessibility

- `accept`, `maxFiles` and `maxSize` check every file, however it arrives
  (drop, picker or paste). Rejections and removals are announced.
- Keep a `FileUploadTrigger` inside every drop zone: dragging isn’t
  available to keyboard and many touch users.
- The list is one Tab stop; arrow keys move between files and Delete
  removes one.
- Disabled: ignores drops and pastes, and the trigger can’t be focused.

## Styling

- `dashed`: a dashed hairline drop area that tints while files are over it
  (`[data-drag-accept]`) and turns red for files it won’t take
  (`[data-drag-reject]`).
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do say what’s accepted in `FileUploadDescription`.
- Do show rejected files with the reason, as `Attachment status="error"`.
- Do set `accept` to the file types that work, so the system picker shows
  only those.
- Do set `maxSize` and `maxFiles`, and say the limits in
  `FileUploadDescription`.
- Do show each chosen file as an attachment with its progress and a remove
  button.
- Don't upload inside `onValueChange` without showing progress.
- Don't leave out the drop zone when there’s room for it. Dragging files in
  is what people try first.
- Don't use it for one short text value. An input is enough.
