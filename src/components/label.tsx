import { Label as UiLabel } from '@ui-sdk/react/label'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

import {
  colors,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type LabelProps = WithSx<ComponentProps<typeof UiLabel>> & {
  /**
   * Dims the label to match a disabled control. A label can’t see the state
   * of the control its `htmlFor` points at, so say it here.
   */
  disabled?: boolean
}

/**
 * Names a control outside a `Field`. Point `htmlFor` at the control’s `id`;
 * any control works, including ones a native `<label>` can’t name, such as a
 * segmented control or a slider, and a press on the label reaches it. Inside a
 * `Field`, use `FieldLabel`; to set a checkbox or switch beside its text, use
 * `CheckboxLabel`.
 */
export function Label({ disabled, sx, ...props }: LabelProps) {
  return (
    <UiLabel
      data-disabled={disabled ? '' : undefined}
      {...props}
      {...stylex.props(styles.label, sx)}
    />
  )
}

const styles = stylex.create({
  // Matches `FieldLabel`, so a form mixing both reads as one.
  label: {
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    color: {
      default: colors.textPrimary,
      '[data-disabled]': colors.textTertiary,
    },
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
  },
})
