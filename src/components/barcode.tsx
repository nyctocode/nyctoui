import * as React from 'react'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  colors,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'
import type {
  BarcodeFormat,
  BarcodeFormatName,
  EncodedBarcode,
} from './barcode-formats'

export {
  aztec,
  barcodeFormats,
  code128,
  code39,
  dataMatrix,
  ean13,
  ean8,
  itf,
  pdf417,
  qrCode,
  upcA,
} from './barcode-formats'
export type { BarcodeFormat, BarcodeFormatName }

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

interface BarcodeBaseProps extends Omit<WithSx<PartProps<'div'>>, 'children'> {
  /** The text or number the code holds. */
  value: string
  /**
   * What scanning the code does, for people who can't see it: “QR code that
   * opens the invitation”. The kind of code by default.
   */
  alt?: string
  /** Printed under the code: its digits, a ticket number, a name. */
  children?: React.ReactNode
  /**
   * Shown in place of a code that can't be drawn, because the value is too
   * long, has a wrong check digit or characters the format doesn't have.
   * @default 'Can’t show this code'
   */
  fallback?: React.ReactNode
}

interface QrCodeProps {
  format: BarcodeFormat<'qr_code'>
  /**
   * How much of the code can be damaged and still scan: about 7%, 15%, 25% or
   * 30%. Raised for free when the code stays the same size, and always `H`
   * with a `logo`. @default 'M'
   */
  errorCorrection?: 'L' | 'M' | 'Q' | 'H'
  /** A mark in a cleared square in the middle. Make it fill its box. */
  logo?: React.ReactNode
  columns?: never
}

interface Pdf417Props {
  format: BarcodeFormat<'pdf417'>
  /** 0 to 8, each level doubling the last. Picked from the length by default. */
  errorCorrection?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  /** Data columns, 1 to 30: more make it wider and shorter. */
  columns?: number
  logo?: never
}

interface PlainFormatProps {
  /** The kind of code, imported from this file: `qrCode`, `ean13`. */
  format: BarcodeFormat
  errorCorrection?: never
  columns?: never
  logo?: never
}

export type BarcodeProps = BarcodeBaseProps &
  (QrCodeProps | Pdf417Props | PlainFormatProps)

/**
 * A code to scan: a QR code, the PDF417 of a payment slip or boarding pass,
 * or the bars on a product. Drawn as SVG on a white plate that stays white in
 * dark mode, because many scanners can't read light bars on a dark ground.
 *
 * Import the `format` too, such as `qrCode` or `pdf417`. Each brings its own
 * encoder, so an app ships only the ones it uses.
 */
export function Barcode({
  format,
  value,
  errorCorrection,
  columns,
  logo,
  alt,
  fallback = 'Can’t show this code',
  render,
  sx,
  children,
  ...props
}: BarcodeProps) {
  const hasLogo = logo != null && logo !== false
  const { code, error } = React.useMemo((): {
    code?: EncodedBarcode
    error?: unknown
  } => {
    try {
      // The types rule this out, but a name looked up from data can miss.
      if (!format) throw new Error('The format is unknown.')
      // Some encoders draw an empty code, which scans as nothing.
      if (value === '') throw new Error('The value is empty.')
      return { code: format.encode(value, { errorCorrection, columns, logo: hasLogo }) }
    } catch (cause) {
      return { error: cause }
    }
  }, [format, value, errorCorrection, columns, hasLogo])

  // The value is often data, so a bad one must not take the page down. The
  // reason goes to the console, for whoever passed it.
  React.useEffect(() => {
    if (error) console.error(`Barcode (${format?.name ?? 'no format'}):`, error)
  }, [error, format])

  if (!code) {
    return renderElement(
      'div',
      {
        ...props,
        ...stylex.props(styles.plate, styles.invalid, sx),
        children: fallback,
      },
      render,
    )
  }

  const linear = code.shape === 'linear'
  return renderElement(
    'div',
    {
      ...props,
      ...stylex.props(
        styles.plate,
        code.shape === 'square' ? styles.square(code.width) : styles.wide(code.width),
        sx,
      ),
      children: (
        <>
          <div {...stylex.props(styles.code, linear && styles.linear)}>
            <svg
              role="img"
              aria-label={alt ?? format.label}
              viewBox={`0 0 ${code.width} ${code.height}`}
              preserveAspectRatio={linear ? 'none' : undefined}
              {...stylex.props(styles.svg, linear && styles.bars)}
            >
              <path d={code.path} fillRule="evenodd" />
            </svg>
            {code.hole > 0 && (
              // Half a module of air on each side of the mark.
              <span
                aria-hidden
                {...stylex.props(styles.logo((code.hole - 1) / code.width))}
              >
                {logo}
              </span>
            )}
          </div>
          {children != null && (
            <div
              {...stylex.props(
                styles.caption,
                code.shape !== 'square' && styles.captionClose,
              )}
            >
              {children}
            </div>
          )}
        </>
      ),
    },
    render,
  )
}

const styles = stylex.create({
  // `color-scheme` pins every token on the plate to its light value, and high
  // contrast mode is kept from inverting it.
  plate: {
    colorScheme: 'light',
    forcedColorAdjust: 'none',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    maxWidth: '100%',
    overflow: 'hidden',
    borderRadius: radii._6,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
    color: colors.textPrimary,
    fontFamily: fonts.monospace,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.normal,
  },
  // One grid unit (2px) per module is about the least a phone reads off a
  // screen, so a code that holds a lot grows past its usual 160px.
  square: (modules: number) => ({
    width: `max(${sizes._80}, calc(${sizes._1} * ${modules}))`,
  }),
  wide: (modules: number) => ({
    width: `calc(${sizes._1} * ${modules})`,
  }),
  invalid: {
    alignItems: 'center',
    justifyContent: 'center',
    width: sizes._80,
    minHeight: sizes._40,
    padding: sizes._6,
    fontFamily: fonts.regular,
    textAlign: 'center',
    textWrap: 'balance',
    color: colors.textTertiary,
  },
  code: {
    position: 'relative',
  },
  linear: {
    paddingBlock: sizes._6,
  },
  svg: {
    display: 'block',
    width: '100%',
    height: 'auto',
    fill: 'currentColor',
  },
  bars: {
    height: sizes._32,
  },
  logo: (share: number) => ({
    position: 'absolute',
    inset: 0,
    margin: 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    width: `${share * 100}%`,
    height: `${share * 100}%`,
  }),
  caption: {
    paddingInline: sizes._6,
    paddingBottom: sizes._6,
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'center',
    textWrap: 'balance',
    overflowWrap: 'anywhere',
  },
  // The 12px under bars and PDF417 is more than they need, so their text
  // moves up to 8px. Square codes need all of their margin.
  captionClose: {
    marginTop: `calc(${sizes._2} * -1)`,
  },
})
