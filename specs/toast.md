# Toast

> A brief notice that stacks in a corner of the screen, fans out on hover
> and swipes away.

Source: `src/components/toast.tsx`. Requires `Button` (`button.tsx`).
npm: `@tabler/icons-react` (type glyphs, spinner, ×). Built on ui-sdk's
Toast (`@ui-sdk/react/toast`).

## When to use

Confirming something that happened away from where the person is looking,
or that they may want to undo: “Issue created”, “Copied”, “3 files
deleted · Undo”, a background export that finished or failed.

Not for: errors in a form (show them next to the field with `Field`),
something people must act on before continuing (use `Dialog`), or a
lasting state of a page (use `Banner` or `Callout`).

## Good for

- "Message sent" after sending an email.
- "Moved to trash" with an Undo action in a file manager.
- An export that runs in the background, from loading to done.
- A failed sync in a notes app, with a Retry action.

## Setup

Put one `Toaster` near the root of the app to draw the stack:

```tsx
import { Toaster } from 'nyctoui/toast'

<>
  <App />
  <Toaster />
</>
```

Then show toasts from any component with `useToast()`, or from any module
with `toast`.

## Anatomy

`Toaster` lays out each toast from these parts; pass it a render function
to compose your own:

```tsx
<Toaster>
  {(toast) => (
    <Toast>
      <ToastIcon />
      <ToastTitle />
      <ToastDescription />
      <ToastAction />
      <ToastCloseButton />
    </Toast>
  )}
</Toaster>
```

## API

### Showing toasts

`useToast()` returns the nearest provider’s queue; `toast` is the app’s.
Both have:

| Method | Signature | Description |
|---|---|---|
| `toast` | `(title \| options, options?) => string` | Shows a toast and returns its id. An id that is still showing updates that toast instead. |
| `success`, `error`, `warning`, `info`, `loading` | `(title, options?) => string` | The same, with the type set. |
| `update` | `(id, options) => boolean` | Changes a toast’s options while it shows. |
| `dismiss` | `(id?) => void` | Closes one toast, or all of them without an id. |
| `promise` | `(promise, { loading, success, error }) => string` | A loading toast that turns into a success or an error when the promise settles. Each state takes a string, options, or a function of the result. |

### Toast options

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `ReactNode` | | The headline. |
| `description` | `ReactNode` | | The message under the title, or on its own. |
| `type` | `'default' \| 'success' \| 'error' \| 'warning' \| 'info' \| 'loading'` | `'default'` | Picks the icon. A loading toast stays until it is updated. |
| `action` | `{ label, onAction?, href?, dismiss? }` | | The action button. Closes the toast unless `dismiss` is false. |
| `duration` | `number` | `5000` | Milliseconds before it closes. `Infinity` keeps it open. |
| `priority` | `'polite' \| 'assertive'` | | How screen readers announce it. Errors are assertive. |
| `id` | `string` | | Names the toast; the same id again updates it in place. |
| `data` | `unknown` | | Your own values, read in a custom layout. |
| `onDismiss` | `(details) => void` | | Called when the toast closes, with why. |

### Parts

Every rendered part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Toaster` | The stack: a `<section>` landmark in the top layer. | `position` (`'top-left' \| 'top-center' \| 'top-right' \| 'bottom-left' \| 'bottom-center' \| 'bottom-right'`, default `'bottom-right'`); `maxVisible` (3); `expanded` (`false`: keeps the stack fanned out); `children` (`(toast: ToastObject) => ReactNode`). |
| `ToastProvider` | Gives the `Toaster` and `useToast` inside it a queue of their own. Renders no element. | `toaster` (from `createToaster()`; a new one by default). |
| `Toast` | One toast, an `<li>` holding the parts in a row. Swipes away toward the stack’s edge. | |
| `ToastIcon` | The type’s glyph, tinted to match; nothing without a known type or children. | `children` (your own glyph, such as an avatar). |
| `ToastTitle`, `ToastDescription` | The toast’s title and description; nothing without one. | `render`. |
| `ToastAction` | A small `Button` driven by the toast’s `action`; nothing without one. | `variant` (`'secondary'`). |
| `ToastClose` | Closes the toast. A plain `<button>`. | `render`. |
| `ToastCloseButton` | A ghost icon button with an ×, shown on hover or focus. | `aria-label` (default `'Dismiss'`). |

Also exported: `createToaster` and the types `ToasterQueue`, `ToastObject`,
`ToastType`, `ToastPosition`, `ToastProviderProps`, `ToasterProps`,
`ToastProps`, `ToastActionProps`.

## Examples

```tsx
import { useToast } from 'nyctoui/toast'

const toast = useToast()

toast.success('Issue created', {
  description: 'ENG-214 Offline drafts was added to Backlog.',
})
```

Undo:

```tsx
toast('3 issues deleted', {
  action: { label: 'Undo', onAction: () => restore(ids) },
})
```

A promise:

```tsx
toast.promise(exportCsv(), {
  loading: 'Exporting…',
  success: (file) => `Exported ${file.rows} rows`,
  error: 'Export failed',
})
```

One persistent toast, however often it is triggered:

```tsx
toast.error('You’re offline', {
  id: 'offline',
  duration: Infinity,
  description: 'Changes will sync when you reconnect.',
})
```

Outside React:

```tsx
// api.ts
import { toast } from 'nyctoui/toast'

toast.error('Request failed')
```

A custom layout for one stack, reading `data`:

```tsx
import { Toast, ToastCloseButton, ToastDescription, ToastIcon, ToastProvider, ToastTitle, Toaster } from 'nyctoui/toast'

<ToastProvider>
  <Mentions />
  <Toaster position="top-right">
    {(toast) => (
      <Toast>
        <ToastIcon><Avatar initials={(toast.data as { initials: string }).initials} /></ToastIcon>
        <ToastTitle />
        <ToastDescription />
        <ToastCloseButton />
      </Toast>
    )}
  </Toaster>
</ToastProvider>
```

## Behavior and accessibility

- Up to three toasts show at once. The newest sits in front and older ones
  tuck behind it; hovering or focusing the stack fans them out and pauses
  their timers.
- A toast closes after five seconds, when swiped toward its edge, or from
  the × that appears on hover or focus.
- F6 moves keyboard focus into the stack. Toasts are announced in a live
  region; errors are announced at once (`assertive`), the rest when the
  screen reader is idle.
- Don’t rely on a toast alone for something people must read: it goes
  away.

## Styling

- The popup surface, `fontSizes.small` titles and tertiary descriptions.
  Type icons are tinted with the status colors.
- Toasts enter from their edge and respect reduced motion.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do keep the title to a few words and the description to one sentence.
- Do give destructive actions an Undo instead of a confirmation, where you
  can.
- Do keep the message short: what happened, in a few words, like "Changes
  saved".
- Do add an Undo `action` for actions that can be reversed, and give it a
  longer `duration` so there’s time to use it.
- Do use `promise` for work that takes a moment, so one toast goes from
  loading to done or failed.
- Don't show more than one toast for one action; use `id` or `update`.
- Don't use a toast for an error that blocks people. Show it on the page,
  where it stays.
- Don't show form validation errors in a toast. Put them on the fields.
- Don't put long text in a toast. It closes on its own before people finish
  reading.
