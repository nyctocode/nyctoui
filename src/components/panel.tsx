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

// Items stack when the card itself is narrow, not the viewport, so a panel
// placed in a sidebar or a split view stacks too.
const NARROW = '@container (max-width: 520px)'

/* -------------------------------------------------------------------------- */
/* Panel                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * A titled group: a header with a title and description, then a card that
 * holds items or any other content. A `<section>` by default.
 */
export function Panel({ render, sx, ...props }: RenderProps<'section'>) {
  return renderElement('section', { ...props, ...stylex.props(styles.panel, sx) }, render)
}

/** Holds the title and description above the card. */
export function PanelHeader({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.header, sx) }, render)
}

/**
 * The panel's heading. An `<h2>` by default; pass `render={<h3 />}` to fit the
 * page's outline.
 */
export function PanelTitle({ render, sx, ...props }: RenderProps<'h2'>) {
  return renderElement('h2', { ...props, ...stylex.props(styles.title, sx) }, render)
}

/** Secondary text under the title. */
export function PanelDescription({ render, sx, ...props }: RenderProps<'p'>) {
  return renderElement('p', { ...props, ...stylex.props(styles.description, sx) }, render)
}

/**
 * The raised card. Put `PanelItem`s in it for divided rows, or any content
 * that brings its own layout.
 */
export function PanelContent({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.content, sx) }, render)
}

/* -------------------------------------------------------------------------- */
/* Item                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * One row of the card: text on the start side, actions on the end side.
 * Rows after the first get a hairline divider. Stacks when the card is narrow.
 */
export function PanelItem({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.item, sx) }, render)
}

/** The text column of an item: `PanelItemTitle` and `PanelItemDescription`. */
export function PanelItemContent({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.itemContent, sx) }, render)
}

/**
 * The item's label. Pass `render={<Label htmlFor="…" />}` when the item holds
 * a single control it names.
 */
export function PanelItemTitle({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.itemTitle, sx) }, render)
}

/** Secondary text under the item's title. */
export function PanelItemDescription({
  render,
  sx,
  ...props
}: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.itemDescription, sx) }, render)
}

/** Controls on the end side of an item. Wraps when there is not enough room. */
export function PanelItemActions({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.itemActions, sx) }, render)
}

const styles = stylex.create({
  panel: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._8,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.normal,
    color: colors.textPrimary,
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._1,
  },
  title: {
    margin: 0,
    fontSize: fontSizes.regular,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    textWrap: 'balance',
  },
  description: {
    margin: 0,
    color: colors.textTertiary,
    textWrap: 'pretty',
  },
  // Hairline ring and lift instead of a border; lighter than the page in dark.
  content: {
    containerType: 'inline-size',
    borderRadius: radii._5,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
  },
  item: {
    display: 'flex',
    flexDirection: { default: 'row', [NARROW]: 'column' },
    alignItems: { default: 'center', [NARROW]: 'stretch' },
    justifyContent: 'space-between',
    gap: { default: sizes._12, [NARROW]: sizes._6 },
    minHeight: sizes._32,
    paddingInline: sizes._8,
    paddingBlock: sizes._7,
    borderTopWidth: { default: borders.hairline, ':first-child': 0 },
    borderTopStyle: 'solid',
    borderTopColor: colors.borderTranslucentStrong,
  },
  // Keeps a readable minimum so the actions wrap before the label squeezes.
  itemContent: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: { default: '12rem', [NARROW]: 'auto' },
    minWidth: 0,
  },
  itemTitle: {
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
  },
  itemDescription: {
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
    color: colors.textTertiary,
  },
  itemActions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: { default: 'flex-end', [NARROW]: 'flex-start' },
    gap: sizes._4,
    minWidth: 0,
  },
})
