# Command

> A searchable list of commands that ranks as you type, inline on a page or
> as a palette opened with a shortcut.

Source: `src/components/command.tsx` (with the internal helpers
`command-filter.ts` and `dialog-layout.ts`). Requires `Dialog`
(`dialog.tsx`) and `Button` (`button.tsx`). npm: `@tabler/icons-react`
(search, spinner), `@tanstack/react-virtual` (for `CommandVirtualList`).
Built on ui-sdk's Command (`@ui-sdk/react/command`) and Dialog.

## When to use

- A command palette (⌘K) for an app’s actions and pages.
- A searchable picker set into a page or a popover: a repository, a
  person, a file.
- Thousands of records searched by name (`CommandVirtualList`).

Not for: a short list of actions on a trigger (use `Dropdown`), or one
value in a form (use `Select`, `searchable` for a few dozen).

## Good for

- A ⌘ K palette in a project tool for jumping to any issue, page or setting.
- Quick actions in a code editor or a design tool, searchable by name.
- A "Move to" or "Assign to" picker inside a menu, filtering a long list of
  people or folders.
- An admin console’s search across users, teams and billing accounts.

## Anatomy

```tsx
<CommandDialog>
  <CommandDialogTrigger />
  <CommandDialogContent>          {/* or <Command> on its own */}
    <CommandInput />
    <CommandLoading />
    <CommandEmpty />
    <CommandList>
      <CommandPage>                  {/* optional, for nested pages */}
        <CommandGroup>
          <CommandLabel />
          <CommandItem>
            <CommandShortcut><Kbd /></CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
      </CommandPage>
    </CommandList>
    <CommandFooter>
      <CommandHint />
    </CommandFooter>
  </CommandDialogContent>
</CommandDialog>
```

## Parts and props

Every rendered part takes `sx`.

`Command` and `CommandDialogContent` share these props: `onAction(value,
details)` (runs when any item runs; a promise keeps the item pending);
`query` / `defaultQuery` / `onQueryChange` (for a server search); `value` /
`defaultValue` / `onValueChange` (the highlighted item; without it the
first match is highlighted); `pages` / `defaultPages` / `onPagesChange`
(the stack of open pages); `items` (`Array<{ value, label, keywords?,
disabled? }>`, for `CommandVirtualList`); `filter` (`(item, query) =>
number | boolean`, or `false` to show items as given); `status` (`'idle' |
'loading' | 'error'`); `loop` (`true`).

| Part | Description | Props |
|---|---|---|
| `Command` | The palette on its own: input, list and keyboard handling on one surface. Renders a `<div>`. | The shared props. |
| `CommandDialog` | Wraps `Dialog` and takes its props. Renders no element. | `shortcut` (opens and closes it from anywhere, e.g. `'mod+k'`; `mod` is ⌘ on Apple platforms, Ctrl elsewhere); `controller` (from `createCommandDialogController()`, for triggers outside it); `open` / `defaultOpen` / `onOpenChange`. |
| `CommandDialogTrigger` | A `DialogTrigger`; a plain `<button>`. | `render` (e.g. `render={<Button />}`); `controller`. |
| `CommandDialogContent` | The palette window: a `Command` in a dialog popup, 560px wide. The search starts empty each time it opens. | `aria-label` (default `'Command menu'`) and the shared props. |
| `CommandInput` | The search field, an `<input>` in a header row. | `placeholder` (`'Search…'`; also the label unless `aria-label` is set); `icon` (default a search icon; `null` drops it); `children` (after the field, such as an Esc keycap). |
| `CommandList` | The scrolling listbox, named “Suggestions” unless you pass `aria-label`. | |
| `CommandVirtualList` | A `CommandList` for the `Command`’s `items` that renders only the rows in view. Flat: no groups or separators. | `children` (`(item, index) => ReactNode`, usually a `CommandItem`, which takes its value and label from the item); `estimateSize` (32); `overscan` (8). |
| `CommandItem` | One command. A `<div>` by default. | `onSelect(event, details)` (click or Enter; `details.source` says how it was chosen, such as `"keyboard"`; `preventDefault()` keeps a palette open; a promise keeps the item pending); `value`; `label` (default: its text; what the search matches); `keywords` (`string[]`); `page` (the `CommandPage` it opens); `icon`; `disabled`; `closeOnSelect` (`true`); `render` (e.g. `render={<Link to="/" />}`). |
| `CommandGroup` | Items under a `CommandLabel`; hidden while none match. | |
| `CommandLabel` | A group heading. | |
| `CommandSeparator` | A hairline; hidden while searching. | |
| `CommandShortcut` | A hint at the end of an item: a `Kbd` or a path. Not searched. | |
| `CommandEmpty` | Shown when nothing matches, and announced. Put it beside the list. | |
| `CommandLoading` | A spinner row shown while `status` is `'loading'`. Put it beside the list. | |
| `CommandStatus` | A live region for results. | `children`: `({ count, loading }) => ReactNode`. |
| `CommandPage` | Items shown while this page is on top. Renders no element. | `value` (leave it out for the first page). |
| `CommandFooter`, `CommandHint` | A row of key hints under the list (hidden on touch screens), and one hint in it. | |

Also exported: `defaultFilter`, `createCommandController`,
`createCommandDialogController`, and the types `CommandFilter`,
`CommandDataItem`, `CommandProps`, `CommandInputProps`, `CommandItemProps`,
`CommandVirtualListProps`, `CommandDialogProps`,
`CommandDialogContentProps`.

## Examples

A palette:

```tsx
import {
  CommandDialog, CommandDialogContent, CommandEmpty, CommandGroup,
  CommandInput, CommandItem, CommandLabel, CommandList, CommandShortcut,
} from 'nyctoui/command'
import { Kbd } from 'nyctoui/kbd'

<CommandDialog shortcut="mod+k">
  <CommandDialogContent>
    <CommandInput placeholder="Type a command…" />
    <CommandEmpty>No commands found.</CommandEmpty>
    <CommandList>
      <CommandGroup>
        <CommandLabel>Issues</CommandLabel>
        <CommandItem icon={<IconPlus size={16} />} onSelect={createIssue}>
          New issue
          <CommandShortcut><Kbd>C</Kbd></CommandShortcut>
        </CommandItem>
      </CommandGroup>
      <CommandItem render={<Link to="/settings" />} keywords={['preferences']}>Settings</CommandItem>
    </CommandList>
  </CommandDialogContent>
</CommandDialog>
```

A trigger outside the dialog, such as a sidebar button:

```tsx
import { CommandDialogTrigger, createCommandDialogController } from 'nyctoui/command'

const palette = createCommandDialogController()

<CommandDialogTrigger controller={palette} render={<Button variant="ghost" />}>Search</CommandDialogTrigger>
<CommandDialog controller={palette} shortcut="mod+k">…</CommandDialog>
```

Nested pages. The search clears as a page opens and comes back on the way
back; in a dialog, an item with a `page` keeps the palette open:

```tsx
import { CommandPage } from 'nyctoui/command'

<CommandList>
  <CommandPage>
    <CommandItem page="assign">Assign to…</CommandItem>
  </CommandPage>
  <CommandPage value="assign">
    {people.map((person) => (
      <CommandItem key={person.id} onSelect={() => assign(person.id)}>{person.name}</CommandItem>
    ))}
  </CommandPage>
</CommandList>
```

Server search:

```tsx
import { CommandLoading } from 'nyctoui/command'

<Command filter={false} query={query} onQueryChange={setQuery} status={loading ? 'loading' : 'idle'}>
  <CommandInput placeholder="Search repositories…" />
  <CommandLoading />
  <CommandEmpty>No repositories found.</CommandEmpty>
  <CommandList>
    {results.map((repo) => <CommandItem key={repo.id} value={repo.id}>{repo.name}</CommandItem>)}
  </CommandList>
</Command>
```

Thousands of items. Build `items` once, outside the component:

```tsx
import { CommandVirtualList } from 'nyctoui/command'

const items = files.map((path) => ({ value: path, label: path }))

<Command items={items}>
  <CommandInput placeholder="Go to file…" />
  <CommandEmpty>No files found.</CommandEmpty>
  <CommandVirtualList>
    {({ value: path }) => (
      <CommandItem icon={<IconFile size={16} />}>
        {path.slice(path.lastIndexOf('/') + 1)}
        <CommandShortcut>{path.slice(0, path.lastIndexOf('/'))}</CommandShortcut>
      </CommandItem>
    )}
  </CommandVirtualList>
</Command>
```

Use `CommandVirtualList` past a few hundred items or when the count has no
limit; below that `CommandList` is better, since it takes groups,
separators and pages.

## Searching

Every word of the search has to match, in any order, and the best matches
rise to the top: an exact match, then a prefix, then the start of a later
word, then a match inside a word, then the letters in order with gaps
(`gtst` finds “Go to settings”). Shorter values win ties, accents are
ignored, and `keywords` rank just below the item’s own text (as unbroken
runs only). Written-out items keep their order and only hide; items passed
as data rank by score. Groups with no match hide. Pass `filter` to match
another way, or wrap `defaultFilter` to boost recent items.

## Behavior and accessibility

- Focus stays in the input. ArrowUp / ArrowDown move the highlight and
  wrap; Enter runs the item or follows its link; Escape clears the search,
  then goes back a page, then closes the palette; Backspace in an empty
  search goes back a page.
- The input is a combobox controlling the listbox; the highlighted item is
  its active descendant. `CommandEmpty` and `CommandStatus` announce
  results.
- Choosing an item closes the palette, unless it opens a page or
  `closeOnSelect={false}`.

## Styling

- The popup surface (`bgPopover`, `borderPopover`, `shadows.popover`);
  items are 32px rows with `radii._4`, highlighting instantly. Icons are
  tinted quieter than labels.
- The palette sits near the top of the viewport and enters like `Dialog`.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do write item labels as verbs or destinations (“New issue”, “Settings”).
- Do add `keywords` for synonyms people search for.
- Do show useful items before anything is typed, such as recent pages or
  common actions.
- Do group results under labels like Pages, Actions and People so they scan
  quickly.
- Do show each command’s shortcut with `CommandShortcut`, so people learn to
  skip the palette next time.
- Don't put more than one palette shortcut on a page.
- Don't use a command palette for a short fixed list. A dropdown or a select
  is easier to find.
- Don't make it the only way to reach an action. People who don’t know the
  shortcut need a visible route.
- Don't put buttons or links inside an item. Each row is one option.
