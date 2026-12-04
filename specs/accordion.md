# Accordion

> Sections that open from their headings, one or several at a time, for
> answers, settings or an outline.

Source: `src/components/accordion.tsx`. Requires no other NyctoUI
component. npm: `@tabler/icons-react` (the chevron). Built on ui-sdk's
Accordion (`@ui-sdk/react/accordion`).

## When to use

A stack of headed sections where people read one at a time: FAQs, grouped
settings, an outline.

Not for: a single section on its own (use `Collapsible`), or navigation
between views (use tabs or a sidebar).

## Good for

- An FAQ on a pricing page, where each question opens its answer.
- Grouped settings in a mobile app, such as Notifications, Privacy and
  Storage, where only one group is open at a time.
- Order details in a shop’s account area: shipping, payment and items, each
  folded under its own heading.
- A course outline in a learning app, with lessons listed under each
  chapter.

## Anatomy

```tsx
<Accordion>
  <AccordionItem>
    <AccordionTrigger />
    <AccordionPanel />
  </AccordionItem>
</Accordion>
```

## Parts and props

Every part takes `sx` (StyleX styles merged last).

| Part | Renders | Props |
|---|---|---|
| `Accordion` | `<div>` | `variant` (`'plain'` default: hairline dividers; `'card'`: the items in a card); `value` / `defaultValue` (`string[]`, the open items) / `onValueChange(value, details)`; `multiple` (false: one open at a time); `collapsible` (true; false keeps one item always open); `disabled`; `hiddenUntilFound` (closed panels stay findable by find-in-page, which opens them). |
| `AccordionItem` | `<div>` | `value` (identifies it in the accordion’s value); `disabled`; `onOpenChange(open, details)`. |
| `AccordionTrigger` | `<button>` inside a heading | `level` (`2`–`6`, default `3`): the heading level around the button. The chevron is built in. |
| `AccordionPanel` | `<div>` | `keepMounted` (keeps it in the DOM while closed); `contentSx` (styles for the padded box inside). |

Types: `AccordionVariant`, `AccordionProps`, `AccordionItemProps`,
`AccordionTriggerProps`, `AccordionPanelProps`.

## Examples

```tsx
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from 'nyctoui/accordion'

<Accordion defaultValue={['seats']}>
  <AccordionItem value="seats">
    <AccordionTrigger>How are seats counted?</AccordionTrigger>
    <AccordionPanel>
      A seat is anyone who has signed in during the billing period.
    </AccordionPanel>
  </AccordionItem>
  <AccordionItem value="export">
    <AccordionTrigger>Can I export my workspace?</AccordionTrigger>
    <AccordionPanel>Yes, from Settings › Data, as JSON or CSV.</AccordionPanel>
  </AccordionItem>
</Accordion>
```

In a card, standing on its own:

```tsx
<Accordion variant="card">…</Accordion>
```

Several open, with Expand all:

```tsx
import { Button } from 'nyctoui/button'

const sections = ['general', 'members', 'billing']
const [open, setOpen] = React.useState<Array<string>>(['general'])
const allOpen = open.length === sections.length

<Button size="sm" variant="ghost" onClick={() => setOpen(allOpen ? [] : sections)}>
  {allOpen ? 'Collapse all' : 'Expand all'}
</Button>
<Accordion multiple value={open} onValueChange={setOpen}>
  {sections.map((value) => (
    <AccordionItem key={value} value={value}>
      <AccordionTrigger>{value}</AccordionTrigger>
      <AccordionPanel>…</AccordionPanel>
    </AccordionItem>
  ))}
</Accordion>
```

A disabled item:

```tsx
<AccordionItem value="slack" disabled>
  <AccordionTrigger>Slack notifications</AccordionTrigger>
  <AccordionPanel>Connect Slack to set these up.</AccordionPanel>
</AccordionItem>
```

## Behavior and accessibility

- Each trigger is a button inside a heading (`h3` by default; set `level`
  to fit the page), so screen readers can jump between them. It has
  `aria-expanded` and controls its panel.
- Tab moves between triggers; Enter or Space opens or closes one.
- The value is always an array of open item values, even without
  `multiple`.
- A disabled item stays focusable, so it is still read out, but can’t open
  or close.

## Styling

- Panels animate their height on the same curve as `Collapsible` and skip
  it under reduced motion; the chevron rotates when open.
- `plain` separates items with hairlines; `card` puts them on the card
  surface.
- Data attributes: `[data-open]` on open items and their parts,
  `[data-disabled]`.
- Override with `sx` on any part, and `contentSx` for the panel’s padded
  box. No `className` or `style` props.

## Do and don't

- Do phrase triggers as the question or the section name.
- Do pick `level` so the headings fit the page outline.
- Do leave `multiple` off for FAQs and settings, where one open section is
  easier to follow. Turn it on when people compare sections side by side.
- Do open the section most people need with `defaultValue`, so the page
  doesn’t start as a wall of closed rows.
- Do use `variant="card"` or the plain dividers, not both plus a card of
  your own around each item.
- Don't nest accordions.
- Don't hide something people must read or fill in to finish a task, such as
  a required field or a price change. Show it.
- Don't fold a single short paragraph. A section that takes one line to show
  doesn’t need a trigger.
