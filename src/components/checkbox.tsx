import {
  Checkbox as UiCheckbox,
  CheckboxGroup as UiCheckboxGroup,
  CheckboxIndicator as UiCheckboxIndicator,
} from '@ui-sdk/react/checkbox'
import { Label as UiLabel } from '@ui-sdk/react/label'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconCheck, IconMinus } from '@tabler/icons-react'
import type { ComponentProps } from 'react'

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
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type CheckboxProps = WithSx<
  Omit<ComponentProps<typeof UiCheckbox>, 'children'>
>

/**
 * A 16px box that checks and unchecks. Wrap it in a `CheckboxLabel` with its
 * text, put it in a `Field` beside a `FieldLabel`, or give it an
 * `aria-label`. Pass `defaultChecked="indeterminate"` for a partly checked set,
 * or `parent` inside a `CheckboxGroup` to check the whole group.
 */
export function Checkbox({ sx, ...props }: CheckboxProps) {
  return (
    <UiCheckbox {...props} {...stylex.props(styles.box, sx)}>
      <UiCheckboxIndicator {...stylex.props(styles.indicator)}>
        {(state) =>
          // The 16px box is the control's whole size, so the glyph is drawn
          // at 12px with a heavier stroke to stay as weighty as other icons.
          state.indeterminate ? (
            <IconMinus size={12} stroke={3} aria-hidden />
          ) : (
            <IconCheck size={12} stroke={3} aria-hidden />
          )
        }
      </UiCheckboxIndicator>
    </UiCheckbox>
  )
}

export type CheckboxLabelProps = WithSx<ComponentProps<typeof UiLabel>>

/**
 * A `<label>` that lays a `Checkbox` or `Switch` beside its text. Clicking
 * the text toggles the control.
 */
export function CheckboxLabel({ sx, ...props }: CheckboxLabelProps) {
  return <UiLabel {...props} {...stylex.props(styles.label, sx)} />
}

export type CheckboxGroupProps = WithSx<ComponentProps<typeof UiCheckboxGroup>>

/**
 * Keeps one list of checked values for the checkboxes inside, stacked in a
 * column. Name it with `aria-label`, `aria-labelledby` or a `Field`.
 */
export function CheckboxGroup({ sx, ...props }: CheckboxGroupProps) {
  return <UiCheckboxGroup {...props} {...stylex.props(styles.group, sx)} />
}

const on = ':is([data-checked], [data-indeterminate])'

const styles = stylex.create({
  box: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: sizes._8,
    height: sizes._8,
    margin: 0,
    padding: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    // Checked, the border is part of the fill, so hover darkens both
    // together, as the switch track does. A gray hover border there would
    // draw a ring around the filled box.
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      [on]: colors.brandBg,
      [`${on}:not([data-invalid])`]: {
        default: colors.brandBg,
        ':hover': { default: null, [media.hover]: colors.brandBgHover },
      },
      '[data-invalid]': colors.red,
    },
    borderRadius: radii._2,
    backgroundColor: {
      default: 'transparent',
      [on]: {
        default: colors.brandBg,
        ':hover': { default: null, [media.hover]: colors.brandBgHover },
      },
    },
    color: colors.brandText,
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: borders.ring,
    opacity: { default: 1, '[data-disabled]': 0.5 },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    transitionProperty: 'background-color, border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
    // A hit area of 24px around the 16px box, for touch.
    '::before': {
      content: '""',
      position: 'absolute',
      inset: `calc(${sizes._2} * -1)`,
    },
  },
  // The glyph pops in from half size and fades out the same way.
  indicator: {
    display: 'inline-flex',
    opacity: {
      default: 1,
      '[data-starting-style]': 0,
      '[data-ending-style]': 0,
    },
    transform: {
      default: 'scale(1)',
      '[data-starting-style]': {
        default: 'scale(0.5)',
        [media.reducedMotion]: 'scale(1)',
      },
      '[data-ending-style]': {
        default: 'scale(0.5)',
        [media.reducedMotion]: 'scale(1)',
      },
    },
    transitionProperty: 'opacity, transform',
    transitionDuration: {
      default: motion.control,
      '[data-ending-style]': motion.quick,
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  label: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._4,
    minHeight: sizes._12,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
    color: {
      default: colors.textPrimary,
      ':has([data-disabled])': colors.textTertiary,
    },
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  },
  group: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: sizes._2,
  },
})
