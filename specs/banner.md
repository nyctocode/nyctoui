# Banner

> A strip across the top of a page or a view for one short notice: a
> release, a beta, a trial ending, an outage.

Source: `src/components/banner.tsx`, plus the internal helper
`src/components/tone.ts`. Requires `button` (the dismiss button). npm:
`@tabler/icons-react` (the dismiss icon). Built on ui-sdk's
`renderElement`.

## When to use

One page-level notice, first in the page, full width: "Version 2.4 is out",
"Your trial ends in 3 days", "Deploys are failing in eu-west-1".

Not for: a notice that comes and goes after an action (use a `Toast`), or
an aside next to a piece of content (use a `Callout`).

## Good for

- An outage or degraded-service notice across the top of a SaaS dashboard.
- A trial ending soon, with a link to the billing page.
- A beta notice at the top of a new section of an app.
- A read-only notice when someone opens a shared document they can’t edit.

## Anatomy

```tsx
<Banner>
  <BannerIcon />
  Text
  <BannerLink />
  <BannerClose />
</Banner>
```

## Parts and props

Every part takes `sx` (StyleX styles merged last) and the props of the
element it renders.

| Part | Renders | Props |
|---|---|---|
| `Banner` | `<div>` | `tone` (`'neutral' \| 'red' \| 'orange' \| 'yellow' \| 'green' \| 'blue'`, default `'neutral'`); `variant` (`'soft' \| 'outline'`, default `'soft'`); `align` (`'center' \| 'start'`, default `'center'`); `open` / `defaultOpen` (true) / `onOpenChange(open)`; `render` (e.g. `<aside aria-label="Announcement" />`). |
| `BannerIcon` | `<span aria-hidden>` | A slot for a 16px icon; takes the banner’s color. |
| `BannerLink` | `<a>` | An underlined link in the banner’s color. `render` for a router link. |
| `BannerClose` | `Button` (small, ghost, icon-only) | Hides the banner. `aria-label` defaults to `'Dismiss'`. Its `onClick` runs first; call `event.preventDefault()` to keep the banner open. |

Types: `BannerTone`, `BannerVariant`.

## Tones

`neutral` for announcements (a release, a beta, a feature). Hues for
status: blue information, green success, yellow and orange warnings, red an
outage or a failure. Same tints and inks as `Badge`, so a badge inside a
banner matches.

## Examples

```tsx
import { Badge } from 'nyctoui/badge'
import { Banner, BannerClose, BannerLink } from 'nyctoui/banner'

<Banner>
  <Badge variant="outline">New</Badge>
  <span>Workspaces can now share one billing plan.</span>
  <BannerLink href="/changelog">Read the changelog</BannerLink>
  <BannerClose />
</Banner>
```

With an icon and a status tone:

```tsx
import { IconAlertTriangle } from '@tabler/icons-react'
import { Banner, BannerIcon, BannerLink } from 'nyctoui/banner'

<Banner tone="yellow">
  <BannerIcon>
    <IconAlertTriangle size={16} />
  </BannerIcon>
  Scheduled maintenance on Sunday, 02:00–04:00 UTC.
  <BannerLink href="/status">Status page</BannerLink>
</Banner>
```

Above an app, lined up with the view under it:

```tsx
<Banner tone="orange" align="start">
  Your trial ends in 8 days.
  <BannerLink href="/billing">Choose a plan</BannerLink>
  <BannerClose />
</Banner>
```

Remembering a dismissal. Keep the choice in storage under the
announcement’s id, so it stays dismissed and the next announcement shows:

```tsx
import * as React from 'react'
import { Banner, BannerClose, BannerLink } from 'nyctoui/banner'

const id = 'announcement-2026-12-dark-mode'

export function Announcement() {
  const [open, setOpen] = React.useState(() => localStorage.getItem(id) !== 'dismissed')
  return (
    <Banner
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) localStorage.setItem(id, 'dismissed')
      }}
    >
      Dark mode now follows your system.
      <BannerLink href="/settings/appearance">Appearance settings</BannerLink>
      <BannerClose />
    </Banner>
  )
}
```

With server rendering, read storage in an effect instead, so the server and
the first client render agree.

## Behavior and accessibility

- Plain content, not a live region: it is on the page at load and is read
  in order. For a notice that appears after something happens, use a
  `Toast`, which is announced.
- To make it a landmark, pass `render={<aside aria-label="Announcement" />}`.
- `BannerClose` is a real button labelled "Dismiss".
- A status tone is never the only signal: say what happened in the text.

## Styling

- Full width, at least 40px tall (`controls.heightLg`), 14px text,
  balanced wrapping onto a second line on narrow screens rather than
  cutting off. Only the bottom edge has a hairline.
- With a `BannerClose`, the banner keeps equal room on both sides, so
  centered text stays centered on the page.
- `BannerLink` underlines at 40% of the text color and fully on hover, with
  the shared focus ring.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do keep it to one sentence and one link, and one banner per page.
- Do put it first in the page, above the header.
- Do pick the tone from the message: blue for news, yellow or orange for a
  warning, red for a failure, green for a confirmation.
- Do let people dismiss a release or beta notice with `BannerClose`, and
  keep an outage or a blocked account up until it is fixed.
- Do say the status in the words, not only the color or the icon; the icon
  is decoration to a screen reader.
- Don't use a banner for form errors or confirmations.
- Don't use a banner for something that just happened, like a saved change.
  That’s a toast.
- Don't stack several banners. Combine related notices into one, or show the
  most urgent and queue the rest.
- Don't use a banner for a note about one part of the page. Put a callout
  next to that part instead.
