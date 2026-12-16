import {
  encodeCode128,
  encodeCode39,
  encodeEAN13,
  encodeEAN8,
  encodeITF,
  encodeUPCA,
} from 'etiket/barcode'
import { encodeAztec } from 'etiket/aztec'
import { encodeDataMatrix } from 'etiket/datamatrix'
import { encodePDF417 } from 'etiket/pdf417'
import { encodeQRSymbol } from 'etiket/qr'

/*
 * Each format is an object that carries its own encoder, so a bundler keeps
 * only the formats an app imports. `barcodeFormats` lists them all, so nothing
 * else may use it: that would put every encoder back into every app.
 *
 * An encoder turns a value into the outline of a code, in modules: the width
 * of its narrowest bar or smallest square. This is the only file that knows
 * the encoder package. No DOM, so it runs on the server too.
 */

export interface EncodedBarcode {
  /** `linear` codes are one row of bars, stretched to any height. */
  shape: 'square' | 'stacked' | 'linear'
  /** Size in modules, quiet zone included. */
  width: number
  height: number
  /** SVG path data, to fill with the even-odd rule. */
  path: string
  /** Side of the cleared square in the middle, or 0. */
  hole: number
}

export interface EncodeOptions {
  errorCorrection?: string | number
  columns?: number
  /** Clear the middle of a QR code for a logo. */
  logo?: boolean
}

export interface BarcodeFormat<Name extends string = string> {
  /** What the browser's `BarcodeDetector` calls the format. */
  name: Name
  /** Names the code for a screen reader when there is no `alt`. */
  label: string
  /** Throws when the format can't hold the value, or a check digit is wrong. */
  encode: (value: string, options: EncodeOptions) => EncodedBarcode
}

type Matrix = Array<Array<boolean>>

// The empty margin a scanner needs around each code, in modules. At least the
// standard's minimum; PDF417 asks for 2 and gets the plate's 12px instead.
const QUIET = { qr_code: 4, aztec: 2, data_matrix: 2, pdf417: 6, linear: 11 }

// PDF417 rows are three times as tall as a module is wide, the ratio its
// standard recommends and payment slips require.
const PDF417_ROW_HEIGHT = 3

/* -------------------------------------------------------------------------- */
/* Formats                                                                    */
/* -------------------------------------------------------------------------- */

/** Links, and anything a phone camera scans. */
export const qrCode: BarcodeFormat<'qr_code'> = {
  name: 'qr_code',
  label: 'QR code',
  encode: (value, { errorCorrection = 'M', logo = false }) => {
    const { modules } = encodeQRSymbol(value, {
      // A logo hides modules, which the highest level can rebuild.
      ecLevel: logo ? 'H' : (errorCorrection as 'L' | 'M' | 'Q' | 'H'),
      // Takes a higher level when it fits in the same size.
      boostEcc: true,
    })
    return qrOutline(modules, logo)
  },
}

/** Payment slips, boarding passes, ID cards. */
export const pdf417: BarcodeFormat<'pdf417'> = {
  name: 'pdf417',
  label: 'PDF417 barcode',
  encode: (value, { errorCorrection, columns }) => {
    const { matrix } = encodePDF417(utf8AsLatin9(value), {
      ecLevel: errorCorrection as number | undefined,
      columns,
    })
    return symbol('stacked', matrix, QUIET.pdf417, PDF417_ROW_HEIGHT)
  },
}

/** Transport tickets. */
export const aztec: BarcodeFormat<'aztec'> = {
  name: 'aztec',
  label: 'Aztec code',
  encode: (value) => symbol('square', encodeAztec(value), QUIET.aztec),
}

/** Small labels and parts. */
export const dataMatrix: BarcodeFormat<'data_matrix'> = {
  name: 'data_matrix',
  label: 'Data Matrix code',
  encode: (value) => symbol('square', encodeDataMatrix(value), QUIET.data_matrix),
}

/** Your own IDs, parcels. Holds ASCII. */
export const code128: BarcodeFormat<'code_128'> = {
  name: 'code_128',
  label: 'Barcode',
  encode: (value) => linear(encodeCode128(value)),
}

/** Older industrial labels. Capitals, digits and a few signs. */
export const code39: BarcodeFormat<'code_39'> = {
  name: 'code_39',
  label: 'Barcode',
  encode: (value) => linear(encodeCode39(value)),
}

/** Products: 13 digits, or 12 to have the check digit added. */
export const ean13: BarcodeFormat<'ean_13'> = {
  name: 'ean_13',
  label: 'Barcode',
  encode: (value) => linear(encodeEAN13(value).bars),
}

/** Small products: 8 digits, or 7 to have the check digit added. */
export const ean8: BarcodeFormat<'ean_8'> = {
  name: 'ean_8',
  label: 'Barcode',
  encode: (value) => linear(encodeEAN8(value).bars),
}

/** Products in North America: 12 digits, or 11 to have the check digit added. */
export const upcA: BarcodeFormat<'upc_a'> = {
  name: 'upc_a',
  label: 'Barcode',
  encode: (value) => linear(encodeUPCA(value).bars),
}

/** Shipping cartons. An even number of digits. */
export const itf: BarcodeFormat<'itf'> = {
  name: 'itf',
  label: 'Barcode',
  encode: (value) => {
    // ITF stores digits in pairs. The encoder would put a 0 in front, and the
    // code would scan as another number.
    if (value.length % 2 !== 0) {
      throw new Error('ITF needs an even number of digits.')
    }
    return linear(encodeITF(value))
  },
}

/**
 * Every format by its name, for one that is only known at runtime, such as a
 * column in a database. Importing this ships all the encoders; when you know
 * the format, import it alone.
 */
export const barcodeFormats = {
  qr_code: qrCode,
  pdf417,
  aztec,
  data_matrix: dataMatrix,
  code_128: code128,
  code_39: code39,
  ean_13: ean13,
  ean_8: ean8,
  upc_a: upcA,
  itf,
}

export type BarcodeFormatName = keyof typeof barcodeFormats

/**
 * The value's UTF-8 bytes, each written as the ISO 8859-15 character that
 * stands for it. The encoder stores 8859-15 text byte for byte, so the symbol
 * holds plain UTF-8. Given “Č” directly it would add a character set marker
 * (ECI), which the symbols on Croatian payment slips don't have and some
 * scanners type out as text; “Ž” alone it would store as 8859-15.
 */
function utf8AsLatin9(value: string) {
  return Array.from(
    new TextEncoder().encode(value),
    (byte) => LATIN9[byte] ?? String.fromCharCode(byte),
  ).join('')
}

// Where ISO 8859-15 differs from the first 256 code points. Written out
// because not every server runtime's `TextDecoder` knows the encoding.
const LATIN9: Partial<Record<number, string>> = {
  0xa4: '€',
  0xa6: 'Š',
  0xa8: 'š',
  0xb4: 'Ž',
  0xb8: 'ž',
  0xbc: 'Œ',
  0xbd: 'œ',
  0xbe: 'Ÿ',
}

/* -------------------------------------------------------------------------- */
/* Outlines                                                                   */
/* -------------------------------------------------------------------------- */

function rect(x: number, y: number, width: number, height: number) {
  return `M${x} ${y}h${width}v${height}h${-width}z`
}

function roundedRect(x: number, y: number, size: number, r: number) {
  const side = size - 2 * r
  const corner = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`
  return (
    `M${x + r} ${y}h${side}${corner(r, r)}v${side}${corner(-r, r)}` +
    `h${-side}${corner(-r, -r)}v${-side}${corner(r, -r)}z`
  )
}

/**
 * Dark modules as rectangles. A run that repeats on the next rows is one tall
 * rectangle, which keeps the path short and leaves no hairline between rows.
 */
function rects(matrix: Matrix, quiet: number, rowHeight: number) {
  let path = ''
  let open = new Map<string, { x: number; y: number; width: number }>()
  for (let y = 0; y <= matrix.length; y++) {
    const row = matrix[y] ?? []
    const runs: typeof open = new Map()
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue
      const start = x
      while (row[x + 1]) x++
      const key = `${start}-${x}`
      runs.set(key, open.get(key) ?? { x: start, y, width: x - start + 1 })
    }
    for (const [key, run] of open) {
      if (runs.has(key)) continue
      path += rect(
        run.x + quiet,
        run.y * rowHeight + quiet,
        run.width,
        (y - run.y) * rowHeight,
      )
    }
    open = runs
  }
  return path
}

function symbol(
  shape: 'square' | 'stacked',
  matrix: Matrix,
  quiet: number,
  rowHeight = 1,
): EncodedBarcode {
  return {
    shape,
    width: matrix[0].length + 2 * quiet,
    height: matrix.length * rowHeight + 2 * quiet,
    path: rects(matrix, quiet, rowHeight),
    hole: 0,
  }
}

/** Bar and space widths, alternating from a bar, as one row a unit tall. */
function linear(bars: Array<number>): EncodedBarcode {
  let x = QUIET.linear
  let path = ''
  bars.forEach((width, index) => {
    if (index % 2 === 0) path += rect(x, 0, width, 1)
    x += width
  })
  return { shape: 'linear', width: x + QUIET.linear, height: 1, path, hole: 0 }
}

const EYE = 7

/** The three corner eyes get rounded corners; everything else stays square. */
function qrOutline(modules: Matrix, logo: boolean): EncodedBarcode {
  const size = modules.length
  const quiet = QUIET.qr_code

  // About a quarter of the side, so a sixteenth of the area. Odd like the
  // symbol, so it centers on whole modules.
  const hole = logo ? 2 * Math.floor(size / 8) + 1 : 0
  const from = (size - hole) / 2
  const far = size - EYE
  const cleared = (x: number, y: number) =>
    (x < EYE && y < EYE) ||
    (x >= far && y < EYE) ||
    (x < EYE && y >= far) ||
    (x >= from && x < from + hole && y >= from && y < from + hole)

  const rest = modules.map((row, y) => row.map((dark, x) => dark && !cleared(x, y)))
  const eyes = [
    [0, 0],
    [far, 0],
    [0, far],
  ].map(
    ([x, y]) =>
      roundedRect(x + quiet, y + quiet, EYE, 2) +
      roundedRect(x + quiet + 1, y + quiet + 1, EYE - 2, 1.25) +
      roundedRect(x + quiet + 2, y + quiet + 2, EYE - 4, 0.75),
  )

  return {
    shape: 'square',
    width: size + 2 * quiet,
    height: size + 2 * quiet,
    path: eyes.join('') + rects(rest, quiet, 1),
    hole,
  }
}
