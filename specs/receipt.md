# Receipt

> A till receipt with the shop, the items, the total and how it was paid, on
> paper cut at the bottom, the top or both.

Source: `src/components/receipt.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Plain elements, most of them rendered
with ui-sdk's `renderElement` (`@ui-sdk/react/primitive`).

## When to use

Showing a finished sale the way a till prints it: an order confirmation, a
transaction's details, a preview of what gets printed or emailed.

Not for: a bill still to be paid, or an invoice with columns for tax and unit
price (use a `Table` in a `Panel`).

## Good for

- The order confirmation in a café or takeaway app, with the items and the
  tip.
- A sale in a point of sale dashboard, previewed before it’s printed or
  emailed.
- A transaction opened in a banking or expense app, showing what was bought.
- A parking, ticket or ride payment, with the time and the card it went on.

## Anatomy

```tsx
<Receipt>
  <ReceiptHeader>
    <ReceiptTitle />
    <ReceiptDescription />
  </ReceiptHeader>
  <ReceiptSeparator />
  <ReceiptItems>
    <ReceiptItem>
      <ReceiptItemNote />
    </ReceiptItem>
  </ReceiptItems>
  <ReceiptSeparator />
  <ReceiptLines>
    <ReceiptLine />
    <ReceiptTotal />
  </ReceiptLines>
  <ReceiptFooter />
</Receipt>
```

Every part is optional and they stack in the order written. Use as many
`ReceiptLines` as needed: one for the order number and date, one for the
totals, one for the payment.

## Parts and props

Every part takes `sx` (StyleX styles merged last) and the props of its
element. All but `ReceiptLine` and `ReceiptTotal` also take `render`.

| Part | Renders | Props |
|---|---|---|
| `Receipt` | `<article>` | `cut`: `'bottom'` (default), `'top'`, `'both'` or `'none'`; the edges cut to a sawtooth. |
| `ReceiptHeader` | `<div>` | Centered: a logo, the name, the address, a `Badge`. |
| `ReceiptTitle` | `<h2>` | 16px, medium. Pass `render={<h3 />}` to fit the page’s outline. |
| `ReceiptDescription` | `<p>` | 12px tertiary text. |
| `ReceiptSeparator` | `<hr>` | A dashed hairline. |
| `ReceiptItems` | `<ul>` | Holds `ReceiptItem`s. |
| `ReceiptItem` | `<li>` | Name as children. `quantity` (number): shown before the name as `2×`. `price` (node): the formatted amount for the whole line. |
| `ReceiptItemNote` | `<div>` | 12px tertiary text under the name, inside `ReceiptItem`. |
| `ReceiptLines` | `<dl>` | Holds `ReceiptLine`s and the `ReceiptTotal`. |
| `ReceiptLine` | `<div>` with `<dt>`, `<dd>` | Label as children. `value` (node, required). |
| `ReceiptTotal` | as `ReceiptLine` | 18px, medium. `value` (node, required). |
| `ReceiptFooter` | `<div>` | Centered 12px tertiary text. |

Type: `ReceiptCut`.

## Examples

```tsx
import {
  Receipt, ReceiptDescription, ReceiptFooter, ReceiptHeader, ReceiptItem,
  ReceiptItemNote, ReceiptItems, ReceiptLine, ReceiptLines, ReceiptSeparator,
  ReceiptTitle, ReceiptTotal,
} from 'nyctoui/receipt'

<Receipt aria-label="Receipt from Harbour Coffee">
  <ReceiptHeader>
    <ReceiptTitle>Harbour Coffee</ReceiptTitle>
    <ReceiptDescription>14 Quay Street, Dublin</ReceiptDescription>
  </ReceiptHeader>
  <ReceiptSeparator />
  <ReceiptItems>
    <ReceiptItem quantity={2} price="€7.60">
      Flat white
      <ReceiptItemNote>Oat milk</ReceiptItemNote>
    </ReceiptItem>
    <ReceiptItem quantity={1} price="€6.40">Almond croissant</ReceiptItem>
  </ReceiptItems>
  <ReceiptSeparator />
  <ReceiptLines>
    <ReceiptLine value="€12.33">Subtotal</ReceiptLine>
    <ReceiptLine value="€1.67">VAT 13.5%</ReceiptLine>
    <ReceiptTotal value="€14.00">Total</ReceiptTotal>
  </ReceiptLines>
  <ReceiptSeparator />
  <ReceiptLines>
    <ReceiptLine value="€14.00">Visa •••• 4021</ReceiptLine>
  </ReceiptLines>
  <ReceiptFooter>Thank you, see you soon</ReceiptFooter>
</Receipt>
```

Cut at both ends, as if torn from a roll:

```tsx
<Receipt cut="both" aria-label="Refund receipt">…</Receipt>
```

Unit prices, formatted from numbers:

```tsx
const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })

<ReceiptItem price={euro.format(item.quantity * item.unit)}>
  {item.name}
  <ReceiptItemNote>
    {item.quantity} × {euro.format(item.unit)}
  </ReceiptItemNote>
</ReceiptItem>
```

A QR code or a barcode, in the footer. This one needs `Barcode`. Turn its
shadow off so it looks printed on the paper:

```tsx
import { Barcode, code128, qrCode } from 'nyctoui/barcode'

const styles = stylex.create({
  footer: { gap: sizes._4 },
  qr: { width: sizes._64, boxShadow: 'none' },
  bars: { boxShadow: 'none' },
})

<ReceiptFooter sx={styles.footer}>
  <Barcode format={qrCode} value={url} alt="QR code that opens this receipt online" sx={styles.qr} />
  Scan to keep a digital copy
</ReceiptFooter>

<ReceiptFooter sx={styles.footer}>
  Returns within 30 days with this receipt
  <Barcode format={code128} value="20260314002231" alt="Barcode for returning this order" sx={styles.bars}>
    2026 0314 002231
  </Barcode>
</ReceiptFooter>
```

Up to 14 digits of `code128` fit the 320px paper at full size; letters take
twice the room.

## Behavior and accessibility

- Not interactive. It shows amounts as passed and doesn’t add them up or
  format them.
- Name the `<article>` with `aria-label`, or `aria-labelledby` pointing at
  the title’s `id`.
- Items are a list and lines a description list, so each label is read with
  its value. The paper layer is `aria-hidden`.
- A long name wraps and the price keeps its width. A value longer than 70%
  of the line wraps.

## Styling

- As wide as its container, up to 320px. Change it with
  `sx` and a `maxWidth` from `stylex.create`.
- Monospace (`fonts.monospace`): 14px items and lines, 12px notes.
- The surface is `bgCard` with a hairline and the lift of `shadows.paper`,
  a `filter` value, since a box shadow can’t follow the teeth. A
  `backgroundColor` in `sx` would paint a plain rectangle behind the paper,
  so don’t set one.
- Teeth are about 12px wide and 6px deep, stretched so that a whole number
  fits the width. Straight edges have `radii._4` corners.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do format every amount the same way, with the currency and two decimals,
  so the column lines up.
- Do follow the order of a printed slip: the shop, the items, the total,
  then how it was paid.
- Do use one `ReceiptTotal`, for the amount that was paid.
- Do show a discount or a refund as its own line with a minus sign:
  “−€1.50”.
- Do set `quantity` on every item or on none, so the names line up.
- Don't use it for a bill that’s still to be paid, or an invoice with tax
  columns.
- Don't put form fields or a pay button on the paper. Actions such as
  Download go below it.
- Don't cut the top edge when the receipt hangs from something, such as a
  header or a printer slot.
