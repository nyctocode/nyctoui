import * as React from 'react'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconX } from '@tabler/icons-react'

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
  sizes,
} from '../styles/tokens.stylex'
import { Button, type ButtonProps } from './button'
import { ink, line, tint, type Tone } from './tone'

export type BannerTone = Tone
export type BannerVariant = 'soft' | 'outline'

interface BannerContextValue {
  close: () => void
}

const BannerContext = React.createContext<BannerContextValue | null>(null)

export interface BannerProps extends Omit<PartProps<'div'>, 'className' | 'style'> {
  /** Color, as on `Badge`. Use a status hue only when the banner reports a status. @default 'neutral' */
  tone?: BannerTone
  /** `soft` fills with a tint of the tone; `outline` draws a hairline under it. @default 'soft' */
  variant?: BannerVariant
  /** `center` for a page-wide announcement; `start` above an app view. @default 'center' */
  align?: 'center' | 'start'
  /** Whether the banner is shown. Controlled; pair with `onOpenChange`. */
  open?: boolean
  /** Whether the banner is shown at first, when uncontrolled. @default true */
  defaultOpen?: boolean
  /** Called with `false` when a `BannerClose` is pressed. */
  onOpenChange?: (open: boolean) => void
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * A full-width strip at the top of a page or a view, for one short notice:
 * a release, a beta, a trial ending, an outage. A `<div>` by default; pass
 * `render` for another element. Put a `BannerIcon`, the text, an optional
 * `BannerLink` and an optional `BannerClose` inside, in that order.
 */
export function Banner({
  tone = 'neutral',
  variant = 'soft',
  align = 'center',
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  render,
  sx,
  children,
  ...props
}: BannerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const isControlled = openProp !== undefined

  const context = React.useMemo<BannerContextValue>(
    () => ({
      close: () => {
        if (!isControlled) setUncontrolled(false)
        onOpenChange?.(false)
      },
    }),
    [isControlled, onOpenChange],
  )

  if (!open) return null

  return (
    <BannerContext.Provider value={context}>
      {renderElement(
        'div',
        {
          'data-tone': tone,
          ...props,
          children,
          ...stylex.props(
            styles.base,
            align === 'start' && styles.alignStart,
            ink[tone],
            variant === 'soft' ? tint[tone] : [styles.outline, line[tone]],
            sx,
          ),
        },
        render,
      )}
    </BannerContext.Provider>
  )
}

export interface BannerIconProps
  extends Omit<React.ComponentProps<'span'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/** A slot for a 16px Tabler icon before the text, in the banner’s color. Decorative. */
export function BannerIcon({ sx, ...props }: BannerIconProps) {
  return <span aria-hidden {...props} {...stylex.props(styles.icon, sx)} />
}

export interface BannerLinkProps extends Omit<PartProps<'a'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/**
 * The banner’s one call to action, as an underlined link in the banner’s
 * color. An `<a>`; pass `render={<Link to="…" />}` for a router link.
 */
export function BannerLink({ render, sx, ...props }: BannerLinkProps) {
  return renderElement(
    'a',
    { ...props, ...stylex.props(styles.link, sx) },
    render,
  )
}

export interface BannerCloseProps
  extends Omit<ButtonProps, 'variant' | 'size' | 'iconOnly' | 'sx'> {
  sx?: StyleXStyles
}

/**
 * Hides the banner. Pinned to the inline end, so centered text stays
 * centered. Labelled “Dismiss” unless you pass an `aria-label`.
 */
export function BannerClose({
  sx,
  onClick,
  'aria-label': ariaLabel = 'Dismiss',
  ...props
}: BannerCloseProps) {
  const context = React.useContext(BannerContext)
  return (
    <Button
      data-banner-close=""
      variant="ghost"
      size="sm"
      iconOnly
      aria-label={ariaLabel}
      onClick={(...args) => {
        onClick?.(...args)
        if (!args[0].defaultPrevented) context?.close()
      }}
      {...props}
      sx={[styles.close, sx]}
    >
      <IconX size={16} aria-hidden />
    </Button>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Room for the close button and the gap before it, kept on both sides when
// the text is centered so it centers on the page, not on what is left.
const CLOSE_ROOM = `calc(${sizes._8} + ${controls.heightSm} + ${sizes._4})`

const styles = stylex.create({
  base: {
    position: 'relative',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: sizes._4,
    rowGap: sizes._1,
    boxSizing: 'border-box',
    width: '100%',
    minHeight: controls.heightLg,
    paddingBlock: sizes._3,
    paddingInline: {
      default: sizes._8,
      ':has(> [data-banner-close])': CLOSE_ROOM,
    },
    // Only the bottom edge is drawn, so an outline tone's color (set on
    // every side) shows there alone.
    borderWidth: 0,
    borderBlockEndWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: 'transparent',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
    textAlign: 'center',
    textWrap: 'balance',
  },
  alignStart: {
    justifyContent: 'flex-start',
    textAlign: 'start',
    paddingInlineStart: sizes._8,
  },
  outline: {
    backgroundColor: 'transparent',
  },
  icon: {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: controls.iconSize,
    height: controls.iconSize,
  },
  link: {
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._1,
    borderRadius: radii._1,
    color: 'inherit',
    fontWeight: fontWeights.medium,
    textDecorationLine: 'underline',
    textDecorationThickness: borders.hairline,
    textUnderlineOffset: sizes._2,
    textDecorationColor: {
      default: 'color-mix(in oklch, currentColor 40%, transparent)',
      ':hover': { default: null, [media.hover]: 'currentColor' },
    },
    transitionProperty: 'text-decoration-color',
    transitionDuration: motion.control,
    cursor: { default: 'default', '[href]': 'pointer' },
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: borders.ring,
    outlineColor: colors.focusRing,
  },
  // Takes the banner's ink rather than the ghost button's gray, so the close
  // reads as part of a tinted strip.
  close: {
    position: 'absolute',
    insetInlineEnd: sizes._4,
    insetBlockStart: '50%',
    transform: 'translateY(-50%)',
    color: 'inherit',
  },
})
