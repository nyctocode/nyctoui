# Slider

> Picks a number or a range by dragging a thumb along a track. Add a
> histogram above a two-thumb slider for a price filter.

Source: `src/components/slider.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Built on ui-sdk's Slider
(`@ui-sdk/react/slider`), inside ui-sdk's Field so the label names it.

## When to use

A value where the position matters more than the exact number: volume,
opacity, a price range, working hours, an estimate.

Not for: exact numbers people type (use `NumberInput`, or pair the slider
with inputs as the price filter below does), or showing progress (use
`Progress`).

## Good for

- A price range filter in a shop, with a histogram of prices above it.
- Volume or brightness in a media or smart home app.
- Brush size or opacity in a drawing app.
- A loan amount or a term in a finance calculator.

## Anatomy

```tsx
<Slider>
  <SliderLabel />
  <SliderValue />
  <SliderHistogram />
  <SliderControl>
    <SliderMark />
    <SliderThumb />
  </SliderControl>
</Slider>
```

Label and value share the first row; the control spans the full width
below.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Slider` | Root. Wraps ui-sdk’s `Slider` in a `Field`; takes its props (`value`, `onValueChange`, `onValueCommit`, `largeStep`, `name`, `thumbCollisionBehavior`, …). | `defaultValue` (`number \| number[]`: an array gives one thumb per value); `min` (0); `max` (100); `step` (1); `minStepsBetweenThumbs` (0); `format` (`Intl.NumberFormatOptions` or `(value) => string`, for `SliderValue` and screen readers); `orientation` (`'horizontal'` default, `'vertical'`); `disabled`. |
| `SliderLabel` | A `<label>` in the first row; names the thumb, or the group of a range. | |
| `SliderValue` | An `<output>` at the end of the first row with the formatted value. | `children`: `(state: { text, value }) => ReactNode`. |
| `SliderControl` | The pressable 24px row with the 4px track and indicator. Holds thumbs and marks. | |
| `SliderThumb` | The draggable knob, with a hidden range input inside. | `index` (which value in the array it moves; needed for ranges); `aria-label` for each thumb of a range. |
| `SliderMark` | A dot on the track, with an optional label below. | `value` (where it sits); `children` (the label). |
| `SliderHistogram` | Bars sitting on the track, one per bucket from `min` to `max`. Place it before `SliderControl`. Horizontal only. | `data` (`number[]`: count per bucket). |

## Examples

```tsx
import { Slider, SliderControl, SliderLabel, SliderThumb, SliderValue } from 'nyctoui/slider'

<Slider defaultValue={40} format={{ style: 'unit', unit: 'percent' }}>
  <SliderLabel>Volume</SliderLabel>
  <SliderValue />
  <SliderControl>
    <SliderThumb />
  </SliderControl>
</Slider>
```

A range:

```tsx
const hour = (value: number) => `${String(value).padStart(2, '0')}:00`

<Slider defaultValue={[9, 17]} min={0} max={24} format={hour}>
  <SliderLabel>Working hours</SliderLabel>
  <SliderValue />
  <SliderControl>
    <SliderThumb index={0} aria-label="Start of day" />
    <SliderThumb index={1} aria-label="End of day" />
  </SliderControl>
</Slider>
```

A price filter with a histogram. The inputs are ordinary `Input`s sharing
the controlled value, committing on blur or Enter:

```tsx
import { SliderHistogram } from 'nyctoui/slider'

const [range, setRange] = React.useState([40, 260])

<Slider
  value={range}
  onValueChange={(next) => setRange(next as number[])}
  min={0}
  max={400}
  step={5}
  minStepsBetweenThumbs={1}
  format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
>
  <SliderLabel>Price</SliderLabel>
  <SliderHistogram data={countsPerBucket} />
  <SliderControl>
    <SliderThumb index={0} aria-label="Minimum price" />
    <SliderThumb index={1} aria-label="Maximum price" />
  </SliderControl>
</Slider>
```

Marks on the steps:

```tsx
import { SliderMark } from 'nyctoui/slider'

const sizes = ['XS', 'S', 'M', 'L', 'XL']

<Slider defaultValue={2} min={0} max={4} format={(i) => sizes[i]}>
  <SliderLabel>Size</SliderLabel>
  <SliderValue />
  <SliderControl>
    {sizes.map((label, i) => (
      <SliderMark key={label} value={i}>{label}</SliderMark>
    ))}
    <SliderThumb />
  </SliderControl>
</Slider>
```

## Behavior and accessibility

- Arrow keys move the focused thumb by `step`; Page Up / Page Down or Shift
  with an arrow by `largeStep`; Home and End jump to the ends. Vertical
  sliders use up and down.
- The whole 24px row is pressable, so the thin track is easy to hit.
- Each thumb is a real range input: `SliderLabel` names a single thumb;
  give each thumb of a range its own `aria-label`. `format` sets what
  screen readers announce.
- Thumbs push each other when they meet; `thumbCollisionBehavior`
  (`'swap'`, `'none'`) changes that. `onValueCommit` fires when a drag or
  key press ends, for saving.

## Styling

- A 4px full-round track in `bgTintActive` (the same as `Meter` and
  `Progress`), an `accent` indicator, and a round thumb with the shared
  focus ring. The row lines up with small buttons and inputs.
- Histogram bars inside the selected range turn solid as the thumbs move;
  marks the indicator has passed turn light.
- Vertical: the control is 160px tall; set another height through its
  `sx`.
- Disabled: dimmed, ignores input.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do show the value (`SliderValue`) or an input next to it when the exact
  number matters.
- Do use `onValueCommit`, not `onValueChange`, to save or fetch.
- Do label every slider, even when the label is visually hidden.
- Do show the value with units, like "$50" or "75%", using `format` and
  `SliderValue`.
- Don't use a slider for a range with only two or three values; use a
  segmented control.
- Don't use a slider for precise entry, like a price to the cent.
- Don't set a `step` so large that only a few positions are left. Show those
  as segments instead.
