# Emoji Picker

> A searchable grid of every emoji, grouped and laid out as on iOS and
> macOS, with one skin tone for all of them.

Source: `src/components/emoji-picker.tsx`, with the internal helper
`emoji-data.ts` and the table `emoji-data.en.json` (loaded as a separate
chunk). Requires no other NyctoUI component. npm: `@tabler/icons-react`
(category and search glyphs), `@tanstack/react-virtual` (the grid). Its
own behavior, not a ui-sdk component.

## When to use

Reactions, a status emoji, an emoji in a message composer, an icon for a
page or a project.

Not for: choosing among a few fixed reactions (show them as buttons), or
icons that carry meaning in the interface (use Tabler icons).

## Good for

- Reactions on a message in a team chat app.
- Inserting an emoji into a comment or a post composer.
- Choosing a page or channel icon in a notes or chat app.
- Adding a status emoji to a user profile.

## Anatomy

With no children the picker renders all its parts:

```tsx
<EmojiPicker>
  <EmojiPickerHeader>
    <EmojiPickerSearch />
    <EmojiPickerSkinTone />
  </EmojiPickerHeader>
  <EmojiPickerList />
  <EmojiPickerCategories />
  <EmojiPickerPreview />
</EmojiPicker>
```

Pass parts as children to drop or rearrange them. `EmojiPickerPreview`
isn’t in the default set.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `EmojiPicker` | Loads the data and holds the search, the tone and the lit emoji. Renders a `<div>`, 300px wide at nine columns and 380px tall. | `onEmojiSelect(emoji, event)` (`{ emoji, label, skinTone }`, on click or Enter); `skinTone` / `defaultSkinTone` (`0`–`5`, default 0 = yellow) / `onSkinToneChange(tone)`; `columns` (9; each 32px); `recents` (`true`: the 18 emojis picked last, kept in `localStorage`); `autoFocus` (`false`: focuses the search once mounted, for a popup that doesn’t move focus in itself, such as a submenu; skipped on touch screens, where it would open the system keyboard). |
| `EmojiPickerHeader` | The row along the top. | |
| `EmojiPickerSearch` | Filters by name and tag. An `<input>`. | `placeholder` (`'Search emoji'`). |
| `EmojiPickerSkinTone` | A hand in the current tone that fans out the six tones. | |
| `EmojiPickerList` | The virtualized grid, with a pinned section heading. | `empty` (default `'No emoji found'`). |
| `EmojiPickerCategories` | The bar of category buttons along the bottom; pressing one scrolls to its section. | |
| `EmojiPickerPreview` | The lit emoji and its name. | `children` (shown when none is lit; default `'Pick an emoji…'`). |

Also exported: `preloadEmojiData()` (starts loading the data and returns a
promise; safe to call any number of times) and the types `SkinTone`,
`EmojiPickerEmoji`, `EmojiPickerProps`, `EmojiPickerListProps`.

## Examples

```tsx
import { EmojiPicker } from 'nyctoui/emoji-picker'

<EmojiPicker onEmojiSelect={({ emoji }) => insert(emoji)} />
```

In a popover, preloading on hover and closing on a pick:

```tsx
import { EmojiPicker, preloadEmojiData } from 'nyctoui/emoji-picker'
import { Popover, PopoverContent, PopoverTrigger } from 'nyctoui/popover'

const [open, setOpen] = React.useState(false)
const [emoji, setEmoji] = React.useState('🙂')

<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger
    render={<Button variant="ghost" iconOnly aria-label="Choose an emoji" />}
    onPointerEnter={preloadEmojiData}
    onFocus={preloadEmojiData}
  >
    {emoji}
  </PopoverTrigger>
  <PopoverContent sx={styles.flush}>
    <EmojiPicker
      onEmojiSelect={(picked) => {
        setEmoji(picked.emoji)
        setOpen(false)
      }}
    />
  </PopoverContent>
</Popover>
```

Give `PopoverContent` no padding. In a `Dropdown` submenu, pass `bare` to
`DropdownSubContent` instead, and `autoFocus` to the picker.

Inserting several into text: remember the caret before focus moves into
the picker, insert at it, and stay open while Shift is held:

```tsx
<EmojiPicker
  onEmojiSelect={(picked, event) => {
    insertAtCaret(picked.emoji)
    if (!event.shiftKey) setOpen(false)
  }}
/>
```

Composed without skin tone, recents or categories, with a preview:

```tsx
import { EmojiPickerHeader, EmojiPickerList, EmojiPickerPreview, EmojiPickerSearch } from 'nyctoui/emoji-picker'

<EmojiPicker recents={false} onEmojiSelect={pick}>
  <EmojiPickerHeader>
    <EmojiPickerSearch />
  </EmojiPickerHeader>
  <EmojiPickerList />
  <EmojiPickerPreview />
</EmojiPicker>
```

## Loading

The data isn’t in your bundle: it is a separate chunk of about 42 KB
gzipped, fetched the first time a picker mounts and kept in memory, so
later opens render at once. Call `preloadEmojiData()` when the trigger is
hovered or focused to skip the first wait. The grid renders only the rows
in view plus four either side. On load it checks which emoji version the
platform can draw and leaves out newer ones, and leaves out flags where
the system font has none (Windows).

## Behavior and accessibility

- It’s a panel, not a popup: put it on a page, in a `Popover` or in a
  `Dropdown` submenu, and close the popup yourself in `onEmojiSelect`.
- Focus stays in the search field. The arrow keys move through the grid and Enter picks
  the lit emoji; while searching, the first result is lit, so typing a
  word and pressing Enter is enough. In a submenu the picker keeps the
  menu’s typeahead and arrow keys to itself; Escape still closes the menu.
- The search is a combobox that controls the grid (`aria-haspopup="grid"`);
  each emoji is named by its label, and the category bar marks the section
  in view with `aria-current`.
- The skin tone applies to every emoji that takes one. Uncontrolled, the
  last tone picked is remembered in `localStorage`.

## Styling

- 32px cells, highlighting instantly; the search field matches a small
  `Input`; section headings stick to the top of the grid.
- On a page, give the picker a surface through `sx` (`bgPopover`,
  `borderPopover`, `radii._6`).
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do preload on hover or focus of the trigger.
- Do close the popover on a pick unless Shift is held.
- Do open it from a button beside the field or the message, in a popover or
  a submenu.
- Do keep the search field first, since most people type a word rather than
  scroll.
- Do pass `recents` so the emoji people use most are at the top.
- Do insert at the caret and give focus back to the field after a pick.
- Don't wrap it in a padded container; it draws its own insets.
- Don't leave it always open on a page where emoji are an occasional extra.
