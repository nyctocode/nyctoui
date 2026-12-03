import {
  Switch as UiSwitch,
  SwitchThumb as UiSwitchThumb,
} from '@ui-sdk/react/switch'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

import {
  borders,
  colors,
  media,
  motion,
  radii,
  sizes,
} from '../styles/tokens.stylex'

export type SwitchSize = 'sm' | 'md'

export interface SwitchProps
  extends Omit<ComponentProps<typeof UiSwitch>, 'className' | 'style' | 'children'> {
  /** Track size: 24 × 14 or 28 × 16. @default 'md' */
  size?: SwitchSize
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * Turns a setting on or off, taking effect at once. Lay it beside its text in
 * a `CheckboxLabel`, put it in a `Field` with a `FieldLabel`, or give it an
 * `aria-label`. Keep the label the same in both states.
 */
export function Switch({ size = 'md', sx, ...props }: SwitchProps) {
  return (
    <UiSwitch {...props} {...stylex.props(styles.track, tracks[size], sx)}>
      <UiSwitchThumb {...stylex.props(styles.thumb, thumbs[size])} />
    </UiSwitch>
  )
}

const INSET = sizes._1

const styles = stylex.create({
  track: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    margin: 0,
    padding: INSET,
    borderWidth: 0,
    borderRadius: radii.full,
    // Off, the track takes the hovered input-edge gray: a tint as faint as
    // the slider's track reads as a disabled control at this small size.
    backgroundColor: {
      default: colors.borderControlHover,
      ':hover': { default: null, [media.hover]: `color-mix(in oklch, ${colors.borderControlHover}, ${colors.textQuaternary})` },
      '[data-checked]': {
        default: colors.brandBg,
        ':hover': { default: null, [media.hover]: colors.brandBgHover },
      },
      '[data-invalid]': colors.red,
    },
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: borders.ring,
    opacity: { default: 1, '[data-disabled]': 0.5 },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    transitionProperty: 'background-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
    // A 24px-tall hit area around the shorter track, for touch.
    '::before': {
      content: '""',
      position: 'absolute',
      insetBlock: `calc(${sizes._2} * -1)`,
      insetInline: `calc(${sizes._1} * -1)`,
    },
  },
  // The knob stays light while off. On, it takes brandText, so it contrasts
  // with the brand fill in both themes: white on near-black, and dark on
  // near-white in dark mode, where a light knob would vanish. It is flat:
  // the filled track already outlines it, so a ring or drop would only make
  // it look raised next to the library's flat controls.
  thumb: {
    display: 'block',
    borderRadius: radii.full,
    backgroundColor: {
      default: colors.bgKnob,
      '[data-checked]': colors.brandText,
    },
    pointerEvents: 'none',
    transitionProperty: 'transform, background-color',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
})

// Each thumb travels the track's inner width less its own.
const tracks = stylex.create({
  sm: { width: sizes._12, height: sizes._7 },
  md: { width: sizes._14, height: sizes._8 },
})

const thumbs = stylex.create({
  sm: {
    width: sizes._5,
    height: sizes._5,
    transform: {
      default: 'translateX(0)',
      '[data-checked]': {
        default: `translateX(${sizes._5})`,
        ':dir(rtl)': `translateX(calc(${sizes._5} * -1))`,
      },
    },
  },
  md: {
    width: sizes._6,
    height: sizes._6,
    transform: {
      default: 'translateX(0)',
      '[data-checked]': {
        default: `translateX(${sizes._6})`,
        ':dir(rtl)': `translateX(calc(${sizes._6} * -1))`,
      },
    },
  },
})
