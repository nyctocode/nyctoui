# Collapsible

> A trigger that shows and hides a panel, such as a sidebar section or a
> group of list rows.

Source: `src/components/collapsible.tsx`. Requires no other NyctoUI
component. npm: `@tabler/icons-react` (the caret). Built on ui-sdk's
Collapsible (`@ui-sdk/react/collapsible`).

## When to use

One section that opens and closes on its own: a sidebar group ("Your
teams"), a group of issues under a status header, "Show more" under a
paragraph.

Not for: a set of sections where opening one may close another (use
`Accordion`), or content that floats over the page (use a `Popover`).

## Good for

- A section of a sidebar, like Projects or Favorites, that folds away.
- Advanced options under a simple form, such as proxy settings in a network
  dialog.
- A long stack trace or log under an error message in a developer tool.
- Replies folded under a comment in a discussion thread.

## Anatomy

```tsx
<Collapsible>
  <CollapsibleTrigger />
  <CollapsiblePanel />
</Collapsible>
```

## Parts and props

Every part takes `sx` (StyleX styles merged last) and `render` (replaces
the rendered element, e.g. `render={<li />}`).

| Part | Renders | Props |
|---|---|---|
| `Collapsible` | `<div>` | `open` / `defaultOpen` (false) / `onOpenChange(open, details)`; `disabled` (ignores the trigger and dims it). |
| `CollapsibleTrigger` | `<button>` | `variant`: `'subtle'` (default; small muted label, caret after), `'header'` (full-width tinted row, caret first, for list groups) or `'bare'` (no styles; any control via `render`). `chevron` (true; never shown for bare). `nativeButton` (true; set false when `render` swaps in something other than a `<button>`). |
| `CollapsiblePanel` | `<div>` | `animated` (true; turn off where layout is measured right after a toggle); `hiddenUntilFound` (a closed panel stays findable by find-in-page, which opens it); `keepMounted` (keeps a closed panel in the DOM, hidden). |

Types: `CollapsibleProps`, `CollapsibleTriggerProps`,
`CollapsibleTriggerVariant`, `CollapsiblePanelProps`.

## Examples

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from 'nyctoui/collapsible'

<Collapsible defaultOpen>
  <CollapsibleTrigger>Your teams</CollapsibleTrigger>
  <CollapsiblePanel>
    <ul>
      <li>Design</li>
      <li>Engineering</li>
    </ul>
  </CollapsiblePanel>
</Collapsible>
```

A group header with an icon and a count:

```tsx
import { IconCircleHalf2 } from '@tabler/icons-react'

<Collapsible defaultOpen>
  <CollapsibleTrigger variant="header">
    <IconCircleHalf2 size={16} />
    In Progress
    <span>2</span>
  </CollapsibleTrigger>
  <CollapsiblePanel>
    <div>Define success metrics</div>
    <div>Draft onboarding emails</div>
  </CollapsiblePanel>
</Collapsible>
```

A custom trigger below the panel:

```tsx
import { Button } from 'nyctoui/button'

const [open, setOpen] = React.useState(false)

<Collapsible open={open} onOpenChange={setOpen}>
  <p>Issues move to Done when their pull request merges.</p>
  <CollapsiblePanel>
    <p>Draft pull requests move them to In Progress…</p>
  </CollapsiblePanel>
  <CollapsibleTrigger variant="bare" render={<Button variant="ghost" size="sm" />}>
    {open ? 'Show less' : 'Show more'}
  </CollapsibleTrigger>
</Collapsible>
```

Findable by the browser’s page search while closed:

```tsx
<Collapsible>
  <CollapsibleTrigger>Keyboard shortcuts</CollapsibleTrigger>
  <CollapsiblePanel hiddenUntilFound>
    <p>Press C to create an issue, and G then I to go to your inbox.</p>
  </CollapsiblePanel>
</Collapsible>
```

## Behavior and accessibility

- The trigger is a button with `aria-expanded` and `aria-controls`; Enter
  and Space toggle it.
- A closed panel is hidden from assistive technology and the tab order.
- The trigger carries `data-panel-open` while open; panel and trigger carry
  `data-disabled` when disabled.

## Styling

- The panel animates its height and clips its content while it does, so
  give content its own padding where focus rings need room. The animation
  is skipped under reduced motion.
- The caret rotates with the open state.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do use `variant="header"` for groups in a list and `subtle` for sidebar
  sections.
- Do use `hiddenUntilFound` for help text people may search for.
- Do give the trigger words that say what’s inside, and add hidden text when
  a custom trigger is only an icon.
- Do start it open with `defaultOpen` when people usually need what’s
  inside.
- Don't hide primary actions in a closed panel.
- Don't hide what people need to finish a task. Folded content is easy to
  miss.
- Don't nest collapsibles more than two levels deep.
- Don't use several collapsibles for a set of sections that should open one
  at a time. That’s an accordion.
