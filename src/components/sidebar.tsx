import * as React from 'react'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import {
  IconLayoutSidebar,
  IconLayoutSidebarRight,
  IconMenu2,
  IconX,
} from '@tabler/icons-react'

import {
  SCALE,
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
import { Button } from './button'
import { Drawer, DrawerContent } from './drawer'
import {
  sidebarLayoutMain,
  sidebarLayoutRoot,
  sidebarRow,
} from '../styles/markers.stylex'
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
  type ResizableSize,
} from './resizable'
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaViewport,
} from './scroll-area'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type DivProps = WithSx<React.ComponentProps<'div'>>

/* -------------------------------------------------------------------------- */
/* Frame                                                                      */
/* -------------------------------------------------------------------------- */

export interface SidebarProps extends WithSx<React.ComponentProps<'aside'>> {
  /**
   * `flush` sits directly on the page; `floating` is a rounded panel with its
   * own surface. @default 'flush'
   */
  variant?: 'flush' | 'floating'
}

/**
 * Column that holds a header, scrolling content and a footer. Give it a width
 * and height from the layout around it, and an `aria-label` when the page has
 * more than one landmark of this kind.
 */
export function Sidebar({ variant = 'flush', sx, ...props }: SidebarProps) {
  return (
    <aside
      {...props}
      {...stylex.props(styles.sidebar, variant === 'floating' && styles.floating, sx)}
    />
  )
}

/**
 * A 48px row at the top. Inside a `SidebarLayout` it leaves its first slot
 * to the layout's toggle, which sits over it.
 */
export function SidebarHeader({ sx, ...props }: DivProps) {
  const slot = React.use(ToggleSlotContext)
  return (
    <div
      {...props}
      {...stylex.props(
        styles.header,
        slot === 'left' && layoutStyles.slotStart,
        slot === 'right' && layoutStyles.slotEnd,
        sx,
      )}
    />
  )
}

export function SidebarFooter({ sx, ...props }: DivProps) {
  return <div {...props} {...stylex.props(styles.footer, sx)} />
}

/**
 * The scrolling middle of the sidebar. The scrollbar stays out of the way
 * until the area is hovered or scrolled, and content fades at whichever edge
 * has more to scroll to.
 */
export function SidebarContent({ sx, children, ...props }: DivProps) {
  return (
    <ScrollArea sx={styles.scrollRoot}>
      <ScrollAreaViewport>
        <ScrollAreaContent {...props} sx={[styles.content, sx]}>
          {children}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar />
    </ScrollArea>
  )
}

/* -------------------------------------------------------------------------- */
/* Groups                                                                     */
/* -------------------------------------------------------------------------- */

export function SidebarGroup({ sx, ...props }: DivProps) {
  return <div {...props} {...stylex.props(styles.group, sx)} />
}

export function SidebarGroupLabel({ sx, ...props }: DivProps) {
  return <div {...props} {...stylex.props(styles.groupLabel, sx)} />
}

/** Short note shown in a group that has nothing in it yet. */
export function SidebarGroupEmpty({ sx, ...props }: DivProps) {
  return <div {...props} {...stylex.props(styles.groupEmpty, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Items                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * One row. It draws the hover and active background and holds a
 * `SidebarItemButton`, plus optional `SidebarItemActions` beside it.
 */
export function SidebarItem({ sx, ...props }: DivProps) {
  return <div {...props} {...stylex.props(styles.item, sidebarRow, sx)} />
}

export interface SidebarItemButtonProps
  extends WithSx<PartProps<'button'>> {
  /**
   * Marks the row as the current page. Router links that set
   * `aria-current="page"` themselves are picked up without this.
   */
  active?: boolean
}

/**
 * The row's main target. A `<button>` by default; pass `render` to make it a
 * link, e.g. `render={<Link to="/inbox" />}`. Its hit area is stretched over
 * the whole row, so the icon and the padding are clickable too.
 */
export function SidebarItemButton({
  active,
  render,
  sx,
  ...props
}: SidebarItemButtonProps) {
  return renderElement('button', {
      // Only a real button needs a type; on a link it would be invalid.
      type: render ? undefined : 'button',
      'aria-current': active ? 'page' : undefined,
      ...props,
      ...stylex.props(styles.button, sx),
    }, render)
}

type SpanProps = WithSx<React.ComponentProps<'span'>>

/** Fixed square for an icon, so labels line up down the sidebar. */
export function SidebarItemIcon({ sx, ...props }: SpanProps) {
  return <span aria-hidden {...props} {...stylex.props(styles.icon, sx)} />
}

/**
 * Text that never wraps. A label too long for the row fades out at the end
 * and slides into view while the row is hovered.
 */
export function SidebarItemLabel({ sx, children, ...props }: SpanProps) {
  return (
    <span {...props} {...stylex.props(styles.label, sx)}>
      <span {...stylex.props(styles.labelText)}>{children}</span>
    </span>
  )
}

/**
 * Trailing controls for a row, such as a "more" menu. Hidden until the row is
 * hovered, one of the controls has keyboard focus, or its menu is open; always
 * shown on touch screens. Give icon-only buttons an `aria-label`.
 */
export function SidebarItemActions({ sx, ...props }: DivProps) {
  return <div {...props} {...stylex.props(styles.actions, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

export type SidebarLayoutSide = 'left' | 'right'

export interface SidebarLayoutState {
  /** Whether the sidebar is collapsed beside the page, on wide layouts. */
  collapsed: boolean
  /** Collapses or expands the sidebar beside the page. */
  setCollapsed: (collapsed: boolean) => void
  /** Whether the layout is narrower than its `breakpoint`, so the sidebar is a drawer. */
  mobile: boolean
  /** Whether the drawer is open, on narrow layouts. */
  open: boolean
  setOpen: (open: boolean) => void
  /** Collapses or expands the sidebar, or opens or closes the drawer. */
  toggle: () => void
  side: SidebarLayoutSide
  collapsible: boolean
  /** The id of the panel that holds the sidebar, for `aria-controls`. */
  sidebarId: string
}

const SidebarLayoutContext = React.createContext<SidebarLayoutState | null>(
  null,
)

/**
 * The side the layout's toggle sits on, for a `SidebarHeader` it sits over,
 * so the header can leave its first slot free. Null where there is no toggle.
 */
const ToggleSlotContext = React.createContext<SidebarLayoutSide | null>(null)

/**
 * The state of the `SidebarLayout` around the caller, for a keyboard
 * shortcut or a control of your own.
 */
export function useSidebarLayout(): SidebarLayoutState {
  const state = React.use(SidebarLayoutContext)
  if (!state) {
    throw new Error('useSidebarLayout() must be called inside a SidebarLayout.')
  }
  return state
}

export interface SidebarLayoutProps extends DivProps {
  /** The column beside the page, usually a `<Sidebar>` with a `SidebarHeader`. */
  sidebar: React.ReactNode
  /** Which side the sidebar sits on. @default 'left' */
  side?: SidebarLayoutSide
  /**
   * `inset` sets the page in a raised panel beside a sidebar on the shell
   * background; `flush` runs both edge to edge with a hairline between.
   * @default 'inset'
   */
  variant?: 'inset' | 'flush'
  /** The sidebar’s starting width. @default '240px' */
  defaultSize?: ResizableSize
  /** The narrowest the sidebar gets while open. @default '200px' */
  minSize?: ResizableSize
  /** The widest the sidebar gets. @default '360px' */
  maxSize?: ResizableSize
  /**
   * Lets the sidebar collapse: with the toggle, by dragging it below half its
   * `minSize`, or with Enter or a double-click on its edge. @default true
   */
  collapsible?: boolean
  /** Whether the sidebar is collapsed. Pass it to control the layout. */
  collapsed?: boolean
  /** Whether the sidebar starts collapsed, when uncontrolled. @default false */
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /**
   * Below this width of the layout itself, in pixels, the sidebar leaves the
   * page and opens as a drawer over it. Every phone is narrower, and at
   * 640 a 240px sidebar still leaves 400px of page. @default 640
   */
  breakpoint?: number
  /** Saves the sidebar’s width and collapsed state under this key between visits. */
  autoSaveId?: string
  /** Names the drawer the sidebar opens in on narrow layouts. @default 'Sidebar' */
  sidebarLabel?: string
  /** Names the toggle. @default 'Toggle sidebar' */
  toggleLabel?: string
}

/*
 * The toggle sits at the start of a 48px header row, centered on it, and 14px
 * in, so its glyph lines up with the icon column of the sidebar's rows (8px
 * content padding, 8px row padding, a 20px icon box). It never moves; what
 * is around it does.
 */
const TOGGLE_INSET = sizes._7
const TOGGLE_TOP = sizes._6
// The same two in px, for placing the toggle from script.
const TOGGLE_INSET_PX = 7 * SCALE
const TOGGLE_TOP_PX = 6 * SCALE
/**
 * The gap around an inset page. The sidebar's header and the toggle drop by
 * the same amount, so they share a center line with the page's header.
 */
const PAGE_INSET = sizes._4
/** Room a header leaves for the toggle: up to its far edge, plus a 4px gap. */
const TOGGLE_SLOT = `calc(${TOGGLE_INSET} + ${controls.heightSm} + ${sizes._2})`
/** The rail a collapsed sidebar leaves: the toggle with 14px either side. */
const RAIL = `calc(${TOGGLE_INSET} * 2 + ${controls.heightSm})`

// How long the collapse transition runs, plus a frame, before the panels
// stop animating so a drag that follows tracks the pointer exactly.
const ANIMATION_MS = 280
// Hover intent for the peek: long enough that passing over the toggle on
// the way elsewhere does nothing, short enough to feel immediate.
const PEEK_OPEN_DELAY = 50
// Grace before the peek closes, so a pointer that slips off for a moment
// doesn't lose it.
const PEEK_CLOSE_DELAY = 200
/** How far a hidden peek sits toward its edge. */
const PEEK_SHIFT = sizes._3

type Peek = 'closed' | 'open' | 'pinning'

/** A size as pixels, against the layout's own width for percentages. */
function toPixels(size: ResizableSize, total: number) {
  if (typeof size === 'number') return (size / 100) * total
  const value = parseFloat(size)
  if (size.endsWith('px')) return value
  if (size.endsWith('rem')) {
    return value * parseFloat(getComputedStyle(document.documentElement).fontSize)
  }
  return (value / 100) * total
}

/**
 * A page with a sidebar beside it. The layout draws one toggle at the
 * sidebar’s top corner that never moves: it collapses and expands the
 * sidebar, peeks it while hovered with the sidebar collapsed, and opens it as
 * a drawer below `breakpoint`, turning into a close button while it is
 * open. The sidebar can also be resized by its edge. Children are the page:
 * an optional `SidebarLayoutHeader`, the content, and an optional
 * `SidebarLayoutFooter`, which stick to the top and bottom as it scrolls.
 * Fills the height it is given, so give a whole-page layout `100dvh`.
 */
export function SidebarLayout({
  sidebar,
  side = 'left',
  variant = 'inset',
  defaultSize = '240px',
  minSize = '200px',
  maxSize = '360px',
  collapsible = true,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  breakpoint = 640,
  autoSaveId,
  sidebarLabel = 'Sidebar',
  toggleLabel = 'Toggle sidebar',
  ref,
  sx,
  children,
  ...props
}: SidebarLayoutProps) {
  // A saved layout is keyed by panel ids, so they must not change when the
  // page around the layout does.
  const generatedId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const sidebarId = autoSaveId
    ? `${autoSaveId}-sidebar`
    : `sidebar-${generatedId}`
  const [controller] = React.useState(createResizableController)
  const [mobile, setMobile] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [collapsedState, setCollapsedState] = React.useState(defaultCollapsed)
  const collapsed = collapsedProp ?? collapsedState
  const [peek, setPeek] = React.useState<Peek>('closed')
  const [peekWidth, setPeekWidth] = React.useState(0)

  // Collapsed means at size 0, read from the layout rather than from React
  // state, which trails a drag by a render. Undefined until the group has
  // attached and has a layout to read.
  const isClosed = React.useCallback(
    (layout = controller.getLayout()): boolean | undefined => {
      if (layout.length < 2) return undefined
      return layout[side === 'left' ? 0 : layout.length - 1] < 0.01
    },
    [controller, side],
  )

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const peekRef = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const peekTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  // The collapsed state last reported, so a drag reports each change once.
  const reported = React.useRef(collapsed)
  // A sidebar that started collapsed has no width to return to, so the
  // first expand goes to `defaultSize` rather than the minimum.
  const opened = React.useRef(!defaultCollapsed)
  // The open sidebar's width in pixels, so the peek matches it.
  const openWidth = React.useRef<number | null>(null)
  // A click that collapses leaves the pointer on the toggle; the peek waits
  // until it has left, or the sidebar would come straight back.
  const peekSuppressed = React.useRef(false)

  const setRoot = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  // Measures the layout, not the viewport, so it also adapts inside a narrow
  // pane or a preview. Border-box widths ignore transforms, so a scaled
  // frame reads at its real size. The first measure is synchronous, so a
  // layout mounted on the client paints in the right mode.
  React.useLayoutEffect(() => {
    const node = rootRef.current
    if (!node) return
    const measure = (width: number) => setMobile(width < breakpoint)
    measure(node.offsetWidth)
    const observer = new ResizeObserver(([entry]) => {
      measure(entry.borderBoxSize[0]?.inlineSize ?? node.offsetWidth)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [breakpoint])

  const apply = React.useCallback(
    (next: boolean) => {
      if (next === (isClosed() ?? reported.current)) return
      // Set on the element directly, so the transition is in place in the
      // same frame the controller changes the sizes.
      const root = rootRef.current
      root?.setAttribute('data-animating', '')
      clearTimeout(timer.current)
      timer.current = setTimeout(
        () => root?.removeAttribute('data-animating'),
        ANIMATION_MS,
      )
      if (next) {
        controller.collapse(sidebarId)
        return
      }
      // `resize` leaves a collapsed panel closed, so open it first. A
      // sidebar that started collapsed opens at its minimum, then goes on
      // to `defaultSize` a frame later, once the expand has landed. Read
      // the flag first: the expand reports a width, which sets it.
      const first = !opened.current
      if (controller.isCollapsed(sidebarId)) controller.expand(sidebarId)
      if (first) {
        requestAnimationFrame(() => controller.resize(sidebarId, defaultSize))
      }
    },
    [controller, sidebarId, defaultSize, isClosed],
  )

  React.useEffect(
    () => () => {
      clearTimeout(timer.current)
      clearTimeout(peekTimer.current)
    },
    [],
  )

  // A controlled layout follows its prop, and turns back a change from a
  // drag that the owner did not take.
  React.useEffect(() => {
    if (mobile || collapsedProp === undefined) return
    const now = isClosed()
    if (now !== undefined && now !== collapsedProp) apply(collapsedProp)
  })

  // Reports a collapse or expand once, whatever caused it.
  const onCollapsedChangeRef = React.useRef(onCollapsedChange)
  onCollapsedChangeRef.current = onCollapsedChange
  const sync = React.useCallback(
    (layout?: Array<number>) => {
      const now = isClosed(layout)
      if (now === undefined) return
      if (!now) opened.current = true
      if (now === reported.current) return
      reported.current = now
      setCollapsedState(now)
      onCollapsedChangeRef.current?.(now)
    },
    [isClosed],
  )

  // A layout restored by `autoSaveId`, or kept while the sidebar was a
  // drawer, arrives after mount and without a change event, so the panel's
  // size is watched as well. Its settled width is kept for the peek.
  React.useEffect(() => {
    if (mobile) return
    const panel = document.getElementById(sidebarId)
    if (!panel) return
    const observer = new ResizeObserver(() => {
      sync()
      const width = panel.offsetWidth
      if (width > 0 && !rootRef.current?.hasAttribute('data-animating')) {
        openWidth.current = width
      }
    })
    observer.observe(panel)
    return () => observer.disconnect()
  }, [mobile, sidebarId, sync])

  // The drawer belongs to narrow layouts only, and the peek to wide ones.
  React.useEffect(() => {
    if (!mobile) setOpen(false)
    else setPeek('closed')
  }, [mobile])

  // Runs on every frame of a drag, before the layout applies, so it passes
  // the new layout along; `sync` reports only the changes.
  const onLayoutChange = (layout: Array<number>) => sync(layout)

  /* ---------------------------------------------------------------------- */
  /* Peek                                                                   */
  /* ---------------------------------------------------------------------- */

  const canPeek = !mobile && collapsible && collapsed

  const openPeek = () => {
    clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => {
      const root = rootRef.current
      setPeekWidth(
        openWidth.current ??
          toPixels(defaultSize, root ? root.offsetWidth : window.innerWidth),
      )
      setPeek('open')
    }, PEEK_OPEN_DELAY)
  }

  const closePeek = () => {
    clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => {
      // A menu or field inside keeps it open while it has focus.
      if (peekRef.current?.contains(document.activeElement)) return
      setPeek((current) => (current === 'open' ? 'closed' : current))
    }, PEEK_CLOSE_DELAY)
  }

  // Escape puts a peek away, as it would a popup.
  React.useEffect(() => {
    if (peek !== 'open') return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPeek('closed')
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [peek])

  /* ---------------------------------------------------------------------- */
  /* Toggle                                                                 */
  /* ---------------------------------------------------------------------- */

  const toggle = () => {
    if (mobile) {
      setOpen(!open)
      return
    }
    const closed = isClosed() ?? collapsed
    if (!closed) {
      peekSuppressed.current = toggleRef.current?.matches(':hover') ?? false
      apply(true)
      return
    }
    // Pinning a peek: the panel grows in under it, and the peek leaves once
    // the panel has filled its place, so nothing flashes or jumps.
    clearTimeout(peekTimer.current)
    if (peek === 'open') {
      setPeek('pinning')
      setTimeout(() => setPeek('closed'), ANIMATION_MS)
    }
    apply(false)
  }

  // On narrow layouts the toggle stays above the open drawer, as its close
  // button. The drawer sits in the top layer, so the toggle takes a
  // top-layer surface of its own, opened after the drawer's so it stacks
  // above it. It goes to the toggle slot of the sheet's header, measured from
  // the screen's edge, which is where it already is when the layout fills
  // the screen, as an app shell does: there it doesn't move at all.
  React.useEffect(() => {
    const button = toggleRef.current
    if (!mobile || !open || !button) return
    const frame = requestAnimationFrame(() => {
      const width = button.offsetWidth
      const left =
        side === 'left'
          ? TOGGLE_INSET_PX
          : document.documentElement.clientWidth - TOGGLE_INSET_PX - width
      Object.assign(button.style, {
        position: 'fixed',
        inset: 'auto',
        top: `${TOGGLE_TOP_PX}px`,
        left: `${left}px`,
        margin: '0',
        overflow: 'visible',
      })
      button.setAttribute('popover', 'manual')
      button.showPopover()
    })
    return () => {
      cancelAnimationFrame(frame)
      if (button.matches(':popover-open')) button.hidePopover()
      button.removeAttribute('popover')
      for (const property of ['position', 'inset', 'top', 'left', 'margin', 'overflow']) {
        button.style.removeProperty(property)
      }
    }
  }, [mobile, open, side])

  const state: SidebarLayoutState = {
    collapsed,
    setCollapsed: apply,
    mobile,
    open,
    setOpen,
    toggle,
    side,
    collapsible,
    sidebarId,
  }

  const inset = variant === 'inset' && !mobile
  const rail = !mobile && collapsed
  const minWidth =
    typeof minSize === 'string' && !minSize.endsWith('%') ? minSize : undefined
  const showToggle = mobile || collapsible

  // Placeholders hold the page's position among the group's children, so
  // crossing the breakpoint keeps the page mounted and its state with it.
  const sidebarPanel = !mobile && (
    <ResizablePanel
      key="sidebar"
      id={sidebarId}
      defaultSize={defaultCollapsed ? 0 : defaultSize}
      minSize={minSize}
      maxSize={maxSize}
      collapsible={collapsible}
      sx={[
        layoutStyles.panel,
        layoutStyles.sidebarPanel,
        side === 'right' && layoutStyles.sidebarPanelRight,
      ]}
    >
      <div
        {...stylex.props(
          layoutStyles.sidebarSlot,
          minWidth !== undefined && layoutStyles.minWidth(minWidth),
        )}
      >
        <ToggleSlotContext value={showToggle ? side : null}>
          {sidebar}
        </ToggleSlotContext>
      </div>
    </ResizablePanel>
  )
  const handle = !mobile && (
    <ResizableHandle
      key="handle"
      aria-label="Resize sidebar"
      sx={variant === 'inset' && layoutStyles.insetHandle}
    />
  )

  return (
    <SidebarLayoutContext value={state}>
      <div
        ref={setRoot}
        data-mobile={mobile || undefined}
        data-collapsed={(!mobile && collapsed) || undefined}
        data-inset={inset || undefined}
        {...props}
        {...stylex.props(layoutStyles.root, sidebarLayoutRoot, sx)}
      >
        <Resizable
          controller={controller}
          autoSaveId={autoSaveId}
          onLayoutChange={onLayoutChange}
          sx={layoutStyles.group}
        >
          {side === 'left' && sidebarPanel}
          {side === 'left' && handle}
          <ResizablePanel
            key="page"
            id={autoSaveId ? `${autoSaveId}-page` : undefined}
            sx={[layoutStyles.panel, layoutStyles.pagePanel]}
          >
            <ScrollArea
              sx={[
                layoutStyles.page,
                inset && layoutStyles.pageInset,
                inset && side === 'right' && layoutStyles.pageInsetRight,
                rail && (inset ? railInset[side] : railFlush[side]),
                // A marker is valid in `stylex.props`, but `sx` is typed for
                // styles only.
                sidebarLayoutMain as unknown as StyleXStyles,
              ]}
            >
              {/* The sticky header and footer frame the page; a fade would
                  dim them as well. */}
              <ScrollAreaViewport fade={false}>
                <ScrollAreaContent sx={layoutStyles.pageContent}>
                  {children}
                </ScrollAreaContent>
              </ScrollAreaViewport>
              <ScrollAreaScrollbar />
            </ScrollArea>
          </ResizablePanel>
          {side === 'right' && handle}
          {side === 'right' && sidebarPanel}
        </Resizable>

        {/* The collapsed sidebar, shown over the page while the toggle is
            hovered. A copy of the sidebar, inert while hidden, so the panel
            keeps its own state. */}
        {!mobile && (collapsed || peek === 'pinning') && (
          <div
            ref={peekRef}
            inert={peek === 'closed'}
            data-open={peek !== 'closed' || undefined}
            onPointerEnter={() => {
              if (peek === 'open') clearTimeout(peekTimer.current)
            }}
            onPointerLeave={closePeek}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) closePeek()
            }}
            {...stylex.props(
              layoutStyles.peek,
              side === 'right' && layoutStyles.peekRight,
              layoutStyles.width(peekWidth),
            )}
          >
            <div {...stylex.props(layoutStyles.sidebarSlot)}>
              <ToggleSlotContext value={side}>{sidebar}</ToggleSlotContext>
            </div>
          </div>
        )}

        {showToggle && (
          <span
            {...stylex.props(
              layoutStyles.toggleSlot,
              side === 'right' && layoutStyles.toggleSlotEnd,
              inset && layoutStyles.toggleSlotInset,
            )}
          >
            <Button
              ref={toggleRef}
              iconOnly
              size="sm"
              variant="ghost"
              aria-label={toggleLabel}
              aria-expanded={mobile ? open : !collapsed}
              aria-controls={mobile ? undefined : sidebarId}
              onClick={toggle}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse') return
                if (canPeek && !peekSuppressed.current) openPeek()
                else if (peek === 'open') clearTimeout(peekTimer.current)
              }}
              onPointerLeave={() => {
                peekSuppressed.current = false
                if (canPeek || peek === 'open') closePeek()
              }}
            >
              <ToggleIcon mobile={mobile} open={open} side={side} />
            </Button>
          </span>
        )}

        {mobile && (
          <Drawer
            side={side}
            open={open}
            onOpenChange={setOpen}
            // Keeps the toggle usable above the drawer, where it closes it.
            persistentElements={() =>
              toggleRef.current ? [toggleRef.current] : []
            }
          >
            <DrawerContent
              size="sm"
              aria-label={sidebarLabel}
              sx={[layoutStyles.sheet, side === 'right' && layoutStyles.sheetRight]}
            >
              <div
                {...stylex.props(layoutStyles.sidebarSlot)}
                // A link in the sidebar leads away from it, so the drawer
                // closes behind it. Modified clicks open a new tab and keep
                // the drawer.
                onClickCapture={(event) => {
                  const link = (event.target as Element).closest('a[href]')
                  if (
                    link &&
                    event.button === 0 &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    !event.altKey
                  ) {
                    setOpen(false)
                  }
                }}
              >
                <ToggleSlotContext value={side}>{sidebar}</ToggleSlotContext>
              </div>
            </DrawerContent>
          </Drawer>
        )}
      </div>
    </SidebarLayoutContext>
  )
}

/**
 * The toggle's glyph. Wide layouts show the sidebar icon in every state; on
 * narrow ones a menu icon crossfades into a close icon while the drawer is
 * open, in the same spot.
 */
function ToggleIcon({
  mobile,
  open,
  side,
}: {
  mobile: boolean
  open: boolean
  side: SidebarLayoutSide
}) {
  const Base = mobile
    ? IconMenu2
    : side === 'right'
      ? IconLayoutSidebarRight
      : IconLayoutSidebar
  const closing = mobile && open
  return (
    <span aria-hidden {...stylex.props(layoutStyles.icons)}>
      <Base size={16} {...stylex.props(layoutStyles.icon, closing && layoutStyles.iconHidden)} />
      <IconX size={16} {...stylex.props(layoutStyles.icon, !closing && layoutStyles.iconHidden)} />
    </span>
  )
}

/**
 * A 48px bar across the top of the page that stays in place as the page
 * scrolls, with a hairline once content passes under it. Holds a title or
 * breadcrumbs and page actions. On narrow layouts it leaves its first slot
 * to the layout's toggle.
 */
export function SidebarLayoutHeader({ sx, ...props }: DivProps) {
  const layout = React.use(SidebarLayoutContext)
  const slot = layout?.mobile ? layout.side : null
  return (
    <div
      {...props}
      {...stylex.props(
        layoutStyles.header,
        slot === 'left' && layoutStyles.slotStart,
        slot === 'right' && layoutStyles.slotEnd,
        sx,
      )}
    />
  )
}

/**
 * A bar along the bottom of the page that stays in place as the page
 * scrolls, such as a composer or the actions of a form. Put it last.
 */
export function SidebarLayoutFooter({ sx, ...props }: DivProps) {
  return <div {...props} {...stylex.props(layoutStyles.footer, sx)} />
}

// The page moves aside for the rail a collapsed sidebar leaves; the toggle
// stays where it was.
const railInset = stylex.create({
  left: { marginInlineStart: RAIL },
  right: { marginInlineEnd: RAIL },
})

const railFlush = stylex.create({
  left: {
    marginInlineStart: RAIL,
    borderInlineStartWidth: borders.hairline,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.borderTranslucentStrong,
  },
  right: {
    marginInlineEnd: RAIL,
    borderInlineEndWidth: borders.hairline,
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: colors.borderTranslucentStrong,
  },
})

const layoutStyles = stylex.create({
  root: {
    position: 'relative',
    // The peek and the toggle stack above the page here, and nowhere else.
    isolation: 'isolate',
    height: '100%',
    minHeight: 0,
    overflow: 'hidden',
    backgroundColor: colors.bgInset,
    color: colors.textPrimary,
  },
  group: {
    width: '100%',
    height: '100%',
  },
  // Panels animate only while the toggle moves them; during a drag they
  // follow the pointer exactly.
  panel: {
    transitionProperty: {
      default: 'none',
      [stylex.when.ancestor('[data-animating]', sidebarLayoutRoot)]:
        'flex-grow, flex-basis',
    },
    transitionDuration: {
      default: motion.regular,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuart,
  },
  // While collapsing, the sidebar keeps its minimum width and slides out
  // past the panel's outer edge instead of squeezing its labels.
  sidebarPanel: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  sidebarPanelRight: {
    justifyContent: 'flex-start',
  },
  sidebarSlot: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    flexGrow: 1,
    width: '100%',
    height: '100%',
    minHeight: 0,
  },
  minWidth: (minWidth: string) => ({ minWidth }),
  width: (width: number) => ({ width }),
  // The inset page's own edge marks the boundary, so the line only shows
  // while the handle is hovered, dragged or focused.
  insetHandle: {
    backgroundColor: 'transparent',
  },
  pagePanel: {
    display: 'flex',
  },
  page: {
    flexGrow: 1,
    minWidth: 0,
    backgroundColor: colors.bgMain,
    transitionProperty: {
      default: 'none',
      [stylex.when.ancestor('[data-animating]', sidebarLayoutRoot)]: 'margin',
    },
    transitionDuration: {
      default: motion.regular,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuart,
  },
  // Inset from the shell on every side but the sidebar's, where the
  // sidebar's own padding already makes the gap.
  pageInset: {
    margin: PAGE_INSET,
    marginInlineStart: 0,
    borderRadius: radii._6,
    boxShadow: shadows.card,
  },
  pageInsetRight: {
    marginInlineStart: PAGE_INSET,
    marginInlineEnd: 0,
  },
  // A column at least as tall as the page, so the footer can sit at the
  // bottom of a short page.
  pageContent: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100%',
  },
  // Flush with the top, bottom and outer edge, where the open sidebar sits,
  // so its header lines up under the toggle. A raised surface, since it
  // covers the page.
  peek: {
    position: 'absolute',
    zIndex: 1,
    insetBlock: 0,
    insetInlineStart: 0,
    display: 'flex',
    backgroundColor: colors.bgPopover,
    borderInlineEndWidth: borders.hairline,
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: colors.borderPopover,
    boxShadow: shadows.popover,
    // Fades in with a slight move away from its edge, then sits where the
    // open sidebar would. Leaves faster than it came. Reduced motion keeps
    // only the fade.
    opacity: { default: 0, '[data-open]': 1 },
    transform: {
      default: `translateX(calc(${PEEK_SHIFT} * -1))`,
      ':dir(rtl)': `translateX(${PEEK_SHIFT})`,
      [media.reducedMotion]: 'none',
      '[data-open]': 'none',
    },
    visibility: { default: 'hidden', '[data-open]': 'visible' },
    transitionProperty: 'opacity, transform, visibility',
    transitionDuration: { default: motion.control, '[data-open]': motion.peek },
    transitionTimingFunction: motion.easeOutQuad,
  },
  peekRight: {
    insetInlineStart: 'auto',
    insetInlineEnd: 0,
    borderInlineEndWidth: 0,
    borderInlineStartWidth: borders.hairline,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.borderPopover,
    transform: {
      default: `translateX(${PEEK_SHIFT})`,
      ':dir(rtl)': `translateX(calc(${PEEK_SHIFT} * -1))`,
      [media.reducedMotion]: 'none',
      '[data-open]': 'none',
    },
  },
  toggleSlot: {
    position: 'absolute',
    zIndex: 2,
    top: TOGGLE_TOP,
    insetInlineStart: TOGGLE_INSET,
    display: 'flex',
  },
  toggleSlotEnd: {
    insetInlineStart: 'auto',
    insetInlineEnd: TOGGLE_INSET,
  },
  toggleSlotInset: {
    top: `calc(${TOGGLE_TOP} + ${PAGE_INSET})`,
  },
  // Both glyphs share one cell, so the swap never moves the button's
  // content.
  icons: {
    display: 'grid',
    placeItems: 'center',
  },
  icon: {
    gridArea: '1 / 1',
    opacity: 1,
    transform: 'none',
    transitionProperty: 'opacity, transform',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  iconHidden: {
    opacity: 0,
    transform: {
      default: 'scale(0.8)',
      [media.reducedMotion]: 'none',
    },
  },
  // Full height and flush with the screen's edge, so the sidebar's header
  // lines up under the toggle, which stays where it is on the page.
  sheet: {
    margin: 0,
    marginBlockEnd: 0,
    height: '100%',
    borderBlockWidth: 0,
    borderInlineStartWidth: 0,
    borderStartStartRadius: 0,
    borderEndStartRadius: 0,
  },
  sheetRight: {
    borderInlineStartWidth: borders.hairline,
    borderInlineEndWidth: 0,
    borderStartStartRadius: radii._6,
    borderEndStartRadius: radii._6,
    borderStartEndRadius: 0,
    borderEndEndRadius: 0,
  },
  slotStart: {
    paddingInlineStart: TOGGLE_SLOT,
  },
  slotEnd: {
    paddingInlineEnd: TOGGLE_SLOT,
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: sizes._2,
    minHeight: sizes._24,
    // Text sits 16px in, as it does in the sidebar's header, where a ghost
    // button adds its own 8px. Breadcrumbs pull in to line up with this edge.
    paddingInline: sizes._8,
    backgroundColor: colors.bgMain,
    borderBlockEndWidth: borders.hairline,
    borderBlockEndStyle: 'solid',
    // Hidden by default, so it does not flash before the scroll area has
    // measured itself.
    borderBlockEndColor: {
      default: 'transparent',
      [stylex.when.ancestor('[data-overflow-y]', sidebarLayoutMain)]: {
        default: colors.borderPrimary,
        [stylex.when.ancestor('[data-at-y-start]', sidebarLayoutMain)]:
          'transparent',
      },
    },
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  footer: {
    position: 'sticky',
    bottom: 0,
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: sizes._4,
    minHeight: sizes._24,
    marginBlockStart: 'auto',
    paddingInline: sizes._4,
    paddingBlockStart: sizes._4,
    paddingBlockEnd: `max(${sizes._4}, env(safe-area-inset-bottom))`,
    backgroundColor: colors.bgMain,
    borderBlockStartWidth: borders.hairline,
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: {
      default: 'transparent',
      [stylex.when.ancestor('[data-overflow-y]', sidebarLayoutMain)]: {
        default: colors.borderPrimary,
        [stylex.when.ancestor('[data-at-y-end]', sidebarLayoutMain)]:
          'transparent',
      },
    },
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
})

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const LABEL_FADE = sizes._6

const styles = stylex.create({
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    minHeight: 0,
    height: '100%',
    overflow: 'hidden',
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.snug,
  },
  floating: {
    borderRadius: radii._6,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: sizes._2,
    minHeight: sizes._24,
    paddingInline: sizes._4,
    // Beside an inset page, drops to center on the page's header, which
    // starts below the page's top gap.
    marginBlockStart: {
      default: 0,
      [stylex.when.ancestor('[data-inset]', sidebarLayoutRoot)]: PAGE_INSET,
    },
  },
  footer: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    padding: sizes._4,
  },
  scrollRoot: {
    position: 'relative',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minHeight: 0,
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._8,
    minWidth: 0,
    padding: sizes._4,
  },
  group: {
    display: 'flex',
    flexDirection: 'column',
    gap: borders.hairline,
    minWidth: 0,
  },
  groupLabel: {
    display: 'flex',
    alignItems: 'center',
    minHeight: sizes._14,
    // Lines up with the icons in the rows below.
    paddingInline: sizes._5,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    color: colors.textTertiary,
    userSelect: 'none',
  },
  groupEmpty: {
    paddingInline: sizes._5,
    paddingBlock: sizes._3,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    color: colors.textQuaternary,
  },
  item: {
    position: 'relative',
    isolation: 'isolate',
    display: 'flex',
    alignItems: 'center',
    gap: sizes._2,
    minWidth: 0,
    height: sizes._14,
    paddingInlineStart: sizes._4,
    paddingInlineEnd: sizes._2,
    borderRadius: radii._4,
    fontWeight: fontWeights.medium,
    color: {
      default: colors.textSecondary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
      ':has([aria-current])': { default: colors.textPrimary, [media.hover]: colors.textPrimary },
    },
    // No transition: a background that trails the pointer makes a list feel
    // slow to scan.
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: 'transparent',
        [media.hover]: colors.bgHover,
      },
      // Restated under hover so the current row keeps its stronger fill
      // while the pointer is over it.
      ':has([aria-current])': {
        default: colors.bgActive,
        ':hover': {
          default: colors.bgActive,
          [media.hover]: colors.bgActive,
        },
      },
    },
    cursor: 'default',
    userSelect: 'none',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    alignSelf: 'stretch',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    gap: sizes._2,
    minWidth: 0,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii._3,
    backgroundColor: 'transparent',
    color: 'inherit',
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontWeight: 'inherit',
    lineHeight: 'inherit',
    textAlign: 'start',
    textDecoration: 'none',
    // Links show the pointer; buttons keep the default cursor.
    cursor: { default: 'default', '[href]': 'pointer' },
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: 0,
    outlineColor: colors.focusRing,
    opacity: { default: 1, ':disabled': 0.5 },
    // Covers the row, so its padding and icon are part of the target.
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: radii._4,
    },
  },
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: sizes._10,
    height: sizes._10,
    color: colors.textTertiary,
  },
  label: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    // Lets the text below measure against this box with `cqw`.
    containerType: 'inline-size',
    maskImage: `linear-gradient(to right, black calc(100% - ${LABEL_FADE}), transparent)`,
  },
  // The trailing padding keeps a label that fits clear of the fade. On hover
  // the text slides left by exactly the amount that was cut off: `100cqw` is
  // the visible width and `100%` the text's own, so their difference is the
  // overflow, and `min()` leaves short labels where they are.
  labelText: {
    display: 'inline-block',
    paddingInlineEnd: LABEL_FADE,
    translate: {
      default: '0px',
      [stylex.when.ancestor(':hover', sidebarRow)]: {
        default: '0px',
        '@media (hover: hover) and (prefers-reduced-motion: no-preference)':
          'min(0px, calc(100cqw - 100%))',
      },
    },
    transitionProperty: 'translate',
    transitionTimingFunction: 'linear',
    transitionDuration: { default: '0.2s', [stylex.when.ancestor(':hover', sidebarRow)]: '2.5s' },
    transitionDelay: { default: '0s', [stylex.when.ancestor(':hover', sidebarRow)]: '0.4s' },
  },
  // Collapsed to nothing rather than `display: none`, so the controls stay in
  // the tab order and reveal themselves when focused.
  actions: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: sizes._1,
    width: {
      default: 0,
      [stylex.when.ancestor(':hover', sidebarRow)]: 'auto',
      ':focus-within': 'auto',
      ':has([data-open])': 'auto',
      ':has([data-slot="menu-content"])': 'auto',
      [media.noHover]: 'auto',
    },
    overflow: {
      default: 'hidden',
      [stylex.when.ancestor(':hover', sidebarRow)]: 'visible',
      ':focus-within': 'visible',
      ':has([data-open])': 'visible',
      ':has([data-slot="menu-content"])': 'visible',
      [media.noHover]: 'visible',
    },
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', sidebarRow)]: 1,
      ':focus-within': 1,
      ':has([data-open])': 1,
      ':has([data-slot="menu-content"])': 1,
      [media.noHover]: 1,
    },
  },
})
