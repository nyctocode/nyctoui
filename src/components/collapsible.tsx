import type * as React from 'react'
import {
  Collapsible as UiCollapsible,
  CollapsiblePanel as UiCollapsiblePanel,
  CollapsibleTrigger as UiCollapsibleTrigger,
} from '@ui-sdk/react/collapsible'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconCaretRightFilled } from '@tabler/icons-react'

import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  media,
  motion,
  radii,
  sizes,
} from '../styles/tokens.stylex'
import { collapsibleTrigger } from '../styles/markers.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type CollapsibleProps = WithSx<React.ComponentProps<typeof UiCollapsible>>

/**
 * Groups a trigger and the panel it shows and hides. Open state can be
 * controlled (`open` / `onOpenChange`) or left to `defaultOpen`.
 */
export function Collapsible({ sx, ...props }: CollapsibleProps) {
  return <UiCollapsible {...props} {...stylex.props(styles.root, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* -------------------------------------------------------------------------- */

export type CollapsibleTriggerVariant = 'subtle' | 'header' | 'bare'

export interface CollapsibleTriggerProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiCollapsibleTrigger>, 'children'>
  > {
  children?: React.ReactNode
  /**
   * `subtle` is a small muted label with the caret after it, like a section
   * label in a sidebar. `header` is a full-width tinted row with the
   * caret first, like an issue group header. `bare` draws nothing, for a
   * trigger styled entirely by the caller. @default 'subtle'
   */
  variant?: CollapsibleTriggerVariant
  /** Set to `false` to hide the caret. Always hidden for `bare`. @default true */
  chevron?: boolean
}

/** The button that opens and closes the panel. */
export function CollapsibleTrigger({
  variant = 'subtle',
  chevron = true,
  sx,
  children,
  ...props
}: CollapsibleTriggerProps) {
  if (variant === 'bare') {
    return (
      <UiCollapsibleTrigger {...props} {...stylex.props(sx)}>
        {children}
      </UiCollapsibleTrigger>
    )
  }

  const caret = chevron ? (
    <span
      aria-hidden
      {...stylex.props(styles.caret, variant === 'header' && styles.caretHeader)}
    >
      <IconCaretRightFilled size={12} />
    </span>
  ) : null

  return (
    <UiCollapsibleTrigger
      {...props}
      {...stylex.props(
        styles.trigger,
        variant === 'subtle' ? styles.subtle : styles.header,
        collapsibleTrigger,
        sx,
      )}
    >
      {variant === 'header' && caret}
      {children}
      {variant === 'subtle' && caret}
    </UiCollapsibleTrigger>
  )
}

/* -------------------------------------------------------------------------- */
/* Panel                                                                      */
/* -------------------------------------------------------------------------- */

export interface CollapsiblePanelProps
  extends WithSx<React.ComponentProps<typeof UiCollapsiblePanel>> {
  /**
   * Animates the height on open and close. Turn it off where the layout is
   * measured right after a toggle, as the tree does while dragging.
   * @default true
   */
  animated?: boolean
}

/**
 * The content that shows and hides. While animated it clips its content, so
 * give the content its own padding to leave room for focus rings.
 */
export function CollapsiblePanel({
  animated = true,
  sx,
  ...props
}: CollapsiblePanelProps) {
  return (
    <UiCollapsiblePanel
      {...props}
      {...stylex.props(animated && styles.panelAnimated, sx)}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  root: {
    minWidth: 0,
  },
  trigger: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._2,
    minWidth: 0,
    margin: 0,
    borderWidth: 0,
    fontFamily: fonts.regular,
    fontWeight: fontWeights.medium,
    textAlign: 'start',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: 0,
    outlineColor: colors.focusRing,
    // A disabled trigger keeps its place but stops reacting.
    pointerEvents: { default: null, '[data-disabled]': 'none' },
  },
  subtle: {
    height: sizes._14,
    paddingInline: sizes._4,
    borderRadius: radii._4,
    fontSize: fontSizes.mini,
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
      ':focus-visible': { default: colors.textPrimary, [media.hover]: colors.textPrimary },
      '[data-disabled]': colors.textQuaternary,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: 'transparent',
        [media.hover]: colors.bgHover,
      },
    },
    transitionProperty: 'color, background-color',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
  },
  // A list row, so the fill changes instantly.
  header: {
    width: '100%',
    height: controls.heightMd,
    gap: sizes._4,
    paddingInline: sizes._4,
    borderRadius: radii._3,
    fontSize: fontSizes.small,
    color: {
      default: colors.textPrimary,
      '[data-disabled]': colors.textQuaternary,
    },
    backgroundColor: {
      default: colors.bgTint,
      ':hover': {
        default: colors.bgTint,
        [media.hover]: colors.bgTintHover,
      },
    },
  },
  caret: {
    display: 'inline-flex',
    flexShrink: 0,
    rotate: {
      default: '0deg',
      [stylex.when.ancestor('[data-open]', collapsibleTrigger)]: '90deg',
    },
    transitionProperty: 'rotate',
    transitionDuration: {
      default: motion.quick,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  // The header's caret is quieter than its label, so the label reads first.
  caretHeader: {
    color: colors.textTertiary,
  },
  panelAnimated: {
    overflow: 'hidden',
    // ui-sdk measures the content into this variable and sets it to `auto`
    // once the panel has settled open.
    height: {
      default: 'var(--collapsible-panel-height)',
      '[data-starting-style]': 0,
      '[data-ending-style]': 0,
    },
    transitionProperty: 'height',
    transitionDuration: {
      default: motion.regular,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuart,
  },
})
