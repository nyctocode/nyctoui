# Panel

> A titled card of rows, as on a settings page: text on one side, controls
> on the other.

Source: `src/components/panel.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Every part is a plain element rendered
with ui-sdk's `renderElement` (`@ui-sdk/react/primitive`), so each takes
`render`.

## When to use

Settings pages, account and billing pages, a list of integrations or keys:
groups of labelled rows, each with its own control or action.

Not for: data people sort or compare across columns (use `Table`), or a
single block of content with no rows (a `PanelContent` works, but a plain
card may be simpler).

## Good for

- An account settings page, with one panel each for Profile, Security and
  Notifications.
- A project’s danger zone, with Transfer and Delete rows.
- A list of connected integrations, each row with its status and a Manage
  button.
- A billing summary card with plan, renewal date and a change button.

## Anatomy

```tsx
<Panel>
  <PanelHeader>
    <PanelTitle />
    <PanelDescription />
  </PanelHeader>
  <PanelContent>
    <PanelItem>
      <PanelItemContent>
        <PanelItemTitle />
        <PanelItemDescription />
      </PanelItemContent>
      <PanelItemActions />
    </PanelItem>
  </PanelContent>
</Panel>
```

The header is optional. `PanelContent` is only the card surface, so it
takes any content, rows or not.

## Parts

Every part takes the props of its element, plus `render` and `sx`.

| Part | Renders | Notes |
|---|---|---|
| `Panel` | `<section>` | Holds the header and the card, 16px apart. |
| `PanelHeader` | `<div>` | Title and description above the card. |
| `PanelTitle` | `<h2>` | 16px, medium. Pass `render={<h3 />}` to fit the page’s outline. |
| `PanelDescription` | `<p>` | Tertiary text under the title. |
| `PanelContent` | `<div>` | The raised card (`bgCard`, `shadows.card`, `radii._5`); a size container for its rows. |
| `PanelItem` | `<div>` | One row, at least 64px tall. Rows after the first get a hairline divider. |
| `PanelItemContent` | `<div>` | The text column; keeps a 12rem minimum so actions wrap before the label squeezes. |
| `PanelItemTitle` | `<div>` | The row’s label, medium. Pass `render={<Label htmlFor="…" />}` when it names a single control. |
| `PanelItemDescription` | `<div>` | 12px tertiary text under the title. |
| `PanelItemActions` | `<div>` | Controls at the end of the row; they wrap when there isn’t room. |

## Examples

```tsx
import {
  Panel, PanelContent, PanelDescription, PanelHeader, PanelItem,
  PanelItemActions, PanelItemContent, PanelItemDescription, PanelItemTitle, PanelTitle,
} from 'nyctoui/panel'
import { Input } from 'nyctoui/input'
import { Label } from 'nyctoui/label'
import { Button } from 'nyctoui/button'

<Panel>
  <PanelHeader>
    <PanelTitle>General</PanelTitle>
    <PanelDescription>Settings that apply to the whole team.</PanelDescription>
  </PanelHeader>
  <PanelContent>
    <PanelItem>
      <PanelItemContent>
        <PanelItemTitle render={<Label htmlFor="team-name" />}>Team name</PanelItemTitle>
        <PanelItemDescription>Shown in the sidebar and in URLs</PanelItemDescription>
      </PanelItemContent>
      <PanelItemActions>
        <Input id="team-name" defaultValue="Engineering" />
      </PanelItemActions>
    </PanelItem>
    <PanelItem>
      <PanelItemContent>
        <PanelItemTitle>Delete team</PanelItemTitle>
        <PanelItemDescription>Removes its issues, cycles and projects</PanelItemDescription>
      </PanelItemContent>
      <PanelItemActions>
        <Button variant="ghost">Archive instead</Button>
        <Button variant="danger">Delete</Button>
      </PanelItemActions>
    </PanelItem>
  </PanelContent>
</Panel>
```

Rows as links, through `render`:

```tsx
<PanelContent>
  {pages.map((page) => (
    <PanelItem key={page.to} render={<Link to={page.to} />}>
      <PanelItemContent>
        <PanelItemTitle>{page.title}</PanelItemTitle>
        <PanelItemDescription>{page.description}</PanelItemDescription>
      </PanelItemContent>
      <PanelItemActions>
        <IconChevronRight size={16} aria-hidden />
      </PanelItemActions>
    </PanelItem>
  ))}
</PanelContent>
```

Add a hover fill to link rows through `sx` (`backgroundColor: { default:
'transparent', ':hover': colors.bgHover }`); rows have none of their own.

## Behavior and accessibility

- No behavior: plain elements, so rows can be links, list items or form
  groups through `render`.
- `PanelTitle` is a heading; give the page a sensible outline.
- Name each control: render `PanelItemTitle` as a `Label` for a single
  control, or give the control its own `aria-label`.

## Styling

- Rows stack (text above actions) when the card is narrower than 520px.
  It is a container query on `PanelContent`, not the viewport, so a panel
  in a split view or a sidebar stacks too.
- Raised surface: lighter than the page in dark mode, with a hairline ring
  and lift instead of a border.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do keep one control or a small action group per row.
- Do put destructive rows last, with the danger button at the end.
- Do give each panel a `PanelTitle` that names one group of settings.
- Do write each row’s title as what it controls, and put any detail in
  `PanelItemDescription`.
- Do check the panel at a narrow width; rows stack when the card gets
  narrow.
- Don't nest panels.
- Don't use a panel to frame every part of a page. Headings and space can
  group things without a border.
- Don't mix unrelated settings in one panel because they fit.
