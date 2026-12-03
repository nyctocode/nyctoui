import type * as React from 'react'
import {
  Popover as UiPopover,
  PopoverClose as UiPopoverClose,
  PopoverContent as UiPopoverContent,
  PopoverDescription as UiPopoverDescription,
  PopoverTitle as UiPopoverTitle,
  PopoverTrigger as UiPopoverTrigger,
} from '@ui-sdk/react/popover'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconX } from '@tabler/icons-react'

import {
  borders,
  colors,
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
import { Button } from './button'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/* -------------------------------------------------------------------------- */
/* Root and trigger                                                           */
/* -------------------------------------------------------------------------- */

export type PopoverProps = React.ComponentProps<typeof UiPopover>

/**
 * A panel anchored to a trigger, for content that is more than a label: a
 * date picker, a short form, details about an item. Closes on Escape and on
 * a click outside. Focus moves into it when it opens and back when it closes.
 * Add `openOnHover` for an infotip: it opens on hover too, and unlike a
 * tooltip it still opens on tap.
 */
export function Popover(props: PopoverProps) {
  return <UiPopover {...props} />
}

/**
 * Opens the popover on click. Renders a plain `<button>`; pass
 * `render={<Button />}` to use a styled one.
 */
export function PopoverTrigger(
  props: React.ComponentProps<typeof UiPopoverTrigger>,
) {
  return <UiPopoverTrigger {...props} />
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export type PopoverContentProps = WithSx<
  React.ComponentProps<typeof UiPopoverContent>
>

/**
 * The panel. Opens below the trigger, aligned to its start edge, and flips
 * when it would clip. It sizes to its content; set a width through `sx`.
 */
export function PopoverContent({
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  sx,
  ...props
}: PopoverContentProps) {
  return (
    <UiPopoverContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
      {...stylex.props(styles.popup, sx)}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

/** Holds the title, the description and a `PopoverCloseButton`. */
export function PopoverHeader({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.header, sx)} />
}

/** Names the popover for assistive tech. An `<h2>`. */
export function PopoverTitle({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiPopoverTitle>>) {
  return <UiPopoverTitle {...props} {...stylex.props(styles.title, sx)} />
}

/** Secondary text under the title, read out with it. */
export function PopoverDescription({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiPopoverDescription>>) {
  return (
    <UiPopoverDescription
      {...props}
      {...stylex.props(styles.description, sx)}
    />
  )
}

/** Actions, aligned to the end. Put the primary action last. */
export function PopoverFooter({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.footer, sx)} />
}

/**
 * Closes the popover. Renders a plain `<button>`; pass
 * `render={<Button />}` to use a styled one.
 */
export function PopoverClose(
  props: React.ComponentProps<typeof UiPopoverClose>,
) {
  return <UiPopoverClose {...props} />
}

/** The X at the end of a `PopoverHeader`. Labelled “Close” unless you relabel it. */
export function PopoverCloseButton({
  'aria-label': ariaLabel = 'Close',
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiPopoverClose>>) {
  return (
    <UiPopoverClose
      {...props}
      render={
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          aria-label={ariaLabel}
          sx={[styles.closeButton, sx]}
        />
      }
    >
      <IconX size={16} aria-hidden />
    </UiPopoverClose>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// 12px all round: the popup radius, so content keeps an even margin to the
// rounded corners, as the date and emoji pickers need.
const PADDING = sizes._6

const styles = stylex.create({
  popup: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._6,
    maxWidth: `min(${sizes._180}, var(--available-width))`,
    maxHeight: 'var(--available-height)',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    padding: PADDING,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    borderRadius: radii._6,
    backgroundColor: colors.bgPopover,
    backgroundClip: 'padding-box',
    boxShadow: shadows.popover,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.normal,
    outlineStyle: 'none',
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
    transitionDuration: {
      default: '0.12s',
      '[data-ending-style]': motion.quick,
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  // Title and description stack in the first column; a close button takes
  // the second and lines up with the title.
  header: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    columnGap: sizes._4,
    rowGap: sizes._1,
  },
  title: {
    gridColumn: '1',
    margin: 0,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
  },
  description: {
    gridColumn: '1',
    margin: 0,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.normal,
    color: colors.textTertiary,
    textWrap: 'pretty',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: sizes._4,
  },
  // Pulled toward the corner so the glyph, not the button's box, lines up
  // with the padding.
  closeButton: {
    gridColumn: '2',
    gridRow: '1',
    marginInlineEnd: `calc(${sizes._2} * -1)`,
    color: colors.textTertiary,
  },
})
