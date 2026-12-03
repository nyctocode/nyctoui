import * as React from 'react'
import {
  Toast as UiToast,
  ToastAction as UiToastAction,
  ToastClose as UiToastClose,
  ToastDescription as UiToastDescription,
  ToastRegion as UiToastRegion,
  ToastTitle as UiToastTitle,
  createToaster,
  toast as globalToast,
} from '@ui-sdk/react/toast'
import type {
  ToastData,
  Toaster as ToasterQueue,
  ToastType as UiToastType,
} from '@ui-sdk/react/toast'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import {
  IconAlertCircleFilled,
  IconAlertTriangleFilled,
  IconCircleCheckFilled,
  IconInfoCircleFilled,
  IconLoader2,
  IconX,
} from '@tabler/icons-react'

import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  fonts,
  media,
  motion,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'
import { Button } from './button'
import type { ButtonVariant } from './button'
import { toastRoot } from '../styles/markers.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export { createToaster }
export type { ToasterQueue }

/** A toast as the queue hands it to a renderer. */
export type ToastObject = ToastData<React.ReactNode>

/**
 * Types the built-in icon knows. `default` shows no icon.
 */
export type ToastType = UiToastType

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

const ToasterContext = React.createContext<ToasterQueue<React.ReactNode>>(globalToast)
const SideContext = React.createContext<'top' | 'bottom'>('bottom')
const TypeContext = React.createContext<ToastType>('default')

/* -------------------------------------------------------------------------- */
/* Provider, queue and region                                                 */
/* -------------------------------------------------------------------------- */

export interface ToastProviderProps {
  /**
   * The queue to show and add to. Leave it out for a queue of this
   * provider's own; outside any provider, toasts go to the page's shared one.
   */
  toaster?: ToasterQueue<React.ReactNode>
  children?: React.ReactNode
}

/**
 * Gives the `Toaster` and `useToast` inside it a queue of their own, so a
 * second stack keeps its toasts apart. The app's main stack needs no
 * provider.
 */
export function ToastProvider({ toaster, children }: ToastProviderProps) {
  const [own] = React.useState(() => toaster ?? createToaster<React.ReactNode>())
  return <ToasterContext value={toaster ?? own}>{children}</ToasterContext>
}

/**
 * The queue to show toasts with: `toast('Saved')`, `toast.success(…)`,
 * `toast.promise(…)`, `toast.update(id, …)` and `toast.dismiss(id)`. Outside
 * React, import `toast` instead.
 */
export function useToast() {
  return React.use(ToasterContext)
}

/** Shows a toast in the page's shared queue, from anywhere. */
export const toast = globalToast

const ALIGN = { left: 'start', center: 'center', right: 'end' } as const

export interface ToasterProps
  extends WithSx<
    Omit<
      React.ComponentProps<typeof UiToastRegion>,
      'children' | 'toaster' | 'side' | 'align'
    >
  > {
  /** The corner or edge the stack sits at. @default 'bottom-right' */
  position?: ToastPosition
  /**
   * Renders one toast. Leave it out for the built-in layout: icon, title,
   * description, action and close button.
   */
  children?: (toast: ToastObject) => React.ReactNode
}

/**
 * The stack the toasts appear in, above everything else on the page. Toasts
 * fan out while it is hovered or focused, and their timers pause. F6 moves
 * focus into it.
 */
export function Toaster({
  position = 'bottom-right',
  children = renderDefaultToast,
  sx,
  ...props
}: ToasterProps) {
  const toaster = useToast()
  const [side, align] = position.split('-') as ['top' | 'bottom', keyof typeof ALIGN]

  return (
    <SideContext value={side}>
      <UiToastRegion
        toaster={toaster}
        side={side}
        align={ALIGN[align]}
        {...props}
        {...stylex.props(
          styles.region,
          side === 'top' ? styles.regionTop : styles.regionBottom,
          regionAlign[align],
          sx,
        )}
      >
        {(item) => <TypeContext value={item.type}>{children(item)}</TypeContext>}
      </UiToastRegion>
    </SideContext>
  )
}

function renderDefaultToast() {
  return (
    <Toast>
      <ToastIcon />
      <ToastTitle />
      <ToastDescription />
      <ToastAction />
      <ToastCloseButton />
    </Toast>
  )
}

/* -------------------------------------------------------------------------- */
/* Parts                                                                      */
/* -------------------------------------------------------------------------- */

export type ToastProps = WithSx<
  Omit<React.ComponentProps<typeof UiToast>, 'children'>
> & { children?: React.ReactNode }

/**
 * One toast: the card in the stack. Lays out a `ToastIcon`, `ToastTitle`,
 * `ToastDescription`, `ToastAction` and `ToastCloseButton` in a row; leave
 * out any of them. Swipes away toward the edge it sits at.
 */
export function Toast({ sx, children, ...props }: ToastProps) {
  const side = React.use(SideContext)

  return (
    <UiToast
      {...props}
      {...stylex.props(
        styles.root,
        side === 'top' ? stack.top : stack.bottom,
        toastRoot,
        sx,
      )}
    >
      {(state) => (
        <div {...stylex.props(styles.clip)}>
          <div
            {...stylex.props(
              styles.content,
              !state.front && !state.expanded && styles.contentBehind,
            )}
          >
            {children}
          </div>
        </div>
      )}
    </UiToast>
  )
}

const icons = {
  success: IconCircleCheckFilled,
  error: IconAlertCircleFilled,
  warning: IconAlertTriangleFilled,
  info: IconInfoCircleFilled,
  loading: IconLoader2,
} satisfies Record<Exclude<ToastType, 'default'>, unknown>

/**
 * The glyph at the start of a toast, picked and tinted by the toast’s
 * `type`; `loading` spins. Pass children to show your own. Renders nothing
 * for a `default` toast with no children.
 */
export function ToastIcon({
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<'span'>>) {
  const type = React.use(TypeContext)
  const known = type === 'default' ? undefined : type
  if (children === undefined && known === undefined) return null

  const Glyph = known && icons[known]
  return (
    <span
      aria-hidden
      {...props}
      {...stylex.props(styles.icon, known && tints[known], sx)}
    >
      {children ??
        (Glyph && (
          <Glyph
            size={16}
            {...stylex.props(known === 'loading' && styles.spinner)}
          />
        ))}
    </span>
  )
}

/** The headline. Shows the toast’s `title`; renders nothing without one. */
export function ToastTitle({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiToastTitle>>) {
  return <UiToastTitle {...props} {...stylex.props(styles.title, sx)} />
}

/**
 * The message under the title, or the whole message when there is no title.
 * Shows the toast’s `description`.
 */
export function ToastDescription({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiToastDescription>>) {
  return (
    <UiToastDescription {...props} {...stylex.props(styles.description, sx)} />
  )
}

export interface ToastActionProps
  extends WithSx<Omit<React.ComponentProps<typeof UiToastAction>, 'render'>> {
  /** Button treatment. @default 'secondary' */
  variant?: ButtonVariant
}

/**
 * A small button at the end, such as Undo. Takes its label and handler from
 * the toast’s `action`; renders nothing without one.
 */
export function ToastAction({
  variant = 'secondary',
  sx,
  ...props
}: ToastActionProps) {
  return (
    <UiToastAction
      {...props}
      render={<Button size="sm" variant={variant} sx={[styles.action, sx]} />}
    />
  )
}

/**
 * Closes the toast. Renders a plain `<button>`; pass `render={<Button />}`
 * for a styled one.
 */
export function ToastClose(props: React.ComponentProps<typeof UiToastClose>) {
  return <UiToastClose {...props} />
}

/**
 * The X at the end of a toast. On a device with a mouse it shows while the
 * toast is hovered or holds focus. Labelled “Dismiss” unless you relabel it.
 */
export function ToastCloseButton({
  'aria-label': ariaLabel = 'Dismiss',
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiToastClose>>) {
  return (
    <UiToastClose
      {...props}
      render={
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          aria-label={ariaLabel}
          sx={[styles.close, sx]}
        />
      }
    >
      <IconX size={16} aria-hidden />
    </UiToastClose>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Space between the stack and the screen edge.
const INSET = sizes._8
// Space between toasts once the stack fans out.
const GAP = sizes._4
// How far each toast behind the front one peeks out, and how much smaller
// it gets per step back.
const PEEK = sizes._5
const SCALE_STEP = 0.05

// ui-sdk writes these on every toast and on the region.
const INDEX = 'var(--toast-index)'
const SWIPE_X = 'var(--toast-swipe-x, 0px)'
const SWIPE_Y = 'var(--toast-swipe-y, 0px)'
const SCALE = `max(0, 1 - ${INDEX} * ${SCALE_STEP})`
// Collapsed, every toast takes the front one's height, so toasts of
// different heights still stack into a neat edge.
const FRONT_HEIGHT = 'var(--toast-front-height, var(--toast-height))'

// A collapsed toast shrinks toward the screen edge, so it is moved back by
// the height it lost, then by its peek.
const COLLAPSED_BOTTOM = `translateX(${SWIPE_X}) translateY(calc(${SWIPE_Y} - ${INDEX} * ${PEEK} - (1 - ${SCALE}) * ${FRONT_HEIGHT})) scale(${SCALE})`
const COLLAPSED_TOP = `translateX(${SWIPE_X}) translateY(calc(${SWIPE_Y} + ${INDEX} * ${PEEK} + (1 - ${SCALE}) * ${FRONT_HEIGHT})) scale(${SCALE})`
const OFFSET_BOTTOM = `calc(${SWIPE_Y} - var(--toast-offset) - ${INDEX} * ${GAP})`
const OFFSET_TOP = `calc(${SWIPE_Y} + var(--toast-offset) + ${INDEX} * ${GAP})`

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
})

const styles = stylex.create({
  // The region sits in the top layer, whose default styles center it; the
  // insets and margin below place it at its edge instead.
  region: {
    position: 'fixed',
    width: sizes._180,
    maxWidth: `calc(100vw - ${INSET} * 2)`,
    height: {
      default: 'var(--toast-front-height, 0px)',
      '[data-expanded]': `calc(var(--toast-stack-height, 0px) + (var(--toast-count, 1) - 1) * ${GAP})`,
    },
    margin: 0,
    padding: 0,
    overflow: 'visible',
    borderWidth: 0,
    backgroundColor: 'transparent',
    listStyle: 'none',
    outlineStyle: 'none',
  },
  regionTop: {
    top: `max(${INSET}, env(safe-area-inset-top))`,
    bottom: 'auto',
  },
  regionBottom: {
    top: 'auto',
    bottom: `max(${INSET}, env(safe-area-inset-bottom))`,
  },
  root: {
    position: 'absolute',
    insetInline: 0,
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    zIndex: `calc(1000 - ${INDEX})`,
    height: {
      default: FRONT_HEIGHT,
      '[data-front]': 'var(--toast-height)',
      '[data-expanded]': 'var(--toast-height)',
    },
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
    lineHeight: sizes._10,
    cursor: 'default',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: borders.ring,
    opacity: {
      default: 1,
      '[data-starting-style]': 0,
      '[data-ending-style]': 0,
    },
    transitionProperty: 'transform, opacity, height',
    // A toast follows the finger while swiped. Reduced motion keeps the fade
    // and drops the slide.
    transitionDuration: {
      default: `${motion.toast}, ${motion.toast}, ${motion.control}`,
      '[data-swiping]': `0s, ${motion.toast}, ${motion.control}`,
      [media.reducedMotion]: `0s, ${motion.toast}, 0s`,
    },
    transitionTimingFunction: motion.easeDrawer,
    // Bridges the gap to the next toast, so moving the pointer across it
    // does not collapse the stack.
    '::after': {
      content: '""',
      position: 'absolute',
      insetInline: 0,
      height: `calc(${GAP} + ${borders.hairline})`,
    },
  },
  // The root eases to a new height when its content changes; this clips the
  // content meanwhile. The root itself cannot clip, or it would cut off its
  // shadow and the hover bridge.
  clip: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minHeight: 0,
    overflow: 'hidden',
    borderRadius: 'inherit',
  },
  // Grid columns, not gaps, keep a missing icon, action or close button from
  // leaving space behind; the parts carry their own margins.
  content: {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr) auto auto',
    alignItems: 'start',
    rowGap: sizes._1,
    paddingBlock: sizes._6,
    paddingInline: sizes._7,
    opacity: 1,
    transitionProperty: 'opacity',
    transitionDuration: motion.regular,
    transitionTimingFunction: motion.easeOutQuad,
  },
  // Toasts behind the front one show only their edge.
  contentBehind: {
    opacity: 0,
  },
  icon: {
    gridColumn: '1',
    gridRow: '1',
    display: 'flex',
    alignItems: 'center',
    height: sizes._10,
    marginInlineEnd: sizes._5,
  },
  spinner: {
    animationName: spin,
    // Slowed, not stopped, under reduced motion: it still says “working”.
    animationDuration: { default: '0.7s', [media.reducedMotion]: '2.1s' },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
  title: {
    gridColumn: '2',
    margin: 0,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: sizes._10,
    color: colors.textPrimary,
    textWrap: 'pretty',
    overflowWrap: 'anywhere',
  },
  description: {
    gridColumn: '2',
    margin: 0,
    fontSize: fontSizes.small,
    lineHeight: sizes._10,
    color: colors.textSecondary,
    textWrap: 'pretty',
    overflowWrap: 'anywhere',
  },
  // A 24px button centred on the 20px first line.
  action: {
    gridColumn: '3',
    gridRow: '1',
    marginBlock: `calc(${sizes._1} * -1)`,
    marginInlineStart: sizes._6,
  },
  close: {
    gridColumn: '4',
    gridRow: '1',
    marginBlock: `calc(${sizes._1} * -1)`,
    marginInlineStart: sizes._2,
    marginInlineEnd: `calc(${sizes._3} * -1)`,
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', toastRoot)]: 1,
      [stylex.when.ancestor(':focus-within', toastRoot)]: 1,
      ':focus-visible': 1,
      [media.noHover]: 1,
    },
  },
})

const regionAlign = stylex.create({
  left: { left: INSET, right: 'auto' },
  right: { left: 'auto', right: INSET },
  center: { left: 0, right: 0, marginInline: 'auto' },
})

const stack = stylex.create({
  bottom: {
    bottom: 0,
    transformOrigin: 'bottom center',
    transform: {
      default: COLLAPSED_BOTTOM,
      '[data-expanded]': `translateX(${SWIPE_X}) translateY(${OFFSET_BOTTOM})`,
      '[data-starting-style]': 'translateY(150%)',
      '[data-ending-style]': {
        default: 'translateY(150%)',
        '[data-swipe-direction="down"]': `translateY(calc(${SWIPE_Y} + 150%))`,
        '[data-swipe-direction="left"]': `translateX(calc(${SWIPE_X} - 150%)) translateY(${OFFSET_BOTTOM})`,
        '[data-swipe-direction="right"]': `translateX(calc(${SWIPE_X} + 150%)) translateY(${OFFSET_BOTTOM})`,
      },
    },
    '::after': { top: '100%' },
  },
  top: {
    top: 0,
    transformOrigin: 'top center',
    transform: {
      default: COLLAPSED_TOP,
      '[data-expanded]': `translateX(${SWIPE_X}) translateY(${OFFSET_TOP})`,
      '[data-starting-style]': 'translateY(-150%)',
      '[data-ending-style]': {
        default: 'translateY(-150%)',
        '[data-swipe-direction="up"]': `translateY(calc(${SWIPE_Y} - 150%))`,
        '[data-swipe-direction="left"]': `translateX(calc(${SWIPE_X} - 150%)) translateY(${OFFSET_TOP})`,
        '[data-swipe-direction="right"]': `translateX(calc(${SWIPE_X} + 150%)) translateY(${OFFSET_TOP})`,
      },
    },
    '::after': { bottom: '100%' },
  },
})

const tints = stylex.create({
  success: { color: colors.green },
  error: { color: colors.red },
  warning: { color: colors.orange },
  info: { color: colors.blue },
  loading: { color: colors.textTertiary },
})
