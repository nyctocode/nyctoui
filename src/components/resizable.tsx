import * as React from 'react'
import {
  Resizable as UiResizable,
  ResizableHandle as UiResizableHandle,
  ResizablePanel as UiResizablePanel,
} from '@ui-sdk/react/resizable'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import { borders, colors, motion, radii, sizes } from '../styles/tokens.stylex'

export {
  createResizableController,
  resizableStorageKey,
} from '@ui-sdk/react/resizable'
export type {
  ResizableController,
  ResizableLayoutChangeDetails,
  ResizableLayoutCommitDetails,
  ResizableSize,
  ResizableStorage,
} from '@ui-sdk/react/resizable'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type Orientation = 'horizontal' | 'vertical'

// Handles draw their line and grip along the other axis from the group, so
// they need its orientation before ui-sdk hands it to them as state.
const OrientationContext = React.createContext<Orientation>('horizontal')

/* -------------------------------------------------------------------------- */
/* Group                                                                      */
/* -------------------------------------------------------------------------- */

export type ResizableProps = WithSx<React.ComponentProps<typeof UiResizable>>

/**
 * Lays its panels out in a row, or a column with `orientation="vertical"`,
 * with a `ResizableHandle` between each pair. Give it a size: the panels
 * share whatever it has.
 */
export function Resizable({
  orientation = 'horizontal',
  sx,
  ...props
}: ResizableProps) {
  return (
    <OrientationContext value={orientation}>
      <UiResizable
        orientation={orientation}
        {...props}
        {...stylex.props(styles.group, sx)}
      />
    </OrientationContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Panel                                                                      */
/* -------------------------------------------------------------------------- */

export type ResizablePanelProps = WithSx<
  React.ComponentProps<typeof UiResizablePanel>
>

/**
 * One pane. Sizes are percentages as numbers, or strings in `px`, `%` or
 * `rem`. Content that overflows is clipped, so put a `ScrollArea` inside for
 * anything that scrolls.
 */
export function ResizablePanel({ sx, ...props }: ResizablePanelProps) {
  return <UiResizablePanel {...props} {...stylex.props(styles.panel, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Handle                                                                     */
/* -------------------------------------------------------------------------- */

export interface ResizableHandleProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiResizableHandle>, 'children'>
  > {
  /** Shows a small grip on the line, for handles that are easy to miss. */
  grip?: boolean
  children?: React.ReactNode
}

/**
 * The hairline between two panels. Its hit area reaches past the line (10px,
 * 24px on touch), and a thicker bar fades in while it is hovered, dragged or
 * focused. Name it with `aria-label`, like “Resize files”.
 */
export function ResizableHandle({
  grip = false,
  sx,
  children,
  ...props
}: ResizableHandleProps) {
  const orientation = React.use(OrientationContext)
  const vertical = orientation === 'vertical'

  return (
    <UiResizableHandle
      {...props}
      {...stylex.props(
        styles.handle,
        vertical ? styles.handleVertical : styles.handleHorizontal,
        sx,
      )}
    >
      {grip && (
        <span
          aria-hidden
          {...stylex.props(
            styles.grip,
            vertical ? styles.gripVertical : styles.gripHorizontal,
          )}
        />
      )}
      {children}
    </UiResizableHandle>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// The bar that shows on hover: 3px, centered on the 1px line so it reaches a
// whole pixel past each side.
const BAR = 3

const styles = stylex.create({
  group: {
    minWidth: 0,
    minHeight: 0,
  },
  panel: {
    minWidth: 0,
    minHeight: 0,
    overflow: 'hidden',
  },
  handle: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.borderTranslucentStrong,
    outlineStyle: 'none',
    cursor: 'default',
    '::after': {
      content: '""',
      position: 'absolute',
      borderRadius: radii.full,
      backgroundColor: {
        default: colors.borderControlHover,
        ':focus-visible': colors.focusRing,
      },
      opacity: {
        default: 0,
        '[data-hovering]': 1,
        '[data-dragging]': 1,
        ':focus-visible': 1,
        '[data-disabled]': 0,
      },
      transitionProperty: 'opacity',
      transitionDuration: motion.control,
      transitionTimingFunction: motion.easeOutQuad,
    },
  },
  // In a row the handle is a vertical line, and the other way round.
  handleHorizontal: {
    width: borders.hairline,
    '::after': {
      insetBlock: 0,
      insetInlineStart: `calc(50% - ${BAR / 2}px)`,
      width: BAR,
    },
  },
  handleVertical: {
    height: borders.hairline,
    '::after': {
      insetInline: 0,
      top: `calc(50% - ${BAR / 2}px)`,
      height: BAR,
    },
  },
  // Above the hover bar, so the grip stays readable while dragging.
  grip: {
    position: 'relative',
    zIndex: 1,
    flexShrink: 0,
    borderRadius: radii.full,
    backgroundColor: colors.bgKnob,
    boxShadow: `0 0 0 ${borders.hairline} ${colors.borderControl}`,
  },
  gripHorizontal: {
    width: sizes._3,
    height: sizes._12,
  },
  gripVertical: {
    width: sizes._12,
    height: sizes._3,
  },
})
