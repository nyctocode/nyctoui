import type * as React from 'react'
import {
  ScrollArea as UiScrollArea,
  ScrollAreaContent as UiScrollAreaContent,
  ScrollAreaScrollbar as UiScrollAreaScrollbar,
  ScrollAreaThumb as UiScrollAreaThumb,
  ScrollAreaViewport as UiScrollAreaViewport,
} from '@ui-sdk/react/scroll-area'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import { borders, colors, media, motion, radii, sizes } from '../styles/tokens.stylex'
import { scrollAreaRoot } from '../styles/markers.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type ScrollAreaProps = WithSx<
  React.ComponentProps<typeof UiScrollArea>
>

/**
 * Groups a viewport and its scrollbars. Size it from outside, with `sx` or
 * the layout around it.
 */
export function ScrollArea({ sx, ...props }: ScrollAreaProps) {
  return (
    <UiScrollArea
      type="hover"
      {...props}
      {...stylex.props(styles.root, scrollAreaRoot, sx)}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Viewport and content                                                       */
/* -------------------------------------------------------------------------- */

export interface ScrollAreaViewportProps
  extends WithSx<React.ComponentProps<typeof UiScrollAreaViewport>> {
  /**
   * Fades content at an edge that has more to scroll to. The fade grows with
   * the distance scrolled, so content at rest against an edge stays opaque.
   * @default true
   */
  fade?: boolean
}

/** The element that actually scrolls. Holds one `ScrollAreaContent`. */
export function ScrollAreaViewport({
  fade = true,
  sx,
  ...props
}: ScrollAreaViewportProps) {
  return (
    <UiScrollAreaViewport
      {...props}
      {...stylex.props(styles.viewport, fade && styles.fade, sx)}
    />
  )
}

export type ScrollAreaContentProps = WithSx<
  React.ComponentProps<typeof UiScrollAreaContent>
>

/**
 * Wraps what scrolls, so the area can watch it for size changes. Put padding
 * here, so the scrollbar overlays it instead of eating into it.
 */
export function ScrollAreaContent({ sx, ...props }: ScrollAreaContentProps) {
  return <UiScrollAreaContent {...props} {...stylex.props(styles.content, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Scrollbar and thumb                                                        */
/* -------------------------------------------------------------------------- */

export interface ScrollAreaScrollbarProps
  extends WithSx<React.ComponentProps<typeof UiScrollAreaScrollbar>> {
  /**
   * `auto` slides the bar in while the area is hovered or scrolled and tucks
   * it away shortly after; `always` keeps it in place.
   * @default 'auto'
   */
  visibility?: 'auto' | 'always'
}

/**
 * A thin overlay scrollbar for one axis. Renders a `ScrollAreaThumb` unless
 * you pass your own. Leave it out and the area still scrolls, with no bar.
 */
export function ScrollAreaScrollbar({
  orientation = 'vertical',
  visibility = 'auto',
  sx,
  children,
  ...props
}: ScrollAreaScrollbarProps) {
  const vertical = orientation === 'vertical'
  return (
    <UiScrollAreaScrollbar
      {...props}
      orientation={orientation}
      {...stylex.props(
        styles.scrollbar,
        vertical ? styles.scrollbarY : styles.scrollbarX,
        visibility === 'always' && styles.scrollbarAlways,
        sx,
      )}
    >
      {children ?? <ScrollAreaThumb />}
    </UiScrollAreaScrollbar>
  )
}

export type ScrollAreaThumbProps = WithSx<
  React.ComponentProps<typeof UiScrollAreaThumb>
>

/**
 * The draggable thumb. It darkens a step on hover and again while held;
 * override the steps with `opacity` keys in `sx`.
 */
export function ScrollAreaThumb({ sx, ...props }: ScrollAreaThumbProps) {
  return <UiScrollAreaThumb {...props} {...stylex.props(styles.thumb, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Fade length at each edge.
const FADE = sizes._8

// One gradient per axis, intersected. An axis with no overflow has both
// distances at 0, so its gradient is solid and leaves the other alone.
const fadeY = `linear-gradient(to bottom, transparent 0, black min(${FADE}, var(--scroll-area-overflow-y-start, 0px)), black calc(100% - min(${FADE}, var(--scroll-area-overflow-y-end, 0px))), transparent 100%)`
const fadeX = `linear-gradient(to right, transparent 0, black min(${FADE}, var(--scroll-area-overflow-x-start, 0px)), black calc(100% - min(${FADE}, var(--scroll-area-overflow-x-end, 0px))), transparent 100%)`

/*
 * The scrollbar is a 10px hit area with 2px padding, so the visible thumb is
 * 6px wide and sits 4px in from the edge, while the pointer has a little more
 * to land on.
 */
const BAR = sizes._5
const BAR_PADDING = sizes._1
const BAR_INSET = sizes._1

const styles = stylex.create({
  root: {
    position: 'relative',
    minWidth: 0,
    minHeight: 0,
    // Keeps the bar from showing past a rounded or bordered frame while it
    // slides out.
    overflow: 'hidden',
  },
  viewport: {
    height: '100%',
    maxHeight: 'inherit',
    overscrollBehavior: 'contain',
    // Inset, so the root's overflow does not clip it.
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: `calc(${borders.ring} * -1)`,
    outlineColor: colors.focusRing,
  },
  // The root's overflow distances do not inherit, so the viewport asks for them.
  fade: {
    '--scroll-area-overflow-y-start': 'inherit',
    '--scroll-area-overflow-y-end': 'inherit',
    '--scroll-area-overflow-x-start': 'inherit',
    '--scroll-area-overflow-x-end': 'inherit',
    maskImage: `${fadeY}, ${fadeX}`,
    maskComposite: 'intersect',
  },
  // Fills the viewport's width, and widens to fit wide content only where a
  // horizontal scrollbar is there to reach it.
  content: {
    minWidth: {
      default: 0,
      [stylex.when.ancestor(
        ':has(> [data-orientation="horizontal"])',
        scrollAreaRoot,
      )]: 'fit-content',
    },
  },
  scrollbar: {
    display: 'flex',
    boxSizing: 'border-box',
    padding: BAR_PADDING,
    margin: BAR_INSET,
    // A hidden bar must not catch clicks meant for the content under it.
    pointerEvents: {
      default: 'none',
      '[data-hovering]': 'auto',
      '[data-scrolling]': 'auto',
    },
    // `:active` matches while the thumb inside is held, so the bar stays
    // put through a drag even after the pointer leaves the area.
    opacity: {
      default: 0,
      '[data-hovering]': 1,
      '[data-scrolling]': 1,
      ':active': 1,
    },
    // Fades only: the bar appears where it is, with no movement.
    transitionProperty: 'opacity',
    transitionTimingFunction: motion.easeOutQuad,
    // Shows at once, on the control timing; lingers, then eases away more
    // slowly.
    transitionDuration: {
      default: motion.regular,
      '[data-hovering]': motion.control,
      '[data-scrolling]': motion.control,
      ':active': motion.control,
    },
    transitionDelay: {
      default: motion.scrollbarLinger,
      '[data-hovering]': '0s',
      '[data-scrolling]': '0s',
      ':active': '0s',
    },
  },
  scrollbarY: {
    width: BAR,
    justifyContent: 'center',
  },
  scrollbarX: {
    height: BAR,
    alignItems: 'center',
  },
  // Later in the merge, so each of these replaces the hover-driven values.
  scrollbarAlways: {
    opacity: 1,
    pointerEvents: 'auto',
  },
  thumb: {
    // ui-sdk sets the length along the bar's axis inline; this fills the
    // other axis for either orientation.
    width: '100%',
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.textPrimary,
    // Rest, hover, held: each a clear step darker.
    opacity: {
      default: 0.2,
      ':hover': { default: null, [media.hover]: 0.32 },
      ':active': { default: 0.48, [media.hover]: 0.48 },
    },
    transitionProperty: 'opacity',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
})
