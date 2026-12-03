import * as React from 'react'
import { Input as BaseInput } from '@ui-sdk/react/input'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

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

export type InputSize = 'sm' | 'md' | 'lg'

const InputGroupContext = React.createContext<{ size: InputSize } | null>(null)

export interface InputProps
  extends Omit<
    React.ComponentProps<typeof BaseInput>,
    'className' | 'style' | 'size'
  > {
  /** Control height; matches `Button` sizes. @default 'md' */
  size?: InputSize
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * Text input. Works on its own, inside `Field` for a label and messages, or
 * inside `InputGroup` next to `InputAddon`s, where the group draws the box.
 */
export function Input({ size, sx, ...props }: InputProps) {
  const group = React.use(InputGroupContext)
  const resolvedSize = size ?? group?.size ?? 'md'

  return (
    <BaseInput
      {...props}
      {...stylex.props(
        styles.text,
        textSizes[resolvedSize],
        group
          ? styles.bare
          : [styles.box, styles.boxFocus, boxSizes[resolvedSize]],
        sx,
      )}
    />
  )
}

export interface InputGroupProps
  extends Omit<React.ComponentProps<'div'>, 'className' | 'style'> {
  /** Size applied to the group and the `Input` inside it. @default 'md' */
  size?: InputSize
  sx?: StyleXStyles
}

/** Draws the input box around an `Input` and its `InputAddon`s. */
export function InputGroup({
  size = 'md',
  sx,
  onPointerDown,
  ...props
}: InputGroupProps) {
  const context = React.useMemo(() => ({ size }), [size])

  return (
    <InputGroupContext value={context}>
      <div
        {...props}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          if (event.defaultPrevented) return
          // Pressing the padding or an icon focuses the input, like a native field.
          const target = event.target as HTMLElement
          if (target.closest('input, button, a, select, textarea')) return
          event.preventDefault()
          event.currentTarget.querySelector('input')?.focus()
        }}
        {...stylex.props(
          styles.box,
          styles.group,
          boxSizes[size],
          groupSizes[size],
          sx,
        )}
      />
    </InputGroupContext>
  )
}

export interface InputAddonProps
  extends Omit<React.ComponentProps<'span'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/** Icon, prefix, suffix or small control placed beside the `Input`. */
export function InputAddon({ sx, ...props }: InputAddonProps) {
  return <span {...props} {...stylex.props(styles.addon, sx)} />
}

const styles = stylex.create({
  text: {
    margin: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    color: colors.textPrimary,
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  // Hairline border on a transparent box, so the input takes the color of
  // whatever surface it sits on. Focus draws a 1px line just inside the edge
  // rather than a glow, which would spill onto neighbors in a dense form.
  box: {
    width: '100%',
    minWidth: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    backgroundColor: 'transparent',
    outlineWidth: borders.hairline,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  boxFocus: {
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      '[data-invalid]': colors.red,
      '[aria-invalid="true"]': colors.red,
    },
    outlineStyle: { default: 'none', ':focus': 'solid' },
    outlineColor: {
      default: colors.accent,
      '[data-invalid]': colors.red,
      '[aria-invalid="true"]': colors.red,
    },
    opacity: { default: 1, ':disabled': 0.5 },
    cursor: { default: 'text', ':disabled': 'not-allowed' },
  },
  group: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'text',
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      ':has([data-invalid])': { default: colors.red, [media.hover]: colors.red },
      ':has([aria-invalid="true"])': { default: colors.red, [media.hover]: colors.red },
    },
    outlineStyle: { default: 'none', ':focus-within': 'solid' },
    outlineColor: {
      default: colors.accent,
      ':has([data-invalid])': colors.red,
      ':has([aria-invalid="true"])': colors.red,
    },
    opacity: { default: 1, ':has(input:disabled)': 0.5 },
  },
  bare: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    height: '100%',
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    outlineStyle: 'none',
    cursor: { default: 'text', ':disabled': 'not-allowed' },
  },
  addon: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: sizes._2,
    color: colors.textTertiary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: 'inherit',
    whiteSpace: 'nowrap',
    userSelect: 'none',
  },
})

const boxSizes = stylex.create({
  sm: {
    height: controls.heightSm,
    paddingInline: sizes._4,
    borderRadius: radii._3,
  },
  md: {
    height: controls.heightMd,
    paddingInline: sizes._6,
    borderRadius: radii._4,
  },
  lg: {
    height: controls.heightLg,
    paddingInline: sizes._7,
    borderRadius: radii._4,
  },
})

const groupSizes = stylex.create({
  sm: { gap: sizes._3, fontSize: fontSizes.mini },
  md: { gap: sizes._4, fontSize: fontSizes.small },
  lg: { gap: sizes._4, fontSize: fontSizes.regular },
})

// Touch devices get 16px so iOS does not zoom the page on focus.
const textSizes = stylex.create({
  sm: {
    fontSize: {
      default: fontSizes.mini,
      [media.coarse]: '16px',
    },
  },
  md: {
    fontSize: {
      default: fontSizes.small,
      [media.coarse]: '16px',
    },
  },
  lg: {
    fontSize: {
      default: fontSizes.regular,
      [media.coarse]: '16px',
    },
  },
})
