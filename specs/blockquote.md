# Blockquote

> Words quoted from someone else, set in running text or on their own, with
> an optional attribution.

Source: `src/components/blockquote.tsx`. Requires no other NyctoUI
component. npm: none beyond the setup packages. Plain HTML; no ui-sdk part.

## When to use

A quotation: a customer, a support thread, a book, a design principle
someone wrote down.

Not for: a tip or a warning of your own (use a `Callout`), or indenting and
highlighting text. A blockquote tells screen readers the words are someone
else’s.

## Anatomy

```tsx
<BlockquoteFigure>
  <Blockquote />
  <BlockquoteCaption />
</BlockquoteFigure>
```

`Blockquote` works alone; the figure and caption add an attribution.

## Parts and props

Every part takes `sx` (StyleX styles merged last) and the props of the
element it renders.

| Part | Renders | Props |
|---|---|---|
| `Blockquote` | `<blockquote>` | `variant`: `'rule'` (default; inside running text, against a hairline at the start edge) or `'pull'` (20px, no rule, on its own). `cite`: the source’s URL. |
| `BlockquoteFigure` | `<figure>` | Holds the quote and its caption, stacked with a small gap. |
| `BlockquoteCaption` | `<figcaption>` | The attribution, in 14px tertiary text. |

Type: `BlockquoteVariant`.

## Examples

In running text:

```tsx
import { Blockquote } from 'nyctoui/blockquote'

<p>The support thread summed it up better than the release notes did:</p>
<Blockquote>
  Every export used to time out on our largest board. This week it finished
  in under a minute.
</Blockquote>
```

With an attribution. The title of a work goes in `<cite>`, the URL in the
quote’s `cite` attribute:

```tsx
import { Blockquote, BlockquoteCaption, BlockquoteFigure } from 'nyctoui/blockquote'

<BlockquoteFigure>
  <Blockquote cite="https://handbook.example/docs">
    Write the docs first. If the explanation is hard to write, the API is
    probably hard to use.
  </Blockquote>
  <BlockquoteCaption>
    — Platform team, <cite>Engineering Handbook</cite>
  </BlockquoteCaption>
</BlockquoteFigure>
```

A pull quote, standing on its own. Write the quotation marks yourself, as
typographic ones:

```tsx
<BlockquoteFigure>
  <Blockquote variant="pull">“…”</Blockquote>
  <BlockquoteCaption>Name, role</BlockquoteCaption>
</BlockquoteFigure>
```

## Behavior and accessibility

- `<blockquote>` marks the text as a quotation; `<figure>` and
  `<figcaption>` tie the attribution to it.
- Not interactive.

## Styling

- `rule`: inherits the surrounding font size and line height, secondary
  text color, a hairline rule at the inline start and padding after it.
- `pull`: 20px (`fontSizes.title3`) primary text, `text-wrap: pretty`.
- Always upright, never italic: a slanted fallback of the font reads as a
  rendering fault.
- Margins are reset; the surrounding layout spaces it.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do put the attribution in `BlockquoteCaption`, outside the quote.
- Don't use a blockquote only to indent text or to draw attention.
- Don't quote real people or customers you can’t attribute.
