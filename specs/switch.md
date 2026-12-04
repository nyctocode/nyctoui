# Switch

> Turns a setting on or off, taking effect as soon as it changes.

Source: `src/components/switch.tsx`. Requires no other NyctoUI component;
it is usually labelled with `CheckboxLabel` (`nyctoui/checkbox`) or a
`Panel` row. npm: none beyond the setup packages. Built on ui-sdk's Switch
(`@ui-sdk/react/switch`).

## When to use

A setting that applies at once: notifications on, a feature enabled, dark
mode.

Not for: a choice saved later with a form (use a `Checkbox`), or picking
one of several options (use a segmented control or select).

## Good for

- Turning notifications on or off in app settings.
- Enabling two-factor sign-in on a security page.
- Turning a feature flag on for a team in an admin console.
- Turning dark mode or autoplay on in a media app.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Switch` | `<button role="switch">` + a hidden native input | Wraps ui-sdk’s `Switch` and its thumb; takes their props (`readOnly`, `required`, `controller`, …). |
| `SwitchSize` | type | `'sm' \| 'md'`. |

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` | `boolean` | | Whether it’s on. Pass it to control the switch. |
| `defaultChecked` | `boolean` | `false` | Whether it starts on, when uncontrolled. |
| `onCheckedChange` | `(checked, details) => void` | | Runs when it wants to change. `details.cancel()` keeps it as it is. |
| `size` | `'sm' \| 'md'` | `'md'` | `md` is 28 × 16px, `sm` 24 × 14px for dense tables. Both have a 24px-tall hit area. |
| `name` | `string` | | The name it submits under while on. |
| `disabled` | `boolean` | `false` | Can’t be focused or changed, and isn’t submitted. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

## Examples

```tsx
import { CheckboxLabel } from 'nyctoui/checkbox'
import { Switch } from 'nyctoui/switch'

<CheckboxLabel>
  <Switch defaultChecked />
  Thumbs rating
</CheckboxLabel>
```

Settings rows in a `Panel`; each row’s title names its switch:

```tsx
import {
  Panel, PanelContent, PanelHeader, PanelItem, PanelItemActions,
  PanelItemContent, PanelItemDescription, PanelItemTitle, PanelTitle,
} from 'nyctoui/panel'
import { Switch } from 'nyctoui/switch'

<Panel>
  <PanelHeader>
    <PanelTitle>Features</PanelTitle>
  </PanelHeader>
  <PanelContent>
    <PanelItem>
      <PanelItemContent>
        <PanelItemTitle id="switch-cycles">Cycles</PanelItemTitle>
        <PanelItemDescription>Timebox work into one- or two-week periods</PanelItemDescription>
      </PanelItemContent>
      <PanelItemActions>
        <Switch defaultChecked aria-labelledby="switch-cycles" />
      </PanelItemActions>
    </PanelItem>
  </PanelContent>
</Panel>
```

Controlled, saving as it changes:

```tsx
const [enabled, setEnabled] = React.useState(false)

<Switch
  checked={enabled}
  onCheckedChange={(next) => {
    setEnabled(next)
    void saveSetting('triage', next)
  }}
  aria-label="Triage"
/>
```

## Behavior and accessibility

- Space toggles the focused switch; Enter submits its form.
- Role `switch` with `aria-checked`; a hidden native input carries `name`
  and `required` into forms.
- Needs a name: a `CheckboxLabel` around it, `aria-labelledby`, or
  `aria-label`.
- Keep the label the same in both states: the label names the setting, the
  switch shows whether it is on.

## Styling

- The track is gray when off and fills with the brand ink (`brandBg`) when
  on; the flat knob stays light while off and takes `brandText` when on, so
  it contrasts in both themes. `[data-invalid]` turns the track red.
- The knob slides on `motion.control`; instant under reduced motion. Its
  travel reverses in right-to-left text.
- Disabled: 50% opacity, no pointer events. Focus: the shared neutral ring.
- Data attributes: `[data-checked]` / `[data-unchecked]`, `[data-disabled]`,
  `[data-invalid]`.
- Override with `sx`, merged last. No `className` or `style` props.

## Do and don't

- Do apply the change immediately; a switch that waits for Save is a
  checkbox.
- Do label it with the setting, like "Email me on mentions", so on and off
  both make sense.
- Do show the result straight away, and undo the switch if saving fails.
- Don't write "On"/"Off" or change the label with the state.
- Don't use a switch for more than two states. Use a segmented control.
