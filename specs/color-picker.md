# Color Picker

> Chooses a color from an area, sliders, typed CSS or presets, inline or
> from a popover.

Source: `src/components/color-picker.tsx`. Requires `Button`
(`button.tsx`) and `Input` (`input.tsx`). npm: `@tabler/icons-react` (eye
dropper). Built on ui-sdk's Color Picker (`@ui-sdk/react/color-picker`).

## When to use

Any color people choose: a label or project color, a brand accent, a
chart series, a theme editor.

Not for: choosing among a handful of named statuses (use a `Select`), or
editing a design token system (that needs more than one color at a time).

## Good for

- Choosing a brand color in a website builder’s theme settings.
- Setting a label or tag color in a project management tool, from a few
  presets.
- Picking fill and stroke in a design or diagram editor.
- Choosing a calendar’s color in a calendar app.

## Anatomy

Every part is optional and edits the same color; use the ones the job
needs, in the order you want:

```tsx
<ColorPicker>
  <ColorPickerArea />
  <ColorPickerSlider />
  <ColorPickerRow>
    <ColorPickerInput />
    <ColorPickerChannelInput />
    <ColorPickerEyeDropper />
  </ColorPickerRow>
  <ColorPickerSwatches>
    <ColorPickerSwatchItem />
  </ColorPickerSwatches>
  <ColorPickerSwatch />
  <ColorPickerValue />
</ColorPicker>
```

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `ColorPicker` | Holds the color. | `value` / `defaultValue` (a CSS color string); `onValueChange(value, details)` (every step of a drag or key); `onValueCommit(value, details)` (once an interaction ends: for saving); `space` (`'hsv'` default, `'hsl'`, `'srgb'`, `'oklch'`: which channels the area and sliders edit); `format` (`'hex' \| 'hsl' \| 'rgb' \| 'oklch'`; hex for hsv by default); `gamut` (`'srgb'` default, `'p3'`, `false`); `disabled` / `readOnly`; `name`; `aria-label`. |
| `ColorPickerArea` | A 2D field with a thumb. | `x` / `y` (`ColorChannel`; defaults follow the space). |
| `ColorPickerSlider` | One channel on a track. | `channel` (`'hue'`, `'alpha'`, …); `orientation` (`'horizontal'` default, `'vertical'`). |
| `ColorPickerInput` | A text field that reads any CSS color on Enter. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`); `swatch` (`true`: a small swatch before the text); `aria-label`. |
| `ColorPickerChannelInput` | A number field for one channel. | `channel`; `size`; `suffix` (a unit, such as `%`). |
| `ColorPickerEyeDropper` | Picks a color from the screen; hides itself where the browser can’t. | `size`; `aria-label` (default `'Pick a color from the screen'`). |
| `ColorPickerSwatches` | A list of preset colors; one Tab stop. | |
| `ColorPickerSwatchItem` | One preset. | `value` (the color it picks). |
| `ColorPickerSwatch` | Shows the current color, such as in a trigger. | |
| `ColorPickerValue` | Writes the current value as text. | `children` (`(value: string) => ReactNode`). |
| `ColorPickerRow` | Lays inputs and the eye dropper out in a row. A `<div>`. | |

Types: `ColorPickerProps` and the props of each part.

## Examples

```tsx
import {
  ColorPicker, ColorPickerArea, ColorPickerInput, ColorPickerSlider,
} from 'nyctoui/color-picker'

<ColorPicker aria-label="Label color" defaultValue="#0090ff">
  <ColorPickerArea />
  <ColorPickerSlider channel="hue" />
  <ColorPickerInput aria-label="Hex" />
</ColorPicker>
```

From a popover. Put the `Popover` inside the picker:

```tsx
import { ColorPickerSwatch, ColorPickerValue } from 'nyctoui/color-picker'
import { Popover, PopoverContent, PopoverTrigger } from 'nyctoui/popover'
import { Button } from 'nyctoui/button'

<ColorPicker aria-label="Accent color" defaultValue="#30a46c" onValueCommit={saveAccent}>
  <Popover>
    <PopoverTrigger render={<Button />} aria-label="Accent color">
      <ColorPickerSwatch />
      <ColorPickerValue>{(value) => value.toUpperCase()}</ColorPickerValue>
    </PopoverTrigger>
    <PopoverContent>
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      <ColorPickerInput size="sm" aria-label="Hex" />
    </PopoverContent>
  </Popover>
</ColorPicker>
```

OKLCH, with alpha and channel inputs:

```tsx
import { ColorPickerChannelInput, ColorPickerEyeDropper, ColorPickerRow } from 'nyctoui/color-picker'

<ColorPicker aria-label="Fill" space="oklch" format="oklch" defaultValue="oklch(0.7 0.15 250)">
  <ColorPickerArea />
  <ColorPickerSlider channel="hue" />
  <ColorPickerSlider channel="alpha" />
  <ColorPickerRow>
    <ColorPickerInput size="sm" aria-label="Color" />
    <ColorPickerEyeDropper size="sm" />
  </ColorPickerRow>
</ColorPicker>
```

Presets only, a compact picker for labels:

```tsx
import { ColorPickerSwatchItem, ColorPickerSwatches } from 'nyctoui/color-picker'

<ColorPicker aria-label="Label color" defaultValue={colors[0]}>
  <ColorPickerSwatches>
    {colors.map((color) => <ColorPickerSwatchItem key={color} value={color} />)}
  </ColorPickerSwatches>
</ColorPicker>
```

## Behavior and accessibility

- The area and each slider are focusable with their own thumb; arrow keys
  move them, Shift by ten. Screen readers hear the channel and its value.
- `ColorPickerInput` accepts any CSS color on Enter or blur (`rebeccapurple`,
  `oklch(…)`); text that isn’t a color reverts.
- With `space="oklch"` the area is painted pixel by pixel up to the edge of
  the gamut; a drag past that edge settles on the closest color inside it.
- Swatches are one Tab stop; arrow keys move between colors.
- Give the picker an `aria-label`, and each input its own.

## Styling

- Thumbs have a white ring in both themes and a knob shadow, so they read
  on any color; the focus ring is the shared neutral one.
- Inputs match `Input` (24 / 32 / 40px); the eye dropper is a ghost icon
  `Button`.
- Disabled: dimmed, ignores input.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do save with `onValueCommit`, not on every drag step.
- Do offer presets when most people should pick from a palette.
- Do use only the parts the job needs: presets alone for tag colors, the
  area and sliders for a design tool.
- Do pick the `format` your app stores, such as hex for a theme file or
  OKLCH for design tokens, so the value doesn’t need converting.
- Don't use color alone to carry meaning the picker’s user has to read
  back later; pair it with a name.
- Don't give people a full picker when a handful of named colors would do.
  Free choice leads to unreadable labels.
- Don't rely on the swatch alone to say which color is chosen; show its
  value or name too.
