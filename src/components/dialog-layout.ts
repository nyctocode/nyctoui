import * as stylex from '@stylexjs/stylex'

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

/*
 * Styles shared by `Dialog` and `Drawer`. Both are modal panels with the same
 * inner layout: a header row (title, description, close
 * button at the end), an optional scrolling body between hairlines, and
 * right-aligned actions.
 */

const INLINE = sizes._10

export const surface = stylex.create({
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: colors.bgOverlay,
  },
  popup: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    overflow: 'hidden',
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    borderRadius: radii._6,
    backgroundColor: colors.bgPopover,
    backgroundClip: 'padding-box',
    boxShadow: shadows.dialog,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.normal,
    outlineStyle: 'none',
  },
})

export const layout = stylex.create({
  // Title and description stack in the first column; a close button, when
  // there is one, takes the second and lines up with the title.
  header: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    rowGap: sizes._2,
    flexShrink: 0,
    paddingInline: INLINE,
    paddingBlockStart: sizes._8,
    paddingBlockEnd: sizes._6,
  },
  title: {
    gridColumn: '1',
    margin: 0,
    fontSize: fontSizes.regular,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
    textWrap: 'balance',
  },
  description: {
    gridColumn: '1',
    margin: 0,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.normal,
    color: colors.textTertiary,
    textWrap: 'pretty',
  },
  // The icon button's own padding would push the glyph off the text edge;
  // the negative margin lines the X up with the body's right edge.
  close: {
    gridColumn: '2',
    gridRow: '1',
    marginInlineStart: sizes._6,
    marginInlineEnd: `calc(${sizes._2} * -1)`,
  },
  // Hairlines separate a body from the header and footer, but not from the
  // popup's own border, so a body that ends the popup draws no second line.
  body: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minHeight: 0,
    paddingInline: INLINE,
    paddingBlock: sizes._8,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    borderInlineWidth: 0,
    borderBlockStartWidth: { default: borders.hairline, ':first-child': 0 },
    borderBlockEndWidth: { default: borders.hairline, ':last-child': 0 },
    outlineStyle: 'none',
  },
  footer: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: sizes._4,
    flexShrink: 0,
    paddingInline: INLINE,
    paddingBlockStart: sizes._6,
    paddingBlockEnd: sizes._8,
  },
})

