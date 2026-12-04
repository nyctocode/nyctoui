# Breadcrumbs

> The trail from the top of the app to the current page, for the app
> header. Steps in the middle can fold into a dropdown.

Source: `src/components/breadcrumbs.tsx`. Requires `Dropdown`
(`dropdown.tsx`, for `BreadcrumbEllipsis`). npm: `@tabler/icons-react`
(chevron, dots). Links render through ui-sdk's `renderElement`
(`@ui-sdk/react/primitive`), so they take `render`.

## When to use

A page that sits deep in a hierarchy: a team’s project’s issue, a repo’s
branch, a settings sub-page. It tells people where they are and lets them
go up a level.

Not for: steps in a flow (use a stepper or headings), switching between
sibling views (use tabs or a `SegmentedControl`), or a flat app where
every page is one level deep.

## Good for

- The header of a file browser or a cloud storage app, from the drive down
  to the current folder.
- An admin panel several levels deep, such as Settings, Members, then one
  member.
- A product page in a large shop, showing the category it sits in.
- A docs site with nested sections, above the page title.

## Anatomy

```tsx
<Breadcrumbs>
  <BreadcrumbItem>
    <BreadcrumbLink />
  </BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbItem>
    <BreadcrumbEllipsis>
      <DropdownLinkItem />
    </BreadcrumbEllipsis>
  </BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbItem>
    <BreadcrumbPage />
  </BreadcrumbItem>
</Breadcrumbs>
```

Separators are siblings of the items, not inside them.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Breadcrumbs` | A `<nav>` landmark around an `<ol>`; other props go to the list. | `aria-label` (default `'Breadcrumb'`). |
| `BreadcrumbItem` | One step, as an `<li>`. | |
| `BreadcrumbLink` | A step people can go back to. Renders an `<a>`. | `href`; `render` (e.g. `render={<Link to="/" />}` for a router link); `icon` (before the label). |
| `BreadcrumbPage` | The current page. Not a link; carries `aria-current="page"`. | `icon`. |
| `BreadcrumbSeparator` | Sits between two items; hidden from screen readers. | `children` replaces the 14px chevron, e.g. with `/`. |
| `BreadcrumbEllipsis` | A `…` button that opens a `Dropdown` of hidden steps. Put `DropdownLinkItem`s inside, in trail order. | `aria-label` (default `'Show hidden pages'`); `side` (`'bottom'`); `align` (`'start'`). |

Types: `BreadcrumbsProps`, `BreadcrumbLinkProps`, `BreadcrumbPageProps`,
`BreadcrumbEllipsisProps`.

## Examples

```tsx
import {
  BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, Breadcrumbs,
} from 'nyctoui/breadcrumbs'

<Breadcrumbs>
  <BreadcrumbItem>
    <BreadcrumbLink render={<Link to="/settings" />}>Settings</BreadcrumbLink>
  </BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbItem>
    <BreadcrumbPage>Teams</BreadcrumbPage>
  </BreadcrumbItem>
</Breadcrumbs>
```

With icons and a slash separator:

```tsx
import { IconUsersGroup, IconBox } from '@tabler/icons-react'

<Breadcrumbs>
  <BreadcrumbItem>
    <BreadcrumbLink href="/design" icon={<IconUsersGroup size={16} />}>Design</BreadcrumbLink>
  </BreadcrumbItem>
  <BreadcrumbSeparator>/</BreadcrumbSeparator>
  <BreadcrumbItem>
    <BreadcrumbPage icon={<IconBox size={16} />}>Brand refresh</BreadcrumbPage>
  </BreadcrumbItem>
</Breadcrumbs>
```

Collapsed: keep the first step and the last two, fold the rest.

```tsx
import { BreadcrumbEllipsis } from 'nyctoui/breadcrumbs'
import { DropdownLinkItem } from 'nyctoui/dropdown'

<Breadcrumbs>
  <BreadcrumbItem>
    <BreadcrumbLink href="/engineering">Engineering</BreadcrumbLink>
  </BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbItem>
    <BreadcrumbEllipsis aria-label="Show 2 hidden pages">
      <DropdownLinkItem href="/projects">Projects</DropdownLinkItem>
      <DropdownLinkItem href="/mobile-app">Mobile app</DropdownLinkItem>
    </BreadcrumbEllipsis>
  </BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbItem>
    <BreadcrumbLink href="/sync-engine">Sync engine</BreadcrumbLink>
  </BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbItem>
    <BreadcrumbPage>ENG-1204 Retry failed uploads</BreadcrumbPage>
  </BreadcrumbItem>
</Breadcrumbs>
```

## Behavior and accessibility

- A `<nav>` landmark named “Breadcrumb”, with an ordered list inside.
- The current page has `aria-current="page"` and isn’t a link.
- Separators are `aria-hidden`, so screen readers read only the steps.
- The ellipsis is a real menu button: Enter, Space or the arrow keys open
  it, arrow keys move through the hidden steps, Escape closes it.

## Styling

- 14px text. Links are secondary text that turns primary on hover, with a
  24px-tall hover fill; the current page is primary. Separators are
  quaternary.
- The trail pulls in by the crumbs’ padding, so the first label lines up
  with the text above and below it.
- Long labels truncate with an ellipsis.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do end the trail with the current page.
- Do fold the middle once the trail is longer than four steps.
- Do put the trail above the page title, so people see where they are before
  they read.
- Do use the same words as the pages they link to: "Settings", not
  "Application settings page".
- Don't use breadcrumbs as the only navigation.
- Don't show a trail on a top-level page that has nowhere to go back to.
- Don't let the trail grow past five steps. If the app is that deep, the
  structure needs flattening.
