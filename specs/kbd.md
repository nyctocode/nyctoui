# Kbd

> A key the user presses, drawn as a small keycap. For shortcuts in menus,
> tooltips, buttons and search fields.

Source: `src/components/kbd.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Plain HTML (`<kbd>`); no ui-sdk part.

## When to use

Show a key or a shortcut: ⌘ K beside a search field, ⇧ R in a menu item, Esc
in a sentence of help text.

Not for: binding the shortcut. `Kbd` only draws it; listen for the key
yourself.

## Good for

- Shortcuts beside items in an app’s menus.
- A "⌘ K" hint inside a search field in a header.
- A keyboard shortcuts help sheet in a productivity app.
- Instructions in docs, such as "Press Enter to send".

## Anatomy

```tsx
<KbdGroup>
  <Kbd />
</KbdGroup>
```

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Kbd` | `<kbd>` | One key. |
| `KbdGroup` | `<kbd>` | Keys pressed together or in sequence; the nested `<kbd>` HTML uses for a combination. |
| `SpecialKeys` | object | Glyphs for keys drawn as symbols. |
| `SpecialKey` | type | Union of `SpecialKeys`’ names. |

## Props

### Kbd

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | the key’s name for a `SpecialKeys` glyph | Hover name. The spoken name of a glyph always comes from `SpecialKeys`. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

Plus every `<kbd>` prop.

### KbdGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `sx` | `StyleXStyles` | | |

### SpecialKeys

| Name | Glyph | Name read aloud |
|---|---|---|
| `Cmd` | ⌘ | Command |
| `Shift` | ⇧ | Shift |
| `Option` | ⌥ | Option, or Alt |
| `Ctrl` | ⌃ | Control |
| `Enter` | ↵ | Enter, or Return |
| `Backspace` | ⌫ | Backspace (Delete on a Mac) |
| `Delete` | ⌦ | Forward delete |
| `Tab` | ⇥ | Tab |
| `CapsLock` | ⇪ | Caps Lock |
| `Up`, `Down`, `Left`, `Right` | ↑ ↓ ← → | Arrow keys |

Keys that read better as words (Esc, Home, Page Up, Space) aren’t in
`SpecialKeys`; write them as text.

## Examples

```tsx
import { Kbd, KbdGroup, SpecialKeys } from 'nyctoui/kbd'

<KbdGroup>
  <Kbd>{SpecialKeys.Cmd}</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>
```

A sequence, pressed one key after another; plain text between keys is fine:

```tsx
<KbdGroup>
  <Kbd>G</Kbd>
  then
  <Kbd>I</Kbd>
</KbdGroup>
```

In running text; keys sit on the baseline:

```tsx
<p>
  Press <KbdGroup><Kbd>{SpecialKeys.Cmd}</Kbd><Kbd>K</Kbd></KbdGroup> to open
  the command menu, or <Kbd>Esc</Kbd> to close it.
</p>
```

In an input, as the hint for the shortcut that focuses it:

```tsx
import { IconSearch } from '@tabler/icons-react'
import { Input, InputAddon, InputGroup } from 'nyctoui/input'
import { Kbd } from 'nyctoui/kbd'

<InputGroup>
  <InputAddon><IconSearch size={16} /></InputAddon>
  <Input placeholder="Search issues" aria-label="Search issues" />
  <InputAddon><Kbd>/</Kbd></InputAddon>
</InputGroup>
```

In a menu item, inside `DropdownShortcut` so it aligns to the end:

```tsx
<DropdownItem>
  Rename…
  <DropdownShortcut>
    <Kbd>{SpecialKeys.Shift}</Kbd>
    <Kbd>R</Kbd>
  </DropdownShortcut>
</DropdownItem>
```

In a ghost or secondary button, after the label:

```tsx
<Button variant="ghost">
  <IconPlus size={16} />
  New issue
  <Kbd>C</Kbd>
</Button>
```

## Behavior and accessibility

- Screen readers have no name for symbols like ⌘, so a `Kbd` holding a
  `SpecialKeys` glyph hides the glyph from them and reads its name
  ("Command") from visually hidden text. The name is also the `title`
  shown on hover; pass `title` to change the tooltip.
- Not interactive and not focusable.

## Styling

- An 18px cap with a hairline border and `radii._2` corners: square for one
  character, wider for words. 12px medium text in the tertiary text color,
  muted colors meant for light fills.
- `KbdGroup` spaces its keys with a small gap.
- Override with `sx`, merged last. No `className` or `style` props.

## Do and don't

- Do use one `Kbd` per key, grouped in a `KbdGroup`.
- Do write platform-appropriate keys (⌘ on macOS, Ctrl elsewhere) yourself;
  `Kbd` doesn’t detect the platform.
- Do show shortcuts right next to the action they trigger: in a menu item, a
  tooltip or a sentence.
- Don't put a `Kbd` in a `primary` or `danger` button; its colors are for
  light fills.
- Don't make a shortcut the only way to find an action. It speeds up a
  visible control; it doesn’t replace one.
- Don't expect `Kbd` to listen for the keys. It only draws them; handle the
  shortcut in your own code.
