import type * as React from 'react'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type RenderProps<Tag extends keyof React.JSX.IntrinsicElements> = WithSx<
  PartProps<Tag>
>

/* -------------------------------------------------------------------------- */
/* Receipt                                                                    */
/* -------------------------------------------------------------------------- */

export type ReceiptCut = 'none' | 'top' | 'bottom' | 'both'

export interface ReceiptProps extends Omit<RenderProps<'article'>, 'children'> {
  children?: React.ReactNode
  /**
   * Which edges are cut to the sawtooth a receipt printer leaves. The other
   * edges stay straight, with rounded corners. @default 'bottom'
   */
  cut?: ReceiptCut
}

/**
 * A till receipt: a narrow slip of paper with the shop, the items, the total
 * and how it was paid, in monospace. An `<article>`; name it with
 * `aria-label` or `aria-labelledby`. Amounts are shown as passed, so format
 * them first, with `Intl.NumberFormat` for example.
 */
export function Receipt({ cut = 'bottom', render, sx, children, ...props }: ReceiptProps) {
  return renderElement(
    'article',
    {
      ...props,
      ...stylex.props(styles.receipt, sx),
      children: (
        <>
          {/* The paper is a layer of its own: the teeth are a mask, which
              would clip the text's overflow and any focus ring with it. */}
          <span aria-hidden {...stylex.props(styles.paper, paperCuts[cut])} />
          {children}
        </>
      ),
    },
    render,
  )
}

/* -------------------------------------------------------------------------- */
/* Header and footer                                                          */
/* -------------------------------------------------------------------------- */

/** The shop at the top of the slip: a logo, its name, its address. Centered. */
export function ReceiptHeader({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.header, sx) }, render)
}

/**
 * The shop's name. An `<h2>` by default; pass `render={<h3 />}` to fit the
 * page's outline.
 */
export function ReceiptTitle({ render, sx, ...props }: RenderProps<'h2'>) {
  return renderElement('h2', { ...props, ...stylex.props(styles.title, sx) }, render)
}

/** Secondary text under the name: an address, a phone or tax number. */
export function ReceiptDescription({ render, sx, ...props }: RenderProps<'p'>) {
  return renderElement('p', { ...props, ...stylex.props(styles.note, sx) }, render)
}

/** The sign-off at the end of the slip: a thank you, the return policy. */
export function ReceiptFooter({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement(
    'div',
    { ...props, ...stylex.props(styles.header, styles.note, sx) },
    render,
  )
}

/** A dashed rule between two parts of the slip. */
export function ReceiptSeparator({ render, sx, ...props }: RenderProps<'hr'>) {
  return renderElement('hr', { ...props, ...stylex.props(styles.separator, sx) }, render)
}

/* -------------------------------------------------------------------------- */
/* Items                                                                      */
/* -------------------------------------------------------------------------- */

/** The list of what was bought, as a `<ul>` of `ReceiptItem`s. */
export function ReceiptItems({ render, sx, ...props }: RenderProps<'ul'>) {
  // Safari drops list semantics from an unstyled list without the role.
  return renderElement(
    'ul',
    { role: 'list', ...props, ...stylex.props(styles.items, sx) },
    render,
  )
}

export interface ReceiptItemProps extends Omit<RenderProps<'li'>, 'children'> {
  /** The item's name, with any `ReceiptItemNote` after it. */
  children?: React.ReactNode
  /**
   * How many were bought, shown before the name as `2×`. Set it on every item
   * or on none, so the names line up.
   */
  quantity?: number
  /** The formatted amount for the whole line, e.g. `€7.60`. */
  price?: React.ReactNode
}

/**
 * One thing bought: its name as children, its price at the end. Put an
 * option or the unit price in a `ReceiptItemNote` after the name.
 */
export function ReceiptItem({
  quantity,
  price,
  render,
  sx,
  children,
  ...props
}: ReceiptItemProps) {
  return renderElement(
    'li',
    {
      ...props,
      ...stylex.props(styles.row, sx),
      children: (
        <>
          {quantity != null && <span {...stylex.props(styles.quantity)}>{quantity}×</span>}
          <div {...stylex.props(styles.name)}>{children}</div>
          {price != null && <span {...stylex.props(styles.amount)}>{price}</span>}
        </>
      ),
    },
    render,
  )
}

/** A quiet line under an item's name: an option, a size, the unit price. */
export function ReceiptItemNote({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.note, sx) }, render)
}

/* -------------------------------------------------------------------------- */
/* Lines                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Label and value pairs, as a `<dl>`: the order number and date, the subtotal
 * and tax, the card. Holds `ReceiptLine`s and the `ReceiptTotal`.
 */
export function ReceiptLines({ render, sx, ...props }: RenderProps<'dl'>) {
  return renderElement('dl', { ...props, ...stylex.props(styles.lines, sx) }, render)
}

export interface ReceiptLineProps extends WithSx<React.ComponentProps<'div'>> {
  /** What the label stands for, at the end of the line, already formatted. */
  value: React.ReactNode
}

/** One label, as children, and its `value`. */
export function ReceiptLine({ value, sx, children, ...props }: ReceiptLineProps) {
  return (
    <div {...props} {...stylex.props(styles.row, styles.line, sx)}>
      <dt {...stylex.props(styles.name)}>{children}</dt>
      <dd {...stylex.props(styles.amount)}>{value}</dd>
    </div>
  )
}

/** The amount due or paid: a `ReceiptLine`, larger than the rest. */
export function ReceiptTotal({ sx, ...props }: ReceiptLineProps) {
  return <ReceiptLine {...props} sx={[styles.total, sx]} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// One right-angled tooth per tile, so it is half as deep as it is wide. Each
// wedge also fills the tile behind the tooth; with both edges cut, the two
// masks overlap in the middle and add up to the whole sheet. The degree at
// each side of a wedge is there to smooth its edge.
//
// Tiles start at the side edge: centered, the corners would land on a tip or
// between two teeth depending on whether the count is even.
const TEETH_TOP =
  'conic-gradient(from 135deg at top, transparent, black 1deg 89deg, transparent 90deg)'
const TEETH_BOTTOM =
  'conic-gradient(from -45deg at bottom, transparent, black 1deg 89deg, transparent 90deg)'

const styles = stylex.create({
  receipt: {
    position: 'relative',
    isolation: 'isolate',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._8,
    width: '100%',
    maxWidth: sizes._160,
    paddingInline: sizes._10,
    paddingBlock: sizes._12,
    fontFamily: fonts.monospace,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
    overflowWrap: 'anywhere',
  },
  /*
   * A box shadow follows the box, not the teeth, so the card ring and lift
   * are redrawn here: `::before` is the hairline, `::after` the sheet set one
   * stroke inside it, and the lift is a filter over the pair. Both layers
   * keep the full width, so `round` gives them the same teeth, and the sheet
   * is narrowed with a clip instead.
   */
  paper: {
    position: 'absolute',
    inset: 0,
    zIndex: -1,
    pointerEvents: 'none',
    filter: shadows.paper,
    '::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      backgroundColor: colors.borderTranslucentStrong,
    },
    '::after': {
      content: '""',
      position: 'absolute',
      insetInline: 0,
      insetBlock: borders.hairline,
      backgroundColor: colors.bgCard,
    },
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: sizes._1,
    textAlign: 'center',
    textWrap: 'balance',
  },
  title: {
    margin: 0,
    fontSize: fontSizes.regular,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
  },
  note: {
    margin: 0,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.normal,
    color: colors.textTertiary,
  },
  separator: {
    width: '100%',
    height: 0,
    margin: 0,
    borderWidth: 0,
    borderTopWidth: borders.hairline,
    borderTopStyle: 'dashed',
    borderTopColor: colors.borderControlHover,
  },
  items: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._4,
    margin: 0,
    padding: 0,
    listStyleType: 'none',
  },
  lines: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._2,
    margin: 0,
  },
  row: {
    display: 'flex',
    alignItems: 'baseline',
    gap: sizes._4,
  },
  line: {
    color: colors.textSecondary,
  },
  quantity: {
    flexShrink: 0,
    color: colors.textTertiary,
  },
  name: {
    flexGrow: 1,
    minWidth: 0,
  },
  // Keeps its width, so a long name wraps and a price never breaks. A value
  // longer than most of the line, such as a transaction ID, wraps too.
  amount: {
    flexShrink: 0,
    maxWidth: '70%',
    margin: 0,
    textAlign: 'end',
    fontVariantNumeric: 'tabular-nums',
  },
  total: {
    fontSize: fontSizes.large,
    fontWeight: fontWeights.medium,
    color: colors.textPrimary,
  },
})

const paperCuts = stylex.create({
  none: {
    '::before': { borderRadius: radii._4 },
    '::after': { clipPath: `inset(0 ${borders.hairline} round ${radii._4})` },
  },
  bottom: {
    '::before': {
      borderTopLeftRadius: radii._4,
      borderTopRightRadius: radii._4,
      maskImage: TEETH_BOTTOM,
      maskSize: `${sizes._6} 100%`,
      maskPosition: 'left bottom',
      maskRepeat: 'round no-repeat',
    },
    '::after': {
      clipPath: `inset(0 ${borders.hairline} round ${radii._4} ${radii._4} 0 0)`,
      maskImage: TEETH_BOTTOM,
      maskSize: `${sizes._6} 100%`,
      maskPosition: 'left bottom',
      maskRepeat: 'round no-repeat',
    },
  },
  top: {
    '::before': {
      borderBottomLeftRadius: radii._4,
      borderBottomRightRadius: radii._4,
      maskImage: TEETH_TOP,
      maskSize: `${sizes._6} 100%`,
      maskPosition: 'left top',
      maskRepeat: 'round no-repeat',
    },
    '::after': {
      clipPath: `inset(0 ${borders.hairline} round 0 0 ${radii._4} ${radii._4})`,
      maskImage: TEETH_TOP,
      maskSize: `${sizes._6} 100%`,
      maskPosition: 'left top',
      maskRepeat: 'round no-repeat',
    },
  },
  both: {
    '::before': {
      maskImage: `${TEETH_TOP}, ${TEETH_BOTTOM}`,
      maskSize: `${sizes._6} 51%`,
      maskPosition: 'left top, left bottom',
      maskRepeat: 'round no-repeat',
    },
    '::after': {
      clipPath: `inset(0 ${borders.hairline})`,
      maskImage: `${TEETH_TOP}, ${TEETH_BOTTOM}`,
      maskSize: `${sizes._6} 51%`,
      maskPosition: 'left top, left bottom',
      maskRepeat: 'round no-repeat',
    },
  },
})
