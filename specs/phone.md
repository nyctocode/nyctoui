# Phone

> A phone drawn to scale, for showing a mobile screen built from real
> components.

Source: `src/components/phone.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Uses the `device` tokens in
`tokens.stylex.ts` (measured screen points and safe areas).

## When to use

Showing how a screen looks on a phone, on a landing page, in docs or in a
design review, built from the same components the app uses.

Not for: testing a real mobile layout (use a device or the browser’s
device mode), or decoration with no real screen in it.

## Good for

- A landing page showing a mobile app built from real components.
- Docs or a design review showing how a screen looks on a phone.
- A preview of a mobile email or a push notification in a marketing tool.
- An onboarding tour that walks through a mobile flow step by step.

## Anatomy

```tsx
<Phone>
  <PhoneStatusBar />
  <PhoneContent />
</Phone>
```

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Phone` | The device. Renders a `<div>`; children go on the screen. | `appearance` (`'light' \| 'dark'`: the screen’s `color-scheme`; follows the page when left out); `screenRef` (the screen element, for measuring or placing UI of your own on it); `sx` (set `width` here to scale the phone). |
| `PhoneStatusBar` | Clock, signal, Wi-Fi and battery beside the island; floats over the top of the screen. | `time` (`'9:41'`). |
| `PhoneContent` | A full-screen scroller padded by the safe areas. | |

Types: `PhoneProps`, `PhoneStatusBarProps`, `PhoneContentProps`.

## Examples

```tsx
import * as stylex from '@stylexjs/stylex'
import { Phone, PhoneContent, PhoneStatusBar } from 'nyctoui/phone'

const styles = stylex.create({ phone: { width: 320 } })

<Phone sx={styles.phone}>
  <PhoneStatusBar />
  <PhoneContent>
    <Panel>…</Panel>
  </PhoneContent>
</Phone>
```

A dark screen on a light page:

```tsx
<Phone appearance="dark">…</Phone>
```

A bar pinned to the bottom of the screen, clear of the home indicator:

```tsx
import { device, sizes } from 'nyctoui/tokens.stylex'

const styles = stylex.create({
  bar: {
    position: 'absolute',
    insetInline: sizes._8,
    bottom: device.safeBottom,
  },
})

<Phone>
  <PhoneStatusBar />
  <PhoneContent>…</PhoneContent>
  <div {...stylex.props(styles.bar)}>
    <Button variant="primary">Continue</Button>
  </div>
</Phone>
```

With the `Keyboard` docked to the bottom edge, as the system keyboard is:

```tsx
<Phone>
  <PhoneStatusBar />
  <PhoneContent>
    <Input inputMode="none" aria-label="Message" />
  </PhoneContent>
  <Keyboard device="phone" />
</Phone>
```

## Behavior and accessibility

- The screen is 402 × 874 points, and children lay out at one CSS pixel
  per point, as a page does in the phone’s browser. The phone draws at
  life size (434 points wide) and never wider than its parent; give it a
  width and the whole device scales, content included.
- `PhoneContent` scrolls under the status bar, padded by the 62-point top
  and 34-point bottom safe areas.
- Popups (`Drawer`, `Dialog`, `Popover`) open in the browser’s top layer,
  over the whole window, not inside the phone. Draw on-screen sheets
  yourself, inside `PhoneContent` or with `screenRef`.
- The frame, island, status bar and home indicator are hidden from
  assistive technology; only what you put on the screen is read and
  reachable by keyboard.

## Styling

- Only the proportions are the hardware’s. The frame is a card surface
  (the same fill, ring and lift as `Panel`), so the phone sits on a page
  of components as one of them. The frame follows the page’s theme; the
  screen follows `appearance`.
- Override with `sx`. No `className` or `style` props.

## Do and don't

- Do build the screen from real components, at real sizes.
- Do set a width rather than scaling with `transform`.
- Do leave room for the status bar and the home indicator, as a real app
  would.
- Don't put fake system UI on the screen beyond the status bar.
- Don't use it to frame a screenshot. Put a real image in an image element
  instead.
- Don't put content people must use inside it. It’s a picture of a phone,
  not a place to do work.
