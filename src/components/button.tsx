import { Button as BaseButton } from '@ui-sdk/react/button'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconLoader2 } from '@tabler/icons-react'
import type { ComponentProps, ReactNode } from 'react'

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

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps
  extends Omit<
    ComponentProps<typeof BaseButton>,
    'className' | 'style' | 'children'
  > {
  children?: ReactNode
  /** Visual treatment. @default 'secondary' */
  variant?: ButtonVariant
  /** Control height; matches `Input` sizes. @default 'md' */
  size?: ButtonSize
  /** Square the button for a single icon. Pass an `aria-label`. */
  iconOnly?: boolean
  /** Show a spinner and block interaction while keeping the width. */
  loading?: boolean
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export function Button({
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
  loading = false,
  disabled,
  sx,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      disabled={disabled || loading}
      // Keep a loading button in the tab order so focus is not lost on submit.
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      {...props}
      {...stylex.props(
        styles.base,
        variants[variant],
        sizeStyles[size],
        iconOnly && iconOnlySizes[size],
        loading && styles.loading,
        sx,
      )}
    >
      <span {...stylex.props(styles.content, loading && styles.contentHidden)}>
        {children}
      </span>
      {loading && (
        <IconLoader2 aria-hidden {...stylex.props(styles.spinner)} />
      )}
    </BaseButton>
  )
}

export interface ButtonLinkProps
  extends Omit<PartProps<'a'>, 'className' | 'style'> {
  /** Visual treatment. @default 'secondary' */
  variant?: ButtonVariant
  /** Control height; matches `Button` sizes. @default 'md' */
  size?: ButtonSize
  /** Square the link for a single icon. Pass an `aria-label`. */
  iconOnly?: boolean
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * A link that looks like a `Button`. An `<a>` by default; pass
 * `render={<Link to="…" />}` for a router link. A link is not a button to
 * assistive technology, so it skips the Button behavior and keeps its role.
 */
export function ButtonLink({
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
  render,
  sx,
  ...props
}: ButtonLinkProps) {
  return renderElement(
    'a',
    {
      ...props,
      ...stylex.props(
        styles.base,
        variants[variant],
        sizeStyles[size],
        iconOnly && iconOnlySizes[size],
        sx,
      ),
    },
    render,
  )
}

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
})

const styles = stylex.create({
  base: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    margin: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: radii.full,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.none,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    userSelect: 'none',
    // Controls keep the default cursor, as native apps do; a button that
    // renders a link navigates, so it shows the pointer like any link.
    cursor: { default: 'default', '[href]': 'pointer' },
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: borders.ring,
    opacity: { default: 1, '[data-disabled]': 0.5 },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    transitionProperty: 'background-color, border-color, color, box-shadow',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  loading: {
    opacity: 1,
  },
  content: {
    display: 'contents',
  },
  contentHidden: {
    visibility: 'hidden',
  },
  spinner: {
    position: 'absolute',
    inset: 0,
    margin: 'auto',
    width: controls.iconSize,
    height: controls.iconSize,
    animationName: spin,
    // Slowed, not stopped, under reduced motion: it still says “working”.
    animationDuration: { default: '0.7s', [media.reducedMotion]: '2.1s' },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
})

const variants = stylex.create({
  primary: {
    color: colors.brandText,
    boxShadow: shadows.control,
    backgroundColor: {
      default: colors.brandBg,
      ':hover': { default: null, [media.hover]: colors.brandBgHover },
      ':active': { default: colors.brandBgActive, [media.hover]: colors.brandBgActive },
      '[data-open]': colors.brandBgActive,
    },
  },
  // Borderless tinted fill, quieter than a border in a dense row; hover and
  // press deepen the tint.
  secondary: {
    color: colors.textPrimary,
    backgroundColor: {
      default: colors.bgTint,
      ':hover': { default: null, [media.hover]: colors.bgTintHover },
      ':active': { default: colors.bgTintActive, [media.hover]: colors.bgTintActive },
      '[data-open]': colors.bgTintHover,
    },
  },
  ghost: {
    color: {
      default: colors.textSecondary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
      '[data-open]': colors.textPrimary,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgHover },
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
      '[data-open]': colors.bgHover,
    },
  },
  danger: {
    color: colors.redText,
    boxShadow: shadows.control,
    backgroundColor: {
      default: colors.red,
      ':hover': { default: null, [media.hover]: colors.redHover },
      ':active': { default: colors.redActive, [media.hover]: colors.redActive },
      '[data-open]': colors.redActive,
    },
  },
})

const sizeStyles = stylex.create({
  sm: {
    height: controls.heightSm,
    paddingInline: sizes._5,
    gap: sizes._2,
    fontSize: fontSizes.mini,
  },
  md: {
    height: controls.heightMd,
    paddingInline: sizes._6,
    gap: sizes._3,
    fontSize: fontSizes.small,
  },
  lg: {
    height: controls.heightLg,
    paddingInline: sizes._8,
    gap: sizes._4,
    fontSize: fontSizes.regular,
  },
})

const iconOnlySizes = stylex.create({
  sm: { width: controls.heightSm, paddingInline: 0 },
  md: { width: controls.heightMd, paddingInline: 0 },
  lg: { width: controls.heightLg, paddingInline: 0 },
})
