import * as React from 'react'
import {
  PasswordInput as UiPasswordInput,
  PasswordInputControl as UiPasswordInputControl,
  PasswordInputToggle as UiPasswordInputToggle,
} from '@ui-sdk/react/password-input'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import {
  IconArrowBigUpLine,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconPointFilled,
} from '@tabler/icons-react'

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

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type PasswordInputSize = 'sm' | 'md' | 'lg'

interface PasswordInputContextValue {
  size: PasswordInputSize
  capsLock: boolean
}

const PasswordInputContext = React.createContext<PasswordInputContextValue>({
  size: 'md',
  capsLock: false,
})

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface PasswordInputProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiPasswordInput>, 'children'>
  > {
  children?: React.ReactNode
  /** Control height; matches `Input` and `Button` sizes. @default 'md' */
  size?: PasswordInputSize
}

/**
 * A native password field with a button that shows what is typed. The root
 * draws the box, like `InputGroup`; put a `PasswordInputControl` and a
 * `PasswordInputToggle` inside it. Pass `autoComplete="new-password"` on a
 * sign-up form so password managers offer to generate one.
 */
export function PasswordInput({
  size = 'md',
  sx,
  children,
  onPointerDown,
  ...props
}: PasswordInputProps) {
  return (
    <UiPasswordInput
      {...props}
      onPointerDown={(event: React.PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event)
        if (event.defaultPrevented) return
        // Pressing the padding focuses the input, like a native field.
        const target = event.target as HTMLElement
        if (target.closest('input, button')) return
        event.preventDefault()
        event.currentTarget.querySelector('input')?.focus()
      }}
      {...stylex.props(styles.box, boxSizes[size], sx)}
    >
      {(state) => (
        <PasswordInputContext value={{ size, capsLock: state.capsLock }}>
          {children}
        </PasswordInputContext>
      )}
    </UiPasswordInput>
  )
}

/* -------------------------------------------------------------------------- */
/* Control and toggle                                                         */
/* -------------------------------------------------------------------------- */

export type PasswordInputControlProps = WithSx<
  React.ComponentProps<typeof UiPasswordInputControl>
>

/**
 * The native input. Put attributes such as `placeholder` and `id` here, and
 * form options (`name`, `required`, `disabled`) on `PasswordInput`.
 */
export function PasswordInputControl({
  sx,
  ...props
}: PasswordInputControlProps) {
  const { size } = React.use(PasswordInputContext)
  return (
    <UiPasswordInputControl
      {...props}
      {...stylex.props(styles.control, controlSizes[size], sx)}
    />
  )
}

export type PasswordInputToggleProps = WithSx<
  React.ComponentProps<typeof UiPasswordInputToggle>
>

/**
 * Shows and hides the password. Draws an eye that is struck through while
 * the password shows, unless you pass children. Its name stays the same,
 * “Show password”; `aria-pressed` says whether it is shown.
 */
export function PasswordInputToggle({
  'aria-label': ariaLabel = 'Show password',
  children,
  sx,
  ...props
}: PasswordInputToggleProps) {
  const { size } = React.use(PasswordInputContext)
  const iconSize = size === 'sm' ? 12 : 16
  return (
    <UiPasswordInputToggle
      aria-label={ariaLabel}
      {...props}
      {...stylex.props(styles.toggle, toggleSizes[size], sx)}
    >
      {children ??
        ((state) =>
          state.visible ? (
            <IconEyeOff size={iconSize} aria-hidden />
          ) : (
            <IconEye size={iconSize} aria-hidden />
          ))}
    </UiPasswordInputToggle>
  )
}

/* -------------------------------------------------------------------------- */
/* Caps Lock                                                                  */
/* -------------------------------------------------------------------------- */

export interface PasswordInputCapsLockProps
  extends Omit<React.ComponentProps<'span'>, 'className' | 'style'> {
  /** Spoken when it appears. @default 'Caps Lock is on' */
  label?: string
  sx?: StyleXStyles
}

/**
 * An arrow that appears while Caps Lock is on and the field has focus. Place
 * it before the toggle. Its space is kept, so the toggle never shifts.
 */
export function PasswordInputCapsLock({
  label = 'Caps Lock is on',
  sx,
  ...props
}: PasswordInputCapsLockProps) {
  const { size, capsLock } = React.use(PasswordInputContext)
  return (
    <span
      role="status"
      title={capsLock ? label : undefined}
      {...props}
      {...stylex.props(
        styles.capsLock,
        toggleSizes[size],
        capsLock && styles.capsLockOn,
        sx,
      )}
    >
      {capsLock && (
        <>
          <IconArrowBigUpLine size={size === 'sm' ? 12 : 16} aria-hidden />
          <span {...stylex.props(styles.visuallyHidden)}>{label}</span>
        </>
      )}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Requirements                                                               */
/* -------------------------------------------------------------------------- */

export type PasswordRequirementsProps = WithSx<React.ComponentProps<'ul'>>

/**
 * A checklist of rules a new password must meet, placed under the field.
 * Give each `PasswordRequirement` whether it is `met`; the list does not
 * read the password itself. Reference it from the input with
 * `aria-describedby`, or use it as a `FieldDescription`’s content.
 */
export function PasswordRequirements({
  sx,
  ...props
}: PasswordRequirementsProps) {
  return <ul {...props} {...stylex.props(styles.requirements, sx)} />
}

export interface PasswordRequirementProps
  extends WithSx<React.ComponentProps<'li'>> {
  /** Whether the password meets this rule. @default false */
  met?: boolean
}

/** One rule: a dot while unmet, a green check once met. */
export function PasswordRequirement({
  met = false,
  children,
  sx,
  ...props
}: PasswordRequirementProps) {
  return (
    <li
      data-met={met ? '' : undefined}
      {...props}
      {...stylex.props(styles.requirement, met && styles.requirementMet, sx)}
    >
      <span aria-hidden {...stylex.props(styles.requirementIcon, met && styles.requirementIconMet)}>
        {met ? <IconCheck size={12} stroke={2.5} /> : <IconPointFilled size={12} />}
      </span>
      <span {...stylex.props(styles.visuallyHidden)}>
        {met ? 'Done: ' : 'Not yet: '}
      </span>
      {children}
    </li>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  // The `InputGroup` box: a hairline on a transparent fill, with a 1px line
  // drawn just inside the edge while the input has focus.
  box: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      ':has([data-invalid])': { default: colors.red, [media.hover]: colors.red },
      ':has([aria-invalid="true"])': { default: colors.red, [media.hover]: colors.red },
    },
    backgroundColor: 'transparent',
    outlineWidth: borders.hairline,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    outlineStyle: {
      default: 'none',
      ':has(input:focus)': 'solid',
    },
    outlineColor: {
      default: colors.accent,
      ':has([data-invalid])': colors.red,
      ':has([aria-invalid="true"])': colors.red,
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    cursor: { default: 'text', '[data-disabled]': 'not-allowed' },
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  control: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    height: '100%',
    margin: 0,
    paddingBlock: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    outlineStyle: 'none',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    color: colors.textPrimary,
    cursor: { default: 'text', ':disabled': 'not-allowed' },
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
    // Hide Edge's own reveal button; the toggle does that job.
    '::-ms-reveal': { display: 'none' },
  },
  toggle: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
      '[data-visible]': colors.textPrimary,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: 'transparent',
        [media.hover]: colors.bgHover,
      },
      // Restated under the hover query, whose doubled class would otherwise
      // outrank the press while the pointer is over the control.
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
    },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: 0,
    transitionProperty: 'color, background-color',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  capsLock: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: colors.textTertiary,
    opacity: 0,
    transitionProperty: 'opacity',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  capsLockOn: {
    opacity: 1,
  },
  requirements: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: sizes._6,
    rowGap: sizes._2,
    margin: 0,
    padding: 0,
    listStyle: 'none',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.mini,
    lineHeight: lineHeights.snug,
  },
  requirement: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._2,
    color: colors.textTertiary,
    transitionProperty: 'color',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
  },
  requirementMet: {
    color: colors.textSecondary,
  },
  requirementIcon: {
    display: 'inline-flex',
    color: colors.textQuaternary,
  },
  requirementIconMet: {
    color: colors.green,
  },
  visuallyHidden: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    margin: '-1px',
    padding: 0,
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },
})

// The box's padding plus the control's matches `Input`'s text inset at each
// size, so a password field lines up with the fields above it.
const boxSizes = stylex.create({
  sm: {
    height: controls.heightSm,
    paddingInline: sizes._1,
    gap: sizes._1,
    borderRadius: radii._3,
  },
  md: {
    height: controls.heightMd,
    paddingInline: sizes._2,
    gap: sizes._1,
    borderRadius: radii._4,
  },
  lg: {
    height: controls.heightLg,
    paddingInline: sizes._3,
    gap: sizes._2,
    borderRadius: radii._4,
  },
})

// Touch devices get 16px so iOS does not zoom the page on focus.
const controlSizes = stylex.create({
  sm: {
    paddingInline: sizes._3,
    fontSize: { default: fontSizes.mini, [media.coarse]: '16px' },
  },
  md: {
    paddingInline: sizes._4,
    fontSize: { default: fontSizes.small, [media.coarse]: '16px' },
  },
  lg: {
    paddingInline: sizes._4,
    fontSize: { default: fontSizes.regular, [media.coarse]: '16px' },
  },
})

const toggleSizes = stylex.create({
  sm: { width: sizes._9, height: sizes._9, borderRadius: radii._2 },
  md: {
    width: controls.heightSm,
    height: controls.heightSm,
    borderRadius: radii._3,
  },
  lg: {
    width: controls.heightMd,
    height: controls.heightMd,
    borderRadius: radii._3,
  },
})
