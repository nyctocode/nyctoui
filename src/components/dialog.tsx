import * as React from 'react'
import {
  AlertDialog as UiAlertDialog,
  AlertDialogBackdrop as UiAlertDialogBackdrop,
  AlertDialogContent as UiAlertDialogContent,
  AlertDialogTrigger as UiAlertDialogTrigger,
} from '@ui-sdk/react/alert-dialog'
import {
  Dialog as UiDialog,
  DialogBackdrop as UiDialogBackdrop,
  DialogClose as UiDialogClose,
  DialogContent as UiDialogContent,
  DialogDescription as UiDialogDescription,
  DialogTitle as UiDialogTitle,
  DialogTrigger as UiDialogTrigger,
} from '@ui-sdk/react/dialog'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconX } from '@tabler/icons-react'

import { media, motion, sizes } from '../styles/tokens.stylex'
import { Button } from './button'
import { layout, surface } from './dialog-layout'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

// Dialog and AlertDialog share every part but the content: an alert dialog's
// content carries the `alertdialog` role. The root says which one to render.
const AlertContext = React.createContext(false)

/* -------------------------------------------------------------------------- */
/* Roots and triggers                                                         */
/* -------------------------------------------------------------------------- */

export type DialogProps = React.ComponentProps<typeof UiDialog>

/**
 * A modal window over the page. Closes on Escape and on a click outside;
 * pass `closeOnOutsidePress={false}` to keep it open on outside clicks.
 */
export function Dialog(props: DialogProps) {
  return (
    <AlertContext value={false}>
      <UiDialog {...props} />
    </AlertContext>
  )
}

/**
 * Opens the dialog. Renders a plain `<button>`; pass `render={<Button />}` to
 * use a styled one.
 */
export function DialogTrigger(
  props: React.ComponentProps<typeof UiDialogTrigger>,
) {
  return <UiDialogTrigger {...props} />
}

export type AlertDialogProps = React.ComponentProps<typeof UiAlertDialog>

/**
 * A dialog that asks for a decision, such as confirming a delete. It is
 * announced as an `alertdialog` and ignores outside clicks, so it closes only
 * through its buttons or Escape. Uses the same `Dialog*` content parts.
 */
export function AlertDialog(props: AlertDialogProps) {
  return (
    <AlertContext value>
      <UiAlertDialog {...props} />
    </AlertContext>
  )
}

/** Opens an `AlertDialog`. */
export function AlertDialogTrigger(
  props: React.ComponentProps<typeof UiAlertDialogTrigger>,
) {
  return <UiAlertDialogTrigger {...props} />
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export type DialogSize = 'sm' | 'md' | 'lg'

export interface DialogContentProps
  extends WithSx<React.ComponentProps<typeof UiDialogContent>> {
  /**
   * Width: 440px for confirmations, 560px for forms, 800px for documents.
   * Never wider than the screen. @default 'md'
   */
  size?: DialogSize
}

/**
 * The window itself, with the backdrop behind it. Put a `DialogHeader`,
 * an optional `DialogBody` and a `DialogFooter` inside.
 */
export function DialogContent({
  size = 'md',
  sx,
  ...props
}: DialogContentProps) {
  const alert = React.use(AlertContext)
  const Backdrop = alert ? UiAlertDialogBackdrop : UiDialogBackdrop
  const Content = alert ? UiAlertDialogContent : UiDialogContent
  return (
    <>
      <Backdrop {...stylex.props(surface.backdrop, styles.backdrop)} />
      <Content
        {...props}
        {...stylex.props(surface.popup, styles.popup, sizeStyles[size], sx)}
      />
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

/** Holds the title, the description and a `DialogCloseButton`. */
export function DialogHeader({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(layout.header, sx)} />
}

/** Names the dialog for assistive tech. An `<h2>`. */
export function DialogTitle({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDialogTitle>>) {
  return <UiDialogTitle {...props} {...stylex.props(layout.title, sx)} />
}

/** Secondary text under the title, read out when the dialog opens. */
export function DialogDescription({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDialogDescription>>) {
  return (
    <UiDialogDescription
      {...props}
      {...stylex.props(layout.description, sx)}
    />
  )
}

/**
 * The main content, between hairlines. Scrolls on its own when the dialog
 * would be taller than the screen, so the header and footer stay in view.
 */
export function DialogBody({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(layout.body, sx)} />
}

/** Actions, aligned to the end. Put the primary action last. */
export function DialogFooter({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(layout.footer, sx)} />
}

/**
 * Closes the dialog. Renders a plain `<button>`; pass
 * `render={<Button />}` for a styled one, such as a Cancel action.
 */
export function DialogClose(
  props: React.ComponentProps<typeof UiDialogClose>,
) {
  return <UiDialogClose {...props} />
}

/** The X at the end of a `DialogHeader`. Labelled “Close” unless you relabel it. */
export function DialogCloseButton({
  'aria-label': ariaLabel = 'Close',
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDialogClose>>) {
  return (
    <UiDialogClose
      {...props}
      render={
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          aria-label={ariaLabel}
          sx={[layout.close, sx]}
        />
      }
    >
      <IconX size={16} aria-hidden />
    </UiDialogClose>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  backdrop: {
    opacity: {
      default: 1,
      '[data-starting-style]': 0,
      '[data-ending-style]': 0,
    },
    transitionProperty: 'opacity',
    // Leaves as fast as the popup does, so the page isn't dimmed after it.
    transitionDuration: {
      default: motion.control,
      '[data-ending-style]': motion.quick,
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  // Sits in the upper part of the screen rather than dead center, so dialogs
  // of different heights open at the same place.
  popup: {
    position: 'fixed',
    inset: 0,
    width: `calc(100% - ${sizes._16})`,
    height: 'fit-content',
    marginInline: 'auto',
    marginBlockStart: `max(${sizes._8}, 13vh)`,
    marginBlockEnd: 'auto',
    maxHeight: `calc(100dvh - max(${sizes._8}, 13vh) - ${sizes._8})`,
    // A parent behind a nested dialog steps back and up, so its top edge
    // peeks out above the dialog in front, like a stack of cards.
    scale: 'calc(1 - 0.04 * var(--dialog-stack, 0))',
    translate: `0 calc(${sizes._6} * -1 * var(--dialog-stack, 0))`,
    transformOrigin: 'top center',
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
    // Under reduced motion the stack still steps back, but snaps there
    // instead of sliding; only opacity fades.
    transitionProperty: {
      default: 'opacity, transform, scale, translate',
      [media.reducedMotion]: 'opacity',
    },
    transitionDuration: {
      default: motion.control,
      '[data-ending-style]': motion.quick,
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
})

const sizeStyles = stylex.create({
  sm: { maxWidth: sizes._220 },
  md: { maxWidth: sizes._280 },
  lg: { maxWidth: sizes._400 },
})
