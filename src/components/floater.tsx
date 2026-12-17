import * as React from 'react'
import { announce, bindDrag, dragThreshold } from '@ui-sdk/core'
import { createVelocityTracker, projectDistance } from '@ui-sdk/core/gesture'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconGripHorizontal, IconGripVertical } from '@tabler/icons-react'

import {
  borders,
  colors,
  controls,
  fontSizes,
  fonts,
  lineHeights,
  media,
  motion,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/* -------------------------------------------------------------------------- */
/* Placement                                                                  */
/* -------------------------------------------------------------------------- */

/** An edge the floater rests against. */
export type FloaterSide = 'top' | 'right' | 'bottom' | 'left'

/**
 * A resting spot along a side: `start` is the left or top end, `end` the
 * right or bottom end. Physical, like the sides, so a floater stays where it
 * was put whatever the text direction.
 */
export type FloaterStop = 'start' | 'center' | 'end'

/**
 * Where a pinned floater rests: against `side`, at `offset` along it, from 0
 * (the left or top end) to 1 (the right or bottom end). A corner is 0 or 1.
 */
export interface FloaterEdgePlacement {
  side: FloaterSide
  offset: number
}

/**
 * Where an unpinned floater rests (`sides={false}`): `x` and `y` from 0 (the
 * left or top of the room it moves in) to 1 (the right or bottom), so it
 * keeps its place in proportion as that room resizes.
 */
export interface FloaterFreePlacement {
  x: number
  y: number
}

/** Where the floater rests: against an edge, or anywhere when unpinned. */
export type FloaterPlacement = FloaterEdgePlacement | FloaterFreePlacement

/** The eight named spots: four corners and the middle of each side. */
export type FloaterPlacementName =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'right'
  | 'bottom-right'
  | 'bottom'
  | 'bottom-left'
  | 'left'

export interface FloaterPlacementChangeDetails {
  /** What moved it: a pointer drag or a key. */
  reason: 'drag' | 'keyboard'
}

const SIDES: Array<FloaterSide> = ['top', 'bottom', 'left', 'right']
const STOPS: Array<FloaterStop> = ['start', 'center', 'end']
const STOP_OFFSET: Record<FloaterStop, number> = { start: 0, center: 0.5, end: 1 }

const NAMED: Record<FloaterPlacementName, FloaterEdgePlacement> = {
  'top-left': { side: 'top', offset: 0 },
  top: { side: 'top', offset: 0.5 },
  'top-right': { side: 'top', offset: 1 },
  right: { side: 'right', offset: 0.5 },
  'bottom-right': { side: 'bottom', offset: 1 },
  bottom: { side: 'bottom', offset: 0.5 },
  'bottom-left': { side: 'bottom', offset: 0 },
  left: { side: 'left', offset: 0.5 },
}

function toPlacement(
  value: FloaterPlacement | FloaterPlacementName,
): FloaterPlacement {
  return typeof value === 'string' ? NAMED[value] : value
}

const isEdge = (placement: FloaterPlacement): placement is FloaterEdgePlacement =>
  'side' in placement

const samePlacement = (a: FloaterPlacement, b: FloaterPlacement) =>
  isEdge(a) && isEdge(b)
    ? a.side === b.side && a.offset === b.offset
    : !isEdge(a) && !isEdge(b) && a.x === b.x && a.y === b.y

const horizontal = (side: FloaterSide) => side === 'top' || side === 'bottom'

// Room the floater can travel in, in px from its containing block's
// top-left corner: the boundary less the floater and its insets.
interface Track {
  /** The boundary, which a held floater may not leave. */
  left: number
  top: number
  right: number
  bottom: number
  minX: number
  maxX: number
  minY: number
  maxY: number
}

interface Point {
  x: number
  y: number
}

const along = (min: number, max: number, fraction: number) =>
  min + (max - min) * fraction
const fractionOf = (value: number, min: number, max: number) =>
  max > min ? clamp((value - min) / (max - min), 0, 1) : 0.5

function pointOf(placement: FloaterPlacement, t: Track): Point {
  if (!isEdge(placement)) {
    return { x: along(t.minX, t.maxX, placement.x), y: along(t.minY, t.maxY, placement.y) }
  }
  const { side, offset } = placement
  switch (side) {
    case 'top':
      return { x: along(t.minX, t.maxX, offset), y: t.minY }
    case 'bottom':
      return { x: along(t.minX, t.maxX, offset), y: t.maxY }
    case 'left':
      return { x: t.minX, y: along(t.minY, t.maxY, offset) }
    case 'right':
      return { x: t.maxX, y: along(t.minY, t.maxY, offset) }
  }
}

// Unpinned, the spot under `point`, kept inside the insets.
function freeAt(point: Point, t: Track): FloaterFreePlacement {
  return { x: fractionOf(point.x, t.minX, t.maxX), y: fractionOf(point.y, t.minY, t.maxY) }
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

// Every allowed spot. Sides come in a fixed order, top and bottom first, so a
// corner two sides share is reported against a horizontal side and a bar
// keeps its row.
function stopsOf(
  sides: Array<FloaterSide>,
  stops: Array<FloaterStop>,
): Array<FloaterPlacement> {
  return SIDES.filter((side) => sides.includes(side)).flatMap((side) =>
    stops.map((stop) => ({ side, offset: STOP_OFFSET[stop] })),
  )
}

// With `snap={false}`, the spot on one side closest to `point`.
function slideTo(side: FloaterSide, point: Point, t: Track): FloaterPlacement {
  const offset = horizontal(side)
    ? fractionOf(point.x, t.minX, t.maxX)
    : fractionOf(point.y, t.minY, t.maxY)
  return { side, offset }
}

function nearest(
  point: Point,
  sides: Array<FloaterSide> | false,
  stops: Array<FloaterStop> | false,
  t: Track,
): FloaterPlacement {
  if (!sides || sides.length === 0) return freeAt(point, t)
  const candidates = stops
    ? stopsOf(sides, stops)
    : SIDES.filter((side) => sides.includes(side)).map((side) =>
        slideTo(side, point, t),
      )
  let best = candidates[0]
  for (const candidate of candidates) {
    if (distance(pointOf(candidate, t), point) < distance(pointOf(best, t), point)) {
      best = candidate
    }
  }
  return best
}

// How far a keyboard step moves a floater that isn't snapping, in px.
const FREE_STEP = 48

const ARROWS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
}

// The closest spot that lies in the arrow's direction, favouring spots
// straight ahead over ones off to the side.
function stepFrom(
  current: FloaterPlacement,
  direction: Point,
  sides: Array<FloaterSide> | false,
  stops: Array<FloaterStop> | false,
  t: Track,
): FloaterPlacement | undefined {
  const from = pointOf(current, t)
  const ahead = { x: from.x + direction.x * FREE_STEP, y: from.y + direction.y * FREE_STEP }
  let candidates: Array<FloaterPlacement>
  if (!sides || sides.length === 0) {
    candidates = [freeAt(ahead, t)]
  } else if (stops) {
    candidates = stopsOf(sides, stops)
  } else {
    candidates = SIDES.filter((side) => sides.includes(side)).map((side) =>
      isEdge(current) && side === current.side
        ? slideTo(side, ahead, t)
        : slideTo(side, from, t),
    )
  }
  let best: FloaterPlacement | undefined
  let bestScore = Infinity
  for (const candidate of candidates) {
    const to = pointOf(candidate, t)
    const dx = to.x - from.x
    const dy = to.y - from.y
    const forward = dx * direction.x + dy * direction.y
    if (forward < 1) continue
    const sideways = Math.abs(dx * direction.y - dy * direction.x)
    const score = forward + sideways * 2
    if (score < bestScore) {
      best = candidate
      bestScore = score
    }
  }
  return best
}

// What a screen reader hears after a move, such as “bottom right”.
function describe(placement: FloaterPlacement): string {
  if (!isEdge(placement)) {
    return `${Math.round(placement.x * 100)}% across, ${Math.round(placement.y * 100)}% down`
  }
  const { side, offset } = placement
  const ends = horizontal(side) ? ['left', 'center', 'right'] : ['top', 'middle', 'bottom']
  const index = [0, 0.5, 1].indexOf(offset)
  if (index === -1) return `${side} edge, ${Math.round(offset * 100)}%`
  if (index === 1) return horizontal(side) ? `${side} center` : `${side} side`
  return horizontal(side) ? `${side} ${ends[index]}` : `${ends[index]} ${side}`
}

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

interface FloaterContextValue {
  orientation: 'horizontal' | 'vertical'
  disabled: boolean
  registerHandle: () => () => void
  startDrag: (event: React.PointerEvent) => void
  keyDown: (event: React.KeyboardEvent, arrowsAlone: boolean) => void
}

const FloaterContext = React.createContext<FloaterContextValue | null>(null)

function useFloaterContext(part: string) {
  const context = React.use(FloaterContext)
  if (!context) throw new Error(`${part} must be used inside a Floater.`)
  return context
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface FloaterProps
  extends WithSx<React.ComponentProps<'div'>> {
  /** Where it rests. Pass it with `onPlacementChange` to control it. */
  placement?: FloaterPlacement | FloaterPlacementName
  /** Where it starts, when uncontrolled. @default 'bottom-right' */
  defaultPlacement?: FloaterPlacement | FloaterPlacementName
  /** Runs when a drag or a key moves it to a new spot. */
  onPlacementChange?: (
    placement: FloaterPlacement,
    details: FloaterPlacementChangeDetails,
  ) => void
  /**
   * The edges it may rest against. Dropped anywhere, it goes to the closest
   * allowed spot on one of them. `false` pins it to nothing: it rests
   * wherever it is dropped. @default all four
   */
  sides?: Array<FloaterSide> | false
  /**
   * The spots along a side it may rest at. `false` lets it rest wherever it
   * was dropped along the side. Ignored when `sides` is `false`.
   * @default ['start', 'center', 'end']
   */
  snap?: Array<FloaterStop> | false
  /**
   * Floats inside its nearest positioned ancestor instead of over the whole
   * page. Give that ancestor `position: relative` and a size.
   */
  contained?: boolean
  /**
   * The element it moves within, when that is not the page (or, with
   * `contained`, not its positioned ancestor): a canvas inside a layout, a
   * stage inside a scrolling pane. It rests against this element's edges and
   * can't be dragged out of it, and follows it as it scrolls or resizes.
   */
  boundary?: React.RefObject<HTMLElement | null>
  /**
   * The gap between it and the edges. Over the page, the device’s safe areas
   * are added. @default sizes._8 (16px)
   */
  inset?: string
  /**
   * `surface` draws a raised pill around the contents, for a bar of
   * controls; `plain` draws nothing, for a single floating button.
   * @default 'surface'
   */
  variant?: 'surface' | 'plain'
  /** Fixes it in place: no dragging and no arrow keys. */
  disabled?: boolean
}

/**
 * A layer that floats over a page or a container and rests against its
 * edges: a floating action button, a bar of call or recording controls, a
 * mini player. People drag it to another spot with the mouse or a finger,
 * and it settles on the closest one allowed by `sides` and `snap`, carried by
 * how fast it was thrown; with `sides={false}` it rests wherever it lands.
 * `boundary` keeps it inside an element of your choice. Without a `FloaterHandle` the whole floater drags;
 * with one, only the handle does. Over the page it sits in the top layer, so
 * it needs no z-index.
 */
export function Floater({
  placement: placementProp,
  defaultPlacement = 'bottom-right',
  onPlacementChange,
  sides = SIDES,
  snap = STOPS,
  contained = false,
  boundary,
  inset = sizes._8,
  variant = 'surface',
  disabled = false,
  ref,
  onPointerDown,
  onKeyDown,
  sx,
  children,
  ...props
}: FloaterProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [ownPlacement, setOwnPlacement] = React.useState(() =>
    toPlacement(defaultPlacement),
  )
  const placement =
    placementProp !== undefined ? toPlacement(placementProp) : ownPlacement
  const [handles, setHandles] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const [ready, setReady] = React.useState(false)

  // Read by the drag and resize handlers, which outlive a render.
  const latest = React.useRef({ placement, sides, snap, disabled })
  latest.current = { placement, sides, snap, disabled }
  const position = React.useRef<Point | null>(null)
  const animateNext = React.useRef(false)
  const draggingRef = React.useRef(false)
  const stopDrag = React.useRef<(() => void) | null>(null)

  const commit = React.useCallback(
    (next: FloaterPlacement, details: FloaterPlacementChangeDetails) => {
      const { placement: current } = latest.current
      animateNext.current = true
      if (samePlacement(next, current)) return
      if (placementProp === undefined) setOwnPlacement(next)
      onPlacementChange?.(next, details)
    },
    [placementProp, onPlacementChange],
  )

  // The room it can move in, in px from the top-left of its containing
  // block: the viewport over the page, the positioned ancestor's padding box
  // when contained. The boundary defaults to the visible part of that block.
  // The insets are read back from `scroll-margin`, which resolves `env()`
  // safe areas and rem to px and moves nothing.
  const measure = React.useCallback((): Track | null => {
    const el = rootRef.current
    if (!el) return null
    const parent = contained ? (el.offsetParent as HTMLElement | null) : null
    if (contained && !parent) return null
    let originX = 0
    let originY = 0
    if (parent) {
      const rect = parent.getBoundingClientRect()
      originX = rect.left + parent.clientLeft - parent.scrollLeft
      originY = rect.top + parent.clientTop - parent.scrollTop
    }
    const box = boundary?.current
    let x = 0
    let y = 0
    let width = document.documentElement.clientWidth
    let height = window.innerHeight
    if (box) {
      const rect = box.getBoundingClientRect()
      x = rect.left + box.clientLeft - originX
      y = rect.top + box.clientTop - originY
      width = box.clientWidth
      height = box.clientHeight
    } else if (parent) {
      x = parent.scrollLeft
      y = parent.scrollTop
      width = parent.clientWidth
      height = parent.clientHeight
    }
    const style = getComputedStyle(el)
    const insetTop = parseFloat(style.scrollMarginTop) || 0
    const insetRight = parseFloat(style.scrollMarginRight) || 0
    const insetBottom = parseFloat(style.scrollMarginBottom) || 0
    const insetLeft = parseFloat(style.scrollMarginLeft) || 0
    const right = Math.max(x, x + width - el.offsetWidth)
    const bottom = Math.max(y, y + height - el.offsetHeight)
    return {
      left: x,
      top: y,
      right,
      bottom,
      minX: Math.min(x + insetLeft, right),
      maxX: Math.max(Math.min(x + insetLeft, right), right - insetRight),
      minY: Math.min(y + insetTop, bottom),
      maxY: Math.max(Math.min(y + insetTop, bottom), bottom - insetBottom),
    }
  }, [contained, boundary])

  const moveTo = React.useCallback((point: Point, animate: boolean) => {
    const el = rootRef.current
    if (!el) return
    const previous = position.current
    if (previous && previous.x === point.x && previous.y === point.y) return
    position.current = point
    if (animate && previous) {
      el.setAttribute('data-settling', '')
    } else {
      el.removeAttribute('data-settling')
    }
    el.style.transform = `translate(${point.x}px, ${point.y}px)`
  }, [])

  // Puts it on its placement. Runs after every render, so a controlled value
  // that did not change after a drop pulls it back where it was.
  const settle = React.useCallback(
    (animate: boolean) => {
      if (draggingRef.current) return
      const track = measure()
      if (!track) return
      moveTo(pointOf(latest.current.placement, track), animate)
    },
    [measure, moveTo],
  )

  React.useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    settle(animateNext.current)
    animateNext.current = false
    // Over the page it lives in the top layer, above everything that was
    // there before it, with no z-index to manage.
    if (!contained && !el.matches(':popover-open') && 'showPopover' in el) {
      el.showPopover()
    }
  })

  // Shown a frame after it is placed, so it fades in where it rests instead
  // of in the container's top-left corner.
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  // Keeps its spot as the container, the boundary, the window or its own
  // size changes, and as a boundary scrolls past.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const onResize = () => settle(false)
    const observer = new ResizeObserver(onResize)
    observer.observe(el)
    const container = contained ? (el.offsetParent as HTMLElement | null) : null
    if (container) observer.observe(container)
    const box = boundary?.current
    if (box) observer.observe(box)
    window.addEventListener('resize', onResize)
    const followScroll = Boolean(box || container)
    if (followScroll) {
      document.addEventListener('scroll', onResize, { capture: true, passive: true })
    }
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      if (followScroll) document.removeEventListener('scroll', onResize, { capture: true })
    }
  }, [contained, boundary, settle])

  React.useEffect(() => () => stopDrag.current?.(), [])

  const startDrag = React.useCallback(
    (event: React.PointerEvent) => {
      const el = rootRef.current
      const from = position.current
      if (!el || !from || latest.current.disabled || draggingRef.current) return
      if (event.button !== 0 || !event.isPrimary) return
      const downX = event.clientX
      const downY = event.clientY
      const vx = createVelocityTracker()
      const vy = createVelocityTracker()
      let track: Track | null = null

      stopDrag.current = bindDrag(el, event.nativeEvent, {
        threshold: dragThreshold,
        cancelOnEscape: true,
        onStart: () => {
          track = measure()
          if (!track) return false
          draggingRef.current = true
          el.removeAttribute('data-settling')
          setDragging(true)
        },
        onMove: ({ x, y, event: move }) => {
          vx.add(move.timeStamp, x)
          vy.add(move.timeStamp, y)
          if (!track) return
          // It may cross the insets while held, but not leave the container.
          moveTo(
            {
              x: clamp(from.x + x - downX, track.left, track.right),
              y: clamp(from.y + y - downY, track.top, track.bottom),
            },
            false,
          )
        },
        onEnd: (end, canceled) => {
          draggingRef.current = false
          stopDrag.current = null
          setDragging(false)
          const at = position.current
          if (canceled || !track || !at) {
            animateNext.current = true
            return
          }
          // Thrown, it lands where its speed would carry it, as a flicked
          // picture-in-picture window does.
          const projected = {
            x: at.x + projectDistance(vx.velocity(end.timeStamp), DECELERATION),
            y: at.y + projectDistance(vy.velocity(end.timeStamp), DECELERATION),
          }
          const { sides, snap } = latest.current
          commit(nearest(projected, sides, snap, track), { reason: 'drag' })
        },
      })
    },
    [commit, measure, moveTo],
  )

  const keyDown = React.useCallback(
    (event: React.KeyboardEvent, arrowsAlone: boolean) => {
      const direction = ARROWS[event.key]
      if (!direction || latest.current.disabled || draggingRef.current) return
      const modified = event.altKey && !event.metaKey && !event.ctrlKey
      const plain = !event.altKey && !event.metaKey && !event.ctrlKey && !event.shiftKey
      if (!modified && !(arrowsAlone && plain)) return
      const track = measure()
      if (!track) return
      event.preventDefault()
      const { placement: current, sides, snap } = latest.current
      const next = stepFrom(current, direction, sides, snap, track)
      if (!next) return
      commit(next, { reason: 'keyboard' })
      announce(`Moved to ${describe(next)}`)
    },
    [commit, measure],
  )

  const registerHandle = React.useCallback(() => {
    setHandles((count) => count + 1)
    return () => setHandles((count) => count - 1)
  }, [])

  // A bar stands up on a left or right edge; unpinned, it keeps its row.
  const orientation =
    isEdge(placement) && !horizontal(placement.side) ? 'vertical' : 'horizontal'
  const whole = handles === 0

  const context = React.useMemo(
    () => ({ orientation, disabled, registerHandle, startDrag, keyDown }),
    [orientation, disabled, registerHandle, startDrag, keyDown],
  ) satisfies FloaterContextValue

  const setRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el
      if (typeof ref === 'function') return ref(el)
      if (ref) ref.current = el
    },
    [ref],
  )

  return (
    <FloaterContext value={context}>
      <div
        popover={contained ? undefined : 'manual'}
        data-side={isEdge(placement) ? placement.side : undefined}
        data-orientation={orientation}
        data-dragging={dragging || undefined}
        data-disabled={disabled || undefined}
        data-ready={ready || undefined}
        {...props}
        ref={setRef}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          // With a handle, only the handle starts a drag. Fields keep their
          // own press, to place a caret or select text.
          if (event.defaultPrevented || !whole || isEditable(event.target)) return
          startDrag(event)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!event.defaultPrevented) keyDown(event, false)
        }}
        {...stylex.props(
          styles.root,
          contained ? styles.contained : styles.page,
          contained ? insets.contained(inset) : insets.page(inset),
          variant === 'surface' && styles.surface,
          whole && !disabled && styles.whole,
          sx,
        )}
      >
        {children}
      </div>
    </FloaterContext>
  )
}

// How fast a thrown floater slows, per ms: a short glide, so a gentle
// release lands close to where it was let go and a flick crosses the screen.
const DECELERATION = 0.995

function isEditable(target: EventTarget) {
  return (
    target instanceof Element &&
    target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') !== null
  )
}

/* -------------------------------------------------------------------------- */
/* Handle                                                                     */
/* -------------------------------------------------------------------------- */

export type FloaterHandleProps = WithSx<React.ComponentProps<'div'>>

/**
 * The grip that drags the floater. With one inside, the rest of the floater
 * no longer drags, so its buttons and fields work as usual. Focused, the
 * arrow keys move the floater to the next spot. Shows a grip glyph that turns
 * with the floater; pass children to draw your own. Labelled “Move” unless
 * you relabel it.
 */
export function FloaterHandle({
  'aria-label': ariaLabel = 'Move',
  onPointerDown,
  onKeyDown,
  sx,
  children,
  ...props
}: FloaterHandleProps) {
  const { orientation, disabled, registerHandle, startDrag, keyDown } =
    useFloaterContext('FloaterHandle')

  React.useLayoutEffect(registerHandle, [registerHandle])

  const Grip = orientation === 'horizontal' ? IconGripVertical : IconGripHorizontal

  return (
    <div
      role="button"
      aria-roledescription="drag handle"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      tabIndex={disabled ? -1 : 0}
      data-orientation={orientation}
      data-disabled={disabled || undefined}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (!event.defaultPrevented) startDrag(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // The root hears the key too; handled here, it stops there.
        if (!event.defaultPrevented) keyDown(event, true)
      }}
      {...stylex.props(styles.handle, sx)}
    >
      {children ?? <Grip size={16} aria-hidden />}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    // Physical on purpose: the script places it with a translate measured
    // from the top-left corner, in either text direction.
    top: 0,
    left: 0,
    right: 'auto',
    bottom: 'auto',
    width: 'max-content',
    height: 'max-content',
    margin: 0,
    padding: 0,
    borderStyle: 'none',
    overflow: 'visible',
    backgroundColor: 'transparent',
    color: 'inherit',
    outlineStyle: 'none',
    opacity: { default: 0, '[data-ready]': 1 },
    scale: { default: 0.97, '[data-ready]': 1, [media.reducedMotion]: 1 },
    // A drop glides onto its spot on the sheet curve; while held it follows
    // the pointer with no delay.
    transitionProperty: {
      default: 'opacity, scale',
      '[data-settling]': {
        default: 'opacity, scale, transform',
        [media.reducedMotion]: 'opacity, scale',
      },
    },
    transitionDuration: `${motion.control}, ${motion.control}, ${motion.drawer}`,
    transitionTimingFunction: `${motion.easeOutQuad}, ${motion.easeOutQuad}, ${motion.easeDrawer}`,
  },
  page: {
    position: 'fixed',
  },
  contained: {
    position: 'absolute',
  },
  // A finger on it drags it rather than scrolling the page.
  whole: {
    touchAction: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    WebkitTouchCallout: 'none',
  },
  // A raised pill around a row of pill buttons, with the same 4px all round
  // so the buttons nest in its curve. On a left or right edge it stands up.
  surface: {
    display: 'flex',
    flexDirection: { default: 'row', '[data-orientation="vertical"]': 'column' },
    alignItems: 'center',
    gap: sizes._2,
    padding: sizes._2,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    borderRadius: radii.full,
    backgroundColor: colors.bgPopover,
    backgroundClip: 'padding-box',
    boxShadow: shadows.popover,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.normal,
  },
  handle: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxSizing: 'border-box',
    width: { default: sizes._10, '[data-orientation="vertical"]': controls.heightMd },
    height: { default: controls.heightMd, '[data-orientation="vertical"]': sizes._10 },
    borderRadius: radii.full,
    color: {
      default: colors.textQuaternary,
      ':hover': { default: null, [media.hover]: colors.textTertiary },
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgHover },
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
    },
    cursor: 'default',
    touchAction: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    WebkitTouchCallout: 'none',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: { default: borders.ring, ':focus-visible': `calc(${borders.ring} * -1)` },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    transitionProperty: 'background-color, color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
})

// The gap to each edge, as `scroll-margin`, which the script reads back in
// px. Over the page it clears the notch and home indicator too.
const insets = stylex.create({
  page: (inset: string) => ({
    scrollMarginTop: `calc(${inset} + env(safe-area-inset-top, 0px))`,
    scrollMarginRight: `calc(${inset} + env(safe-area-inset-right, 0px))`,
    scrollMarginBottom: `calc(${inset} + env(safe-area-inset-bottom, 0px))`,
    scrollMarginLeft: `calc(${inset} + env(safe-area-inset-left, 0px))`,
  }),
  contained: (inset: string) => ({
    scrollMarginTop: inset,
    scrollMarginRight: inset,
    scrollMarginBottom: inset,
    scrollMarginLeft: inset,
  }),
})
