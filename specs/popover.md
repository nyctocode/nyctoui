# Popover

> A panel anchored to a button, for a short form, a picker or a few
> details: a share link, an estimate, a date.

Source: `src/components/popover.tsx`. Requires `button` (the close
button). npm: `@tabler/icons-react` (the × icon). Built on ui-sdk's
Popover (`@ui-sdk/react/popover`).

## When to use

A small interactive panel tied to one control: set an estimate, share a
link, show details behind an info icon.

Not for: a list of actions or choices (use a `Dropdown` or `Select`), a
label on hover (use a `Tooltip`), or a task that needs the user’s full
attention (use a `Dialog`).

## Good for

- A Share popover with a link and a Copy button.
- A quick filter form above a table, such as a date range and a status.
- An info icon beside a metric in a dashboard, explaining how it’s worked
  out.
- A "Snooze until" picker in an email client.

## Anatomy

```tsx
<Popover>
  <PopoverTrigger />
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle />
      <PopoverDescription />
      <PopoverCloseButton />
    </PopoverHeader>
    <PopoverFooter>
      <PopoverClose />
    </PopoverFooter>
  </PopoverContent>
</Popover>
```

## Parts and props

| Part | Renders | Props |
|---|---|---|
| `Popover` | nothing | `open` / `defaultOpen` (false) / `onOpenChange(open, details)`; `onOpenChangeComplete(open)` (after the animation); `modal` (`false` default; `true` traps focus, locks scroll and blocks the page; `'trap-focus'` keeps only the focus trap); `openOnHover` (also opens on hover, for an infotip); `delay` (ms of hover before opening). |
| `PopoverTrigger` | `<button>` | `render`: pass `<Button />` for a styled trigger. Carries `data-open` while open. |
| `PopoverContent` | `<div>` in the top layer | `side` (`'bottom'`), `align` (`'start'`), `sideOffset` (6), `alignOffset` (0), `anchor` (position against another element or a point), `initialFocus` (default: first focusable), `finalFocus` (default: the trigger), `sx`. |
| `PopoverHeader` | `<div>` | Lays out title, description and close button. `sx`. |
| `PopoverTitle` | `<h2>` | Labels the popover. `render`, `sx`. |
| `PopoverDescription` | `<p>` | Describes it to assistive technology. `render`, `sx`. |
| `PopoverFooter` | `<div>` | Actions aligned to the end. `sx`. |
| `PopoverClose` | `<button>` | Closes the popover. `render`, e.g. `<Button size="sm" />`. |
| `PopoverCloseButton` | ghost icon `Button` with × | `aria-label` (default `'Close'`), `sx`. |

## Examples

```tsx
import { Button } from 'nyctoui/button'
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from 'nyctoui/popover'

<Popover>
  <PopoverTrigger render={<Button />}>Share</PopoverTrigger>
  <PopoverContent>
    <PopoverTitle>Share issue</PopoverTitle>
    <PopoverDescription>Anyone in the workspace with the link can view it.</PopoverDescription>
  </PopoverContent>
</Popover>
```

A form that closes once saved. Escape and `PopoverClose` cancel:

```tsx
import { Field, FieldLabel } from 'nyctoui/field'
import { Input } from 'nyctoui/input'
import {
  Popover, PopoverClose, PopoverCloseButton, PopoverContent,
  PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger,
} from 'nyctoui/popover'

export function EstimatePopover() {
  const [open, setOpen] = React.useState(false)
  const [estimate, setEstimate] = React.useState('3')
  const inputRef = React.useRef<HTMLInputElement>(null)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button />}>Estimate: {estimate} points</PopoverTrigger>
      {/* Focus the field, not the close button that comes first. */}
      <PopoverContent initialFocus={() => inputRef.current}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setEstimate(String(new FormData(event.currentTarget).get('estimate')))
            setOpen(false)
          }}
        >
          <PopoverHeader>
            <PopoverTitle>Set estimate</PopoverTitle>
            <PopoverCloseButton />
          </PopoverHeader>
          <Field>
            <FieldLabel>Points</FieldLabel>
            <Input ref={inputRef} name="estimate" type="number" min={0} defaultValue={estimate} required />
          </Field>
          <PopoverFooter>
            <PopoverClose render={<Button size="sm" />}>Cancel</PopoverClose>
            <Button type="submit" size="sm" variant="primary">Save</Button>
          </PopoverFooter>
        </form>
      </PopoverContent>
    </Popover>
  )
}
```

An infotip. Unlike a tooltip, it still opens on tap and its text reaches
screen readers:

```tsx
import { IconInfoCircle } from '@tabler/icons-react'

<Popover openOnHover>
  <PopoverTrigger render={<Button iconOnly size="sm" variant="ghost" aria-label="About cycle cooldown" />}>
    <IconInfoCircle size={16} />
  </PopoverTrigger>
  <PopoverContent side="top" align="center">
    <PopoverTitle>Cycle cooldown</PopoverTitle>
    <PopoverDescription>
      A break between cycles with nothing scheduled, so the team can plan what’s next.
    </PopoverDescription>
  </PopoverContent>
</Popover>
```

## Behavior and accessibility

- Opens on click; focus moves inside. Escape or an outside click closes it
  and returns focus to the trigger. The page behind stays usable unless
  `modal`.
- `PopoverTitle` labels the popup and `PopoverDescription` describes it.
- Renders in place, in the top layer: no portal, no z-index. Placement,
  flipping and collision padding are automatic.

## Styling

- The popup surface: `bgPopover`, `borderPopover`, `shadows.popover`,
  `radii._6`. Children stack 12px apart inside 12px of padding; it sizes to
  fit them, up to 360px. Set a width through `sx`.
- Enters from `scale(0.97)` and opacity 0 on `motion.easeOutQuad`, from the
  trigger’s side; respects reduced motion.
- Content sets its own color, font and size, so it doesn’t inherit text
  styles from where it renders.
- Override with `sx`. No `className` or `style` props.

## Do and don't

- Do give every popover a `PopoverTitle`, even a short one.
- Do use `initialFocus` to land on the first field of a form.
- Do keep a popover to one small task or one piece of information.
- Do give it a clear way to close: a click outside, Escape, and a
  `PopoverClose` button when it holds a form.
- Do use `openOnHover` for an info icon, so it opens on hover and still
  opens on tap.
- Don't nest popovers, or put a long form in one; use a `Dialog`.
- Don't use a popover to pick from a list. That’s a select or a dropdown.
