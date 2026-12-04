# Dialog

> A modal window over a dimmed page, for a short form, a long read or a
> decision. `AlertDialog` is the same window for a confirmation.

Source: `src/components/dialog.tsx`, plus the internal helper
`src/components/dialog-layout.ts` (header, body and footer styles shared
with `Drawer`). Requires `button`. npm: `@tabler/icons-react` (the ×).
Built on ui-sdk's Dialog and Alert Dialog.

## When to use

- `Dialog`: a task that needs full attention before going back to the page:
  rename a project, invite people, read terms.
- `AlertDialog`: a decision that must be made on purpose, usually before
  something destructive.

Not for: a short form tied to a button (use a `Popover`), details beside a
list (use a `Drawer`), or a confirmation of something that already
happened (use a `Toast`).

## Good for

- Confirming "Delete workspace" in an admin tool, with an alert dialog.
- Creating a new project or inviting a teammate from a short form.
- Reading terms or release notes without leaving the page.
- Editing one record’s details from a table in a CRM.

## Anatomy

```tsx
<Dialog>
  <DialogTrigger />
  <DialogContent>
    <DialogHeader>
      <DialogTitle />
      <DialogCloseButton />
      <DialogDescription />
    </DialogHeader>
    <DialogBody />
    <DialogFooter>
      <DialogClose />
    </DialogFooter>
  </DialogContent>
</Dialog>
```

`AlertDialog` and `AlertDialogTrigger` replace the first two; the content
parts are the same.

## Parts and props

| Part | Renders | Props |
|---|---|---|
| `Dialog` | nothing | `open` / `defaultOpen` (false) / `onOpenChange(open, details)`; `onOpenChangeComplete(open)`; `modal` (`true` default: traps focus, locks scroll, blocks the page; `'trap-focus'` keeps only the trap); `disablePointerDismissal` (keeps it open on a backdrop click). |
| `AlertDialog` | nothing | As `Dialog`, announced as an alert, and ignores backdrop clicks. |
| `DialogTrigger`, `AlertDialogTrigger` | `<button>` | `render`, e.g. `<Button />`. |
| `DialogContent` | `<div>` in the top layer, with the backdrop | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`: max width 440, 560 or 800px); `initialFocus`; `finalFocus`; `sx`. |
| `DialogHeader` | `<div>` | Lays out title, description and close button. `sx`. |
| `DialogTitle` | `<h2>` | Names the dialog. `render`, `sx`. |
| `DialogDescription` | `<p>` | Describes it to assistive technology. `render`, `sx`. |
| `DialogBody` | `<div>` | The scrolling content between hairlines. `sx`. |
| `DialogFooter` | `<div>` | Actions aligned to the end. `sx`. |
| `DialogClose` | `<button>` | Closes the dialog. `render`, e.g. `<Button />`. |
| `DialogCloseButton` | ghost icon `Button` with × | `aria-label` (default `'Close'`), `sx`. |

Types: `DialogProps`, `AlertDialogProps`, `DialogSize`,
`DialogContentProps`.

## Examples

A form. Wrap the parts in a `<form>` so Enter submits, and close from
`onSubmit`:

```tsx
import { Button } from 'nyctoui/button'
import {
  Dialog, DialogBody, DialogClose, DialogCloseButton, DialogContent,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from 'nyctoui/dialog'
import { Field, FieldLabel } from 'nyctoui/field'
import { Input } from 'nyctoui/input'

export function RenameProject({ name, rename }: { name: string; rename: (next: string) => void }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Rename project</DialogTrigger>
      <DialogContent size="sm">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            rename(String(new FormData(event.currentTarget).get('name')))
            setOpen(false)
          }}
        >
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input name="name" defaultValue={name} required />
            </Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <Button type="submit" variant="primary">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

A confirmation. Skip the close button and the body: a title that asks the
question, a line on what happens next, and two buttons:

```tsx
import { AlertDialog, AlertDialogTrigger, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from 'nyctoui/dialog'

<AlertDialog>
  <AlertDialogTrigger render={<Button variant="danger" />}>Delete document</AlertDialogTrigger>
  <DialogContent size="sm">
    <DialogHeader>
      <DialogTitle>Delete “Q3 roadmap”?</DialogTitle>
      <DialogDescription>
        Deleted documents stay in Recently deleted for 30 days, then they’re gone for good.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose render={<Button />}>Cancel</DialogClose>
      <DialogClose render={<Button variant="danger" />} onClick={deleteDocument}>Delete</DialogClose>
    </DialogFooter>
  </DialogContent>
</AlertDialog>
```

Opened from a menu, with no trigger: control `open` and set it from the
item. Focus returns to the menu’s button on close.

```tsx
const [open, setOpen] = React.useState(false)

<Dropdown>
  <DropdownTrigger render={<Button />}>Project</DropdownTrigger>
  <DropdownContent>
    <DropdownItem onClick={() => setOpen(true)}>Rename…</DropdownItem>
  </DropdownContent>
</Dropdown>
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent size="sm">…</DialogContent>
</Dialog>
```

## Behavior and accessibility

- Focus moves into the dialog on open (the first focusable element, or
  `initialFocus`) and back to the trigger on close. Tab is trapped inside;
  the page behind is inert and doesn’t scroll.
- Escape and a backdrop click close a `Dialog`; an `AlertDialog` closes
  only from its buttons or Escape.
- `DialogTitle` names it; `DialogDescription` describes it. Every dialog
  needs a title and a way to close it from inside.
- A dialog opened from inside another stacks on top, and the one behind
  steps back a little.
- Renders in place, in the top layer: no portal, no z-index. A select or
  menu opened inside it appears above it.

## Styling

- The dialog surface with `shadows.dialog` over `bgOverlay`. It opens in the
  upper part of the screen, so dialogs of any height start at the same
  place; on a narrow screen it fills the width less a 16px gutter, and its
  height stays within `100dvh`.
- When content is taller than the screen, only `DialogBody` scrolls; header
  and footer stay in view.
- Enters from `scale(0.97)` and opacity 0 on `motion.easeOutQuad`, exits
  faster; reduced motion keeps only the fade.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do phrase an alert’s title as the question and its buttons as the
  outcomes ("Delete", not "OK").
- Do put the primary action last in the footer.
- Do give every dialog a `DialogTitle` that says what it’s for, like "Invite
  teammates".
- Do use an `AlertDialog` for destructive actions, and label the button with
  what happens: "Delete project", not "OK".
- Do say what will happen in the description of a confirmation, so people
  know the cost before they agree.
- Do set `disablePointerDismissal` on a form, so a stray click outside
  doesn’t throw away what was typed.
- Do keep the dialog open until the action finishes, with the button in its
  `loading` state, then close it.
- Don't open a dialog on page load or stack more than two.
- Don't open a dialog for a message that could be a toast or a line on the
  page.
- Don't grow a dialog into a whole page of content. If it needs to scroll a
  lot, give it its own page.
