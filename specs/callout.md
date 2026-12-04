# Callout

> A boxed aside inside the content, for a tip, a note or a warning that
> should stand apart from the text around it.

Source: `src/components/callout.tsx`, plus the internal helper
`src/components/tone.ts`. Requires no other NyctoUI component. npm: none
beyond the setup packages. Built on ui-sdk's `renderElement`.

## When to use

A note next to what it is about: a tip in a help article, a warning above a
destructive setting, a requirement before a setup step.

Not for: a notice about the whole page (use a `Banner`), something that
just happened (use a `Toast`), or words quoted from someone (use a
`Blockquote`).

## Good for

- A warning in a docs page before a command that deletes data.
- A tip in a help center article, beside the step it’s about.
- A note in a settings page explaining what a change affects.
- A heads-up in an onboarding guide that a step needs admin rights.

## Anatomy

```tsx
<Callout>
  <CalloutIcon />
  <CalloutTitle />
  <CalloutDescription />
</Callout>
```

Every part but the description is optional. The icon gets its own column,
level with the first line; title and description stack beside it.

## Parts and props

Every part takes `sx` (StyleX styles merged last) and the props of the
element it renders.

| Part | Renders | Props |
|---|---|---|
| `Callout` | `<div role="note">` | `tone` (`'neutral' \| 'red' \| 'orange' \| 'yellow' \| 'green' \| 'blue'`, default `'neutral'`), `variant` (`'soft' \| 'outline'`, default `'soft'`), `render` (another element, such as `<aside />`). |
| `CalloutIcon` | `<span aria-hidden>` | A slot for a 16px icon. |
| `CalloutTitle` | `<div>` | Medium weight. A `<div>`, not a heading, so callouts don’t crowd the page outline. |
| `CalloutDescription` | `<div>` | The body: takes paragraphs, lists and inline code. |

Types: `CalloutTone`, `CalloutVariant`.

## Tones

`neutral` for tips and asides. Hues are for status: blue information, green
success, yellow and orange warnings, red something that can’t be undone.
The same tones as `Badge` and `Banner`.

## Examples

```tsx
import { IconInfoCircle } from '@tabler/icons-react'
import { Callout, CalloutDescription, CalloutIcon, CalloutTitle } from 'nyctoui/callout'

<Callout tone="blue">
  <CalloutIcon>
    <IconInfoCircle size={16} />
  </CalloutIcon>
  <CalloutTitle>Exports run overnight</CalloutTitle>
  <CalloutDescription>
    Large workspaces are exported between 01:00 and 05:00 in your time zone.
    We’ll email you a link when the file is ready.
  </CalloutDescription>
</Callout>
```

A warning with no title:

```tsx
import { IconAlertTriangle } from '@tabler/icons-react'

<Callout tone="orange">
  <CalloutIcon><IconAlertTriangle size={16} /></CalloutIcon>
  <CalloutDescription>Changing the region restarts every service.</CalloutDescription>
</Callout>
```

Outline, for one that sits back further or on a tinted surface:

```tsx
<Callout variant="outline">
  <CalloutTitle>Before you start</CalloutTitle>
  <CalloutDescription>
    You’ll need an admin role in the workspace you’re connecting.
  </CalloutDescription>
</Callout>
```

Longer content: the description is a `<div>`. Reset the margins of
paragraphs and lists you put inside it; the callout spaces itself.

## Behavior and accessibility

- `role="note"` marks it as an aside. It isn’t a live region, so it is read
  in order with the page; for an announcement, use a `Toast`.
- The icon is hidden from assistive technology. Color never carries the
  meaning alone: write "This can’t be undone", not only red.
- Render a heading inside the callout if it should be one in the outline.

## Styling

- 14px text at a reading line height, `radii._5` corners, a tinted fill
  (`soft`) or a hairline border (`outline`). With an icon it lays out as
  two grid columns.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do keep one callout per screen; a page of them reads as noise.
- Do use `neutral` for tips; save hues for status.
- Do place it right next to the text or the control it is about.
- Do match the tone to the message: `neutral` or blue for a note, yellow or
  orange for a caution, red for something destructive.
- Do give it a short `CalloutTitle` when the description runs past a couple
  of lines, so people can skim it.
- Don't put the only copy of a critical instruction in a callout far from
  the control it concerns.
- Don't use a callout for a notice about the whole page or app; that’s a
  banner above the content.
- Don't use it to quote someone. That’s a blockquote.
