# Barcode

> A code to scan: a QR code, the code on a payment slip or boarding pass, or
> the bars on a product.

Source: `src/components/barcode.tsx`, with the formats in
`src/components/barcode-formats.ts`. Requires no other NyctoUI component.
npm: `etiket` (the encoder, pinned), beyond the setup packages.

`etiket` declares Node 24 or newer, but works on Node 20 and 22 too. On those,
npm prints an `EBADENGINE` warning you can ignore, and Yarn 1 needs
`yarn add etiket@1.1.0 --ignore-engines`.

## When to use

Showing something for a camera or a scanner to read: a link, a ticket, a
payment, a product number. This is the QR code component too.

Not for: reading codes. It only draws them.

## Good for

- A ticket, boarding pass or membership card shown at a door or a till.
- A bill in a Croatian invoicing or utility app, with the payment slip code a
  banking app scans.
- Two-factor setup, where an authenticator app scans the key.
- Product, shelf and parcel labels in a warehouse or shop system.

## Anatomy

```tsx
<Barcode format={qrCode} value="…" alt="…">
  {/* optional text printed under the code */}
</Barcode>
```

## Formats

Import the format next to the component: `import { Barcode, qrCode } from
'nyctoui/barcode'`. Each brings its own encoder, so an app ships only the ones
it uses.

| `format` | Use it for | Holds |
|---|---|---|
| `qrCode` | Links, anything a phone camera scans | Any text |
| `pdf417` | Payment slips (HUB-3), boarding passes, IDs | Any text |
| `aztec` | Transport tickets | Any text |
| `dataMatrix` | Small labels, parts | Any text |
| `code128` | Your own IDs, parcels | ASCII |
| `code39` | Older industrial labels | `A–Z 0–9 - . $ / + %` and space |
| `ean13`, `ean8`, `upcA` | Products | 13, 8 or 12 digits; leave the last one out and it is added |
| `itf` | Shipping cartons | An even number of digits |

For a format only known at runtime, such as a column in a database, look it up
in `barcodeFormats`, an object of every format by name. The names are the ones
the browser's `BarcodeDetector` uses: `qr_code`, `pdf417`, `aztec`,
`data_matrix`, `code_128`, `code_39`, `ean_13`, `ean_8`, `upc_a`, `itf`.

```tsx
import { Barcode, barcodeFormats, type BarcodeFormatName } from 'nyctoui/barcode'

<Barcode
  format={barcodeFormats[product.codeType as BarcodeFormatName]}
  value={product.code}
/>
```

- Importing `barcodeFormats` ships every encoder, about 34 KB gzipped. When you
  know the format, import it alone. If you only support a few, write your own
  object of those.
- A name it doesn't have shows `fallback`, as a bad value does.
- `errorCorrection`, `columns` and `logo` need a single format, such as
  `qrCode` or `barcodeFormats.qr_code`; with a looked-up one they are type
  errors.

## Parts and props

`Barcode` renders a `<div>` (the plate) holding an `<svg>`. Other props go to
the `<div>`.

| Prop | Type | Notes |
|---|---|---|
| `format` | `BarcodeFormat`, see above | Required. |
| `value` | `string` | Required. |
| `alt` | `string` | What scanning does. Default: the kind of code. |
| `children` | node | Text printed under the code. |
| `errorCorrection` | `'L' \| 'M' \| 'Q' \| 'H'` for `qrCode`; `0`–`8` for `pdf417` | QR defaults to `'M'` and is raised for free when the size allows. PDF417 picks one from the length. A type error on other formats. |
| `columns` | `number` | `pdf417` only: 1 to 30 data columns. |
| `logo` | node | `qrCode` only: a mark in a cleared square in the middle. Forces level `H`. |
| `fallback` | node | Shown when the value can't be drawn. Default `'Can’t show this code'`. |
| `render` | element or function | |
| `sx` | `StyleXStyles` | |

Types: `BarcodeFormat`, `BarcodeFormatName`.

## Examples

```tsx
import { Barcode, qrCode } from 'nyctoui/barcode'

<Barcode
  format={qrCode}
  value="https://example.com/invite/7f3k"
  alt="QR code that opens the invitation"
/>
```

A product, with its number:

```tsx
<Barcode format={ean13} value="5901234123457" alt="Product barcode">
  5 901234 123457
</Barcode>
```

A logo. Make it fill its box:

```tsx
<Barcode format={qrCode} value={url} alt="…" logo={<IconBolt size="100%" />} />
```

### Croatian payment slip (HUB-3)

A PDF417 with `columns={9}` and `errorCorrection={4}`. The value is 14 fields,
each ended by a line feed, the last one too. Cut a field that is too long; only
the amount is padded.

| # | Field | Max length |
|---|---|---|
| 1 | `HRVHUB30` | 8 |
| 2 | `EUR` | 3 |
| 3 | Amount in cents, padded with zeros to 15 digits | 15 |
| 4–6 | Payer: name, street and number, postcode and city | 30, 27, 27 |
| 7–9 | Payee: name, street and number, postcode and city | 25, 25, 27 |
| 10 | Payee's IBAN, no spaces | 21 |
| 11 | Reference model, such as `HR01` | 4 |
| 12 | Reference number | 22 |
| 13 | Purpose code (ISO 20022), such as `COST` | 4 |
| 14 | Description | 35 |

Leave an unknown field empty but keep its line feed. Allowed characters:
digits, the Croatian alphabet, Q W X Y, space and `, . : - + ? ' / ( )`.

```tsx
const value = [
  'HRVHUB30', 'EUR', String(cents).padStart(15, '0'),
  payer.name.slice(0, 30), payer.street.slice(0, 27), payer.city.slice(0, 27),
  payee.name.slice(0, 25), payee.street.slice(0, 25), payee.city.slice(0, 27),
  iban, 'HR01', reference, 'COST', description.slice(0, 35),
].map((field) => `${field}\n`).join('')

<Barcode format={pdf417} value={value} columns={9} errorCorrection={4} alt="Payment barcode" />
```

## Behavior and accessibility

- Drawn during render as SVG, on the server too. No canvas, no effect.
- The `<svg>` is an image named by `alt`. The logo is `aria-hidden`; children
  are read as text.
- A value that can't be drawn (wrong check digit, unsupported character, too
  long, empty) or an unknown format never throws: the plate
  shows `fallback` and the reason is logged with `console.error`.
- QR and PDF417 hold plain UTF-8 with no character set marker (ECI), as the
  HUB-3 sample does. An app that reads a PDF417 with Apple's Vision gets Č as
  two characters until it decodes the bytes as UTF-8.

## Styling

- The plate is white in both themes and in high contrast mode, because many
  scanners can't read light on dark. It sets `color-scheme: light` on itself.
- Square codes are 160px wide and grow to keep 2px per module. Bars and
  PDF417 are as wide as 2px per module makes them. All are capped at the
  container's width.
- Resize with `sx` and a `width` from `stylex.create`. The quiet zone is part
  of the drawing, so it scales along. Bars are 64px tall at any width.
- Override the plate with `sx`. No `className` or `style` props.
- Gzipped, the encoder for `qrCode` is about 7 KB, `pdf417` 16 KB,
  `dataMatrix` 6 KB, `aztec` 5 KB and each kind of bars 1 to 2 KB. Formats you
  don't import are left out of the build, and so is `barcodeFormats`.
- The code is in the server's HTML. Don't load it with `React.lazy` unless it
  sits behind a click, such as in a dialog.

## Do and don't

- Do pick the format the scanner on the other end expects. For a link that a
  phone camera opens, that's `qrCode`.
- Do offer the same value as text next to the code, with a `CopyButton`.
  Someone on their phone can't scan their own screen.
- Do say what scanning does in `alt`.
- Do print the number under product and parcel codes.
- Don't make it narrower than its default on a desktop page. Bars thinner
  than 2px blur together on a standard screen.
- Don't recolor the plate or lay something over the code. Use `logo`.
- Don't leave a code that holds a secret, such as a setup key, on screen once
  it's been used.
