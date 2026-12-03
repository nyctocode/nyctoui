# Progress

> Shows how far a task has got toward done, or that it is still running
> when the amount is unknown.

Source: `src/components/progress.tsx`. Requires no other NyctoUI
component. npm: none beyond the setup packages. Built on ui-sdk's Progress
(`@ui-sdk/react/progress`).

## When to use

A task that moves toward done: an upload, an import, an export, playback
position.

Not for: a level that isn’t heading anywhere, such as storage used (use
`Meter`), a value the user sets or seeks (use a `Slider`), or a button that
is waiting (use its `loading` state).

## Anatomy

```tsx
<Progress>
  <ProgressLabel />
  <ProgressValue />
  <ProgressTrack />
</Progress>
```

Label and value share the first row; the track spans the full width below.

## Parts and props

Every part takes `sx` (StyleX styles merged last). The root sets
`data-progressing`, `data-complete` or `data-indeterminate` on every part.

| Part | Description | Props |
|---|---|---|
| `Progress` | Root. Wraps ui-sdk’s `Progress` and takes its props. | `value` (`number \| null`; `null` is indeterminate); `min` (0); `max` (100); `format` (`Intl.NumberFormatOptions`); `locale`; `getValueLabel(value, details)` (what screen readers announce; `value` is `null` while indeterminate, `details` has `formatted`, `percent`, `min`, `max`). |
| `ProgressLabel` | A `<span>` in the first row that names the bar. | |
| `ProgressValue` | A `<span>` at the end of the first row with the formatted value (a percentage by default). | `children`: `(state) => ReactNode`; `state.value`, `state.text`. |
| `ProgressTrack` | The full-width track, with the indicator inside. | |

## Examples

```tsx
import { Progress, ProgressLabel, ProgressTrack, ProgressValue } from 'nyctoui/progress'

<Progress value={64}>
  <ProgressLabel>Uploading 3 files</ProgressLabel>
  <ProgressValue />
  <ProgressTrack />
</Progress>
```

Indeterminate, while the amount of work is unknown:

```tsx
<Progress value={null}>
  <ProgressLabel>Preparing export</ProgressLabel>
  <ProgressTrack />
</Progress>
```

A custom value, the same for sighted and screen reader users:

```tsx
const total = 40

<Progress value={12} max={total} getValueLabel={(value) => `${value} of ${total} files`}>
  <ProgressLabel>Importing</ProgressLabel>
  <ProgressValue>{({ value }) => `${value} of ${total} files`}</ProgressValue>
  <ProgressTrack />
</Progress>
```

No visible label, as in a media player: name the root with `aria-label`.

```tsx
<Progress
  aria-label="Playback position"
  value={position}
  max={duration}
  getValueLabel={() => `${formatTime(position)} of ${formatTime(duration)}`}
>
  <ProgressTrack />
</Progress>
```

The bar is display only; to let people seek, use a `Slider`.

## Behavior and accessibility

- Role `progressbar`, with the range and formatted value exposed; while
  indeterminate it has no value.
- Name it with `ProgressLabel` or `aria-label`.
- Pass `getValueLabel` whenever the visible value is custom.

## Styling

- 14px label (medium) and value (tertiary, tabular numbers); a 4px
  full-round track in `bgTintActive`, indicator in `accent`.
- The indicator’s width eases on `motion.regular` between updates, so
  values that arrive in steps (upload chunks, media time updates) read as
  one movement.
- Indeterminate: a 40% bar sweeps across the track. Under reduced motion it
  fills the track and pulses its opacity instead, and width changes are
  instant.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do switch from `null` to a number as soon as the amount is known.
- Do keep the label about the task ("Uploading 3 files"), not the bar.
- Don't show a progress bar for a wait under a second; it flashes.
