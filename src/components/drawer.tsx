import * as React from 'react'
import {
  Drawer as UiDrawer,
  DrawerBackdrop as UiDrawerBackdrop,
  DrawerClose as UiDrawerClose,
  DrawerContent as UiDrawerContent,
  DrawerDescription as UiDrawerDescription,
  DrawerTitle as UiDrawerTitle,
  DrawerTrigger as UiDrawerTrigger,
} from '@ui-sdk/react/drawer'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconX } from '@tabler/icons-react'

import { colors, radii, sizes } from '../styles/tokens.stylex'
import { Button } from './button'
import { layout, surface } from './dialog-layout'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type DrawerSide = 'left' | 'right' | 'bottom'

const SideContext = React.createContext<DrawerSide>('right')

/* -------------------------------------------------------------------------- */
/* Root and trigger                                                           */
/* -------------------------------------------------------------------------- */

export interface DrawerProps
  extends Omit<React.ComponentProps<typeof UiDrawer>, 'side'> {
  /**
   * The edge the panel slides in from. Swiping back toward that edge closes
   * it. @default 'right'
   */
  side?: DrawerSide
}

/**
 * A panel that slides in from the edge of the screen and can be swiped away.
 * Use it for detail views and, from the bottom, for sheets on small screens.
 */
export function Drawer({ side = 'right', ...props }: DrawerProps) {
  return (
    <SideContext value={side}>
      <UiDrawer side={side} {...props} />
    </SideContext>
  )
}

/**
 * Opens the drawer. Renders a plain `<button>`; pass `render={<Button />}` to
 * use a styled one.
 */
export function DrawerTrigger(
  props: React.ComponentProps<typeof UiDrawerTrigger>,
) {
  return <UiDrawerTrigger {...props} />
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export type DrawerSize = 'sm' | 'md' | 'lg'

export interface DrawerContentProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiDrawerContent>, 'children'>
  > {
  /**
   * Width of a side drawer: 320, 400 or 560px, never wider than the screen
   * allows. A bottom drawer spans the screen up to 640px. @default 'md'
   */
  size?: DrawerSize
  children?: React.ReactNode
}

/**
 * The panel, with the backdrop behind it. Put a `DrawerHeader`, a
 * `DrawerBody` and an optional `DrawerFooter` inside. A bottom drawer adds a
 * grab handle on top. Pass `container`, such as a `Phone` screen, to cover
 * that element only.
 */
export function DrawerContent({
  size = 'md',
  sx,
  children,
  ...props
}: DrawerContentProps) {
  const side = React.use(SideContext)

  return (
    <>
      <UiDrawerBackdrop {...stylex.props(surface.backdrop)} />
      <UiDrawerContent
        {...props}
        {...stylex.props(
          surface.popup,
          styles.popup,
          popups[side],
          side !== 'bottom' && widths[size],
          sx,
        )}
      >
        {side === 'bottom' && (
          <div aria-hidden {...stylex.props(styles.handle)} />
        )}
        {children}
      </UiDrawerContent>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

/** Holds the title, the description and a `DrawerCloseButton`. */
export function DrawerHeader({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(layout.header, sx)} />
}

/** Names the drawer for assistive tech. An `<h2>`. */
export function DrawerTitle({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDrawerTitle>>) {
  return <UiDrawerTitle {...props} {...stylex.props(layout.title, sx)} />
}

/** Secondary text under the title, read out when the drawer opens. */
export function DrawerDescription({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDrawerDescription>>) {
  return (
    <UiDrawerDescription
      {...props}
      {...stylex.props(layout.description, sx)}
    />
  )
}

/** The main content. Fills the panel and scrolls on its own. */
export function DrawerBody({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(layout.body, sx)} />
}

/** Actions, aligned to the end and pinned to the bottom of the panel. */
export function DrawerFooter({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(layout.footer, sx)} />
}

/**
 * Closes the drawer. Renders a plain `<button>`; pass `render={<Button />}`
 * for a styled one.
 */
export function DrawerClose(
  props: React.ComponentProps<typeof UiDrawerClose>,
) {
  return <UiDrawerClose {...props} />
}

/** The X at the end of a `DrawerHeader`. Labelled “Close” unless you relabel it. */
export function DrawerCloseButton({
  'aria-label': ariaLabel = 'Close',
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDrawerClose>>) {
  return (
    <UiDrawerClose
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
    </UiDrawerClose>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// The panel floats this far from the screen edges, like an inset view. The
// drawer moves the panel itself, so the styles only size and place it.
const GAP = sizes._4

const styles = stylex.create({
  popup: {
    margin: GAP,
    marginBlockEnd: `max(${GAP}, env(safe-area-inset-bottom))`,
    userSelect: { default: 'auto', '[data-dragging]': 'none' },
  },
  handle: {
    flexShrink: 0,
    width: sizes._18,
    height: sizes._2,
    marginBlockStart: sizes._4,
    marginInline: 'auto',
    borderRadius: radii.full,
    backgroundColor: colors.bgTintActive,
  },
})

const popups = stylex.create({
  left: { height: `calc(100% - ${GAP} * 2)` },
  right: { height: `calc(100% - ${GAP} * 2)` },
  // Leaves a strip of page above the sheet to tap out on.
  bottom: {
    width: `calc(100% - ${GAP} * 2)`,
    maxWidth: sizes._320,
    marginInline: 'auto',
    maxHeight: `calc(100% - ${sizes._20})`,
  },
})

// Side drawers keep 32px of page visible so an outside tap can close them.
const widths = stylex.create({
  sm: { width: sizes._160, maxWidth: `calc(100% - ${sizes._16})` },
  md: { width: sizes._200, maxWidth: `calc(100% - ${sizes._16})` },
  lg: { width: sizes._280, maxWidth: `calc(100% - ${sizes._16})` },
})
