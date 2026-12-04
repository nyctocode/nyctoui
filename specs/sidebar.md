# Sidebar

> A navigation column with a header, a scrolling body of groups and rows,
> and a footer, plus `SidebarLayout`, which places it beside a page:
> resizable, collapsible, and a drawer on narrow screens.

Source: `src/components/sidebar.tsx` (with the internal helper
`dialog-layout.ts`). Requires `Button` (`button.tsx`), `Drawer`
(`drawer.tsx`), `Resizable` (`resizable.tsx`) and `ScrollArea`
(`scroll-area.tsx`). npm: `@tabler/icons-react` (toggle glyph). Built on
ui-sdk's Scroll Area, Resizable and Drawer; rows render through
`renderElement` (`@ui-sdk/react/primitive`).

## When to use

- `Sidebar`: an app’s main navigation, a settings section list, a docs
  table of contents.
- `SidebarLayout`: a whole page (or a pane) with a sidebar beside it that
  people can resize, collapse, and open as a drawer on a phone.

Not for: a panel of details for the current item that isn’t navigation
(a `ResizablePanel` or a `Drawer` is simpler), or a short menu (use
`Dropdown`).

## Good for

- The main navigation of a SaaS app, with groups like Workspace and
  Projects.
- Mailboxes and labels in an email client.
- Channels and direct messages in a team chat app.
- A docs site’s page list, like this one.
- The frame of a SaaS app: navigation on the left, the page on the right.
- An admin console that turns its navigation into a drawer on phones.

## Anatomy

```tsx
<SidebarLayout sidebar={
  <Sidebar>
    <SidebarHeader />
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel />
        <SidebarItem>
          <SidebarItemButton>
            <SidebarItemIcon />
            <SidebarItemLabel />
          </SidebarItemButton>
          <SidebarItemActions />
        </SidebarItem>
        <SidebarGroupEmpty />
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter />
  </Sidebar>
}>
  <SidebarLayoutHeader />
  {/* the page */}
  <SidebarLayoutFooter />
</SidebarLayout>
```

A `Sidebar` works on its own; the layout is optional. A `Tree` goes inside
`SidebarContent` and reuses its rows.

## Sidebar parts

Every part takes `sx` and the props of its element.

| Part | Description | Props |
|---|---|---|
| `Sidebar` | An `<aside>` column that fills the height it is given. | `variant` (`'flush'` default: sits on the page; `'floating'`: a rounded card with its own surface); `aria-label` when the page has more than one. |
| `SidebarHeader` | A 48px row at the top. In a `SidebarLayout` it leaves its first slot to the layout’s toggle. | |
| `SidebarContent` | The scrolling middle, a `ScrollArea`; fades at whichever edge has more to scroll to. | |
| `SidebarFooter` | Pinned below the content. | |
| `SidebarGroup` | A stack of rows. | |
| `SidebarGroupLabel` | A small heading for a group. | |
| `SidebarGroupEmpty` | A note shown in a group with nothing in it yet. | |
| `SidebarItem` | One row; draws the hover and current background around its button and actions. | |
| `SidebarItemButton` | The row’s main target, stretched over the whole row. A `<button>` by default. | `active` (marks the current page with `aria-current`); `render` (e.g. `render={<Link to="/inbox" />}`; a router link that sets `aria-current="page"` marks the row by itself). |
| `SidebarItemIcon` | A fixed 20px square so labels line up. | |
| `SidebarItemLabel` | Text that never wraps; too long, it fades out and slides into view on hover. | |
| `SidebarItemActions` | Trailing controls, revealed on hover, on focus, or while their menu is open; always shown on touch screens. | Give icon-only buttons an `aria-label`. |

## SidebarLayout parts

| Part | Description | Props |
|---|---|---|
| `SidebarLayout` | Fills the height it is given; the root `<div>` carries `data-mobile` below the breakpoint and `data-collapsed` while collapsed. The page scrolls inside it. | `sidebar` (`ReactNode`, usually a `Sidebar`); `side` (`'left'` default, `'right'`); `variant` (`'inset'` default: the page in a raised panel; `'flush'`: edge to edge with a hairline); `defaultSize` (`'240px'`), `minSize` (`'200px'`), `maxSize` (`'360px'`); `collapsible` (`true`); `collapsed` / `defaultCollapsed` (`false`) / `onCollapsedChange(collapsed)`; `breakpoint` (640: below this width of the layout itself, the sidebar becomes a drawer); `autoSaveId` (saves width and collapsed state in `localStorage`); `sidebarLabel` (`'Sidebar'`, names the drawer); `toggleLabel` (`'Toggle sidebar'`). |
| `SidebarLayoutHeader` | A 48px bar that sticks to the top of the page, with a hairline once content scrolls under it. On narrow layouts it leaves its first slot to the toggle. Put it first. | |
| `SidebarLayoutFooter` | A bar that sticks to the bottom of the page, even on a short page. Put it last. | |
| `useSidebarLayout()` | The layout around the caller; throws outside one. Returns `{ collapsed, setCollapsed, mobile, open, setOpen, toggle }`; `toggle` collapses on wide layouts and opens the drawer on narrow ones. | |

Types: `SidebarProps`, `SidebarItemButtonProps`, `SidebarLayoutProps`,
`SidebarLayoutSide`, `SidebarLayoutState`.

## Examples

```tsx
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarItem,
  SidebarItemButton, SidebarItemIcon, SidebarItemLabel,
} from 'nyctoui/sidebar'
import { IconInbox } from '@tabler/icons-react'

<Sidebar aria-label="Main">
  <SidebarContent>
    <SidebarGroup>
      <SidebarGroupLabel>Workspace</SidebarGroupLabel>
      <SidebarItem>
        <SidebarItemButton render={<Link to="/inbox" />}>
          <SidebarItemIcon><IconInbox size={16} /></SidebarItemIcon>
          <SidebarItemLabel>Inbox</SidebarItemLabel>
        </SidebarItemButton>
      </SidebarItem>
    </SidebarGroup>
  </SidebarContent>
</Sidebar>
```

Row actions:

```tsx
import { SidebarItemActions } from 'nyctoui/sidebar'

<SidebarItem>
  <SidebarItemButton render={<Link to="/projects/mobile" />}>
    <SidebarItemLabel>Mobile app</SidebarItemLabel>
  </SidebarItemButton>
  <SidebarItemActions>
    <Dropdown>
      <DropdownTrigger render={<Button variant="ghost" size="sm" iconOnly aria-label="Project options" />}>
        <IconDots size={16} />
      </DropdownTrigger>
      <DropdownContent>…</DropdownContent>
    </Dropdown>
  </SidebarItemActions>
</SidebarItem>
```

A whole page:

```tsx
import * as stylex from '@stylexjs/stylex'
import { SidebarHeader, SidebarLayout, SidebarLayoutHeader } from 'nyctoui/sidebar'

const styles = stylex.create({ page: { height: '100dvh' } })

<SidebarLayout
  autoSaveId="app-sidebar"
  sidebar={
    <Sidebar aria-label="Main">
      <SidebarHeader>…</SidebarHeader>
      <SidebarContent>…</SidebarContent>
    </Sidebar>
  }
  sx={styles.page}
>
  <SidebarLayoutHeader>
    <Breadcrumbs>…</Breadcrumbs>
  </SidebarLayoutHeader>
  <main>…</main>
</SidebarLayout>
```

A keyboard shortcut, from inside the layout:

```tsx
import { useSidebarLayout } from 'nyctoui/sidebar'

function SidebarShortcut() {
  const { toggle } = useSidebarLayout()
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === '\\') toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])
  return null
}
```

## Behavior and accessibility

- The layout draws its own toggle at the sidebar’s top corner, in the
  `SidebarHeader`’s first slot; give the sidebar a `SidebarHeader` so it
  has a row. `aria-expanded` says whether the sidebar is open.
- Collapsed, the page moves aside for a narrow rail. Hovering the toggle
  peeks the sidebar over the page; clicking while it peeks keeps it open.
  From the keyboard the toggle only collapses and expands, never peeks.
- The sidebar’s edge is a resize handle: Tab to it, move it with the arrow
  keys, Enter collapses or restores. Dragging it closed reports the change
  like the toggle does.
- Below `breakpoint` the page takes the whole width and the toggle, now at
  the start of `SidebarLayoutHeader`, opens the sidebar in a `Drawer` from
  the same side. Focus stays inside the drawer until it closes, then
  returns to the toggle; following a link in it closes it. Escape closes a
  peek or the drawer.
- The breakpoint is measured on the layout, not the window, so a layout in
  a narrow pane behaves like one on a phone.

## Styling

- Rows are 28px with `radii._4`; hover is `bgHover` on pointer devices
  only, current is `bgActive` and survives hover. Rows change background
  instantly.
- The `inset` page is a raised panel (`bgMain`, `radii._6`) on the
  sidebar’s `bgInset` ground.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do give the sidebar an `aria-label` and the layout a bounded height.
- Do put the page’s title or breadcrumbs in `SidebarLayoutHeader`.
- Do group rows under `SidebarGroupLabel` headings so people can scan for
  where they’re going.
- Do mark the current page with `active`, which also sets `aria-current` for
  screen readers.
- Do keep labels short, one or two words, so they fit without truncating.
- Do keep row actions, like a "More" button, for actions on that row.
- Do save the sidebar’s width with `autoSaveId`, so it stays as people left
  it.
- Do start the page’s own heading inside the content, as its first heading.
- Do check the narrow layout, where the sidebar becomes a drawer, at a phone
  width.
- Don't hide the only way to reach an action in `SidebarItemActions`;
  it is hidden until hover on pointer devices.
- Don't repeat the app’s name and logo in the sidebar header when a top bar
  already shows them.
- Don't use sidebar rows to filter the content on the page. Use a segmented
  control or filter buttons.
- Don't put a sidebar layout inside another one. It’s the outer frame of the
  page.
- Don't use a sidebar layout for a two-column area inside a page. That’s
  resizable panels or plain layout.
