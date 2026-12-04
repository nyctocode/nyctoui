# Meter

> Shows a quantity within a known range, such as storage used or a plan’s
> quota, and turns orange or red near the limit.

Source: `src/components/meter.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Built on ui-sdk's Meter
(`@ui-sdk/react/meter`).

## When to use

A level that isn’t heading anywhere: storage used, seats taken, API
requests this month, battery.

Not for: a task moving toward done, such as an upload or an import (use
`Progress`; screen readers announce the two differently), or a value the
user sets (use a `Slider`).

## Good for

- Storage used on an account page in a cloud drive.
- Seats used on a team plan, on the billing page.
- API requests used against a monthly quota in a developer console.
- A password strength reading under a new password field.

## Anatomy

```tsx
<Meter>
  <MeterLabel />
  <MeterValue />
  <MeterTrack />
</Meter>
```

Label and value share the first row; the track spans the full width below.

## Parts and props

Every part takes `sx` (StyleX styles merged last).

| Part | Description | Props |
|---|---|---|
| `Meter` | Root. Wraps ui-sdk’s `Meter` and takes its props. | `value` (number, clamped to the range); `min` (0); `max` (100); `tone` (`'neutral' \| 'warning' \| 'danger'`, default `'neutral'`); `format` (`Intl.NumberFormatOptions`, for the visible value and screen readers); `locale`; `getValueLabel(value, details)` (what screen readers announce; `details` has `formatted`, `percent`, `min`, `max`). |
| `MeterLabel` | A `<span>` in the first row that names the meter. | |
| `MeterValue` | A `<span>` at the end of the first row with the formatted value (a percentage by default). | `children`: `(state) => ReactNode` to write it yourself; `state.value` is the number, `state.text` the formatted text. |
| `MeterTrack` | The full-width track, with the indicator inside. | |

Type: `MeterTone`.

## Examples

```tsx
import { Meter, MeterLabel, MeterTrack, MeterValue } from 'nyctoui/meter'

<Meter value={18.4} max={50} getValueLabel={(value) => `${value} of 50 GB`}>
  <MeterLabel>Storage</MeterLabel>
  <MeterValue>{({ value }) => `${value} of 50 GB`}</MeterValue>
  <MeterTrack />
</Meter>
```

Tones near the limit. The meter doesn’t pick the tone: decide the
thresholds where you know what the limit means.

```tsx
import { Meter, MeterLabel, MeterTrack, MeterValue, type MeterTone } from 'nyctoui/meter'

// Orange from 80% of the limit, red from 95%.
function toneFor(used: number, limit: number): MeterTone {
  const share = used / limit
  if (share >= 0.95) return 'danger'
  if (share >= 0.8) return 'warning'
  return 'neutral'
}

export function Quota({ label, used, limit }: { label: string; used: number; limit: number }) {
  return (
    <Meter value={used} max={limit} tone={toneFor(used, limit)}>
      <MeterLabel>{label}</MeterLabel>
      <MeterValue>
        {({ value }) => `${value.toLocaleString()} / ${limit.toLocaleString()}`}
      </MeterValue>
      <MeterTrack />
    </Meter>
  )
}
```

## Behavior and accessibility

- Role `meter`, with the range and formatted value exposed to assistive
  technology.
- Name it with `MeterLabel` or, with no visible label, `aria-label` on the
  root.
- When the visible value is custom ("18.4 of 50 GB"), pass the same text to
  `getValueLabel` so screen readers hear it too.
- Color is never the only signal: the value says how close to the limit it
  is.

## Styling

- 14px label (medium) and value (tertiary, tabular numbers); a 4px
  full-round track in `bgTintActive`, the same as Slider and Progress.
- Indicator: `accent` for neutral, `orange` for warning, `red` for danger.
  Its width eases on `motion.regular` when the value changes; instant under
  reduced motion.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do use `Progress` for anything that finishes.
- Do keep the thresholds in your code, next to what the limit means.
- Do show the value in words beside the bar, like "7.2 of 10 GB", with
  `format` or `getValueLabel`.
- Do let the tone turn orange or red near the limit, and say what to do
  next, such as a link to upgrade.
- Don't use `danger` for a level that is merely high; save it for at or over
  the limit.
- Don't rely on the color alone to say the limit is close. Put it in the
  text.
