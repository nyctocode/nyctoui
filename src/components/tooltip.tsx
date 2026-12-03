import * as React from 'react'
import {
  Tooltip as UiTooltip,
  TooltipContent as UiTooltipContent,
  TooltipTrigger as UiTooltipTrigger,
} from '@ui-sdk/react/tooltip'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  media,
  motion,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type UiTooltipContentProps = React.ComponentProps<typeof UiTooltipContent>

/* -------------------------------------------------------------------------- */
/* Provider                                                                   */
/* -------------------------------------------------------------------------- */

const TooltipDelayContext = React.createContext(500)

export interface TooltipProviderProps {
  /** Milliseconds of hover before a tooltip inside opens. @default 500 */
  delay?: number
  children?: React.ReactNode
}

/**
 * Sets the hover delay for the tooltips inside it. Once one tooltip has
 * opened, moving to the next opens it at once, with or without a provider.
 */
export function TooltipProvider({ delay = 500, children }: TooltipProviderProps) {
  return <TooltipDelayContext value={delay}>{children}</TooltipDelayContext>
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type TooltipProps = Omit<
  React.ComponentProps<typeof UiTooltip>,
  'shortcut'
> &
  Pick<UiTooltipContentProps, 'side' | 'align'> & {
    /**
     * Shorthand: the tooltip's text. When set, `children` is the trigger
     * element itself and no `TooltipTrigger` or `TooltipContent` is needed.
     */
    content?: React.ReactNode
    /** Shorthand: keys shown after `content`, such as `<Kbd>C</Kbd>`. */
    shortcut?: React.ReactNode
  }

/**
 * A short visual label for a control, shown on hover and keyboard focus.
 *
 * For the common case pass `content` and wrap the control:
 * `<Tooltip content="Copy link"><Button … /></Tooltip>`. Compose
 * `TooltipTrigger` and `TooltipContent` inside it for anything more.
 *
 * Tooltips never show on touch, and screen readers do not rely on them, so
 * give an icon-only trigger an `aria-label` that matches the text.
 */
export function Tooltip({
  content,
  shortcut,
  side,
  align,
  delay,
  children,
  ...props
}: TooltipProps) {
  const providerDelay = React.use(TooltipDelayContext)
  const rootProps = { delay: delay ?? providerDelay, ...props }

  if (content == null) {
    return <UiTooltip {...rootProps}>{children}</UiTooltip>
  }

  return (
    <UiTooltip {...rootProps}>
      <UiTooltipTrigger render={children as React.ReactElement} />
      <TooltipContent side={side} align={align}>
        {content}
        {shortcut != null && <TooltipShortcut>{shortcut}</TooltipShortcut>}
      </TooltipContent>
    </UiTooltip>
  )
}

/**
 * The element the tooltip labels. Renders a plain `<button>`; pass
 * `render={<Button />}` to use a styled one.
 */
export function TooltipTrigger(
  props: React.ComponentProps<typeof UiTooltipTrigger>,
) {
  return <UiTooltipTrigger {...props} />
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export type TooltipContentProps = WithSx<UiTooltipContentProps>

/** The bubble. Sits above the trigger by default and flips when it would clip. */
export function TooltipContent({
  side = 'top',
  align = 'center',
  sideOffset = 6,
  collisionPadding = 8,
  sx,
  ...props
}: TooltipContentProps) {
  return (
    <UiTooltipContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
      {...stylex.props(styles.popup, sx)}
    />
  )
}

/** Keys after the label, spaced from it. Put `Kbd`s inside. */
export function TooltipShortcut({
  sx,
  ...props
}: WithSx<React.ComponentProps<'span'>>) {
  return <span {...props} {...stylex.props(styles.shortcut, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  // The same raised surface as menus, scaled down to a label: one 24px line,
  // the height of a small control, so a `Kbd` fits with room around it.
  popup: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    minHeight: controls.heightSm,
    maxWidth: `min(${sizes._140}, var(--available-width))`,
    paddingInline: sizes._4,
    paddingBlock: sizes._1,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    borderRadius: radii._4,
    backgroundColor: colors.bgPopover,
    backgroundClip: 'padding-box',
    boxShadow: shadows.popover,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
    textWrap: 'pretty',
    // A label, not content: it should not catch the pointer or a selection.
    userSelect: 'none',
    transformOrigin: 'var(--transform-origin)',
    opacity: {
      default: 1,
      '[data-starting-style]': 0,
      '[data-ending-style]': 0,
    },
    transform: {
      default: 'scale(1)',
      '[data-starting-style]': {
        default: 'scale(0.97)',
        [media.reducedMotion]: 'scale(1)',
      },
      '[data-ending-style]': {
        default: 'scale(0.97)',
        [media.reducedMotion]: 'scale(1)',
      },
    },
    transitionProperty: 'opacity, transform',
    // Moving between tooltips in a group swaps them with no animation.
    transitionDuration: {
      default: '0.12s',
      '[data-ending-style]': motion.quick,
      '[data-instant]': '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  shortcut: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._2,
    flexShrink: 0,
    marginInlineStart: 'auto',
    color: colors.textTertiary,
  },
})
