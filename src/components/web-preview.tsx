import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconExternalLink, IconLoader2, IconRefresh } from '@tabler/icons-react'
import * as React from 'react'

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
import { Button, ButtonLink } from './button'
import type { ButtonLinkProps, ButtonProps } from './button'
import { Progress, ProgressTrack } from './progress'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type RenderProps<Tag extends keyof React.JSX.IntrinsicElements> = WithSx<
  PartProps<Tag>
>

/* -------------------------------------------------------------------------- */
/* State                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * - `idle`: no `src`.
 * - `loading`: the frame is fetching the page.
 * - `loaded`: the frame fired `load`.
 * - `timeout`: `timeout` ms passed without `load`. The frame keeps loading
 *   and moves to `loaded` if the page arrives after all.
 * - `blocked`: the caller said the page can't be framed, so nothing loads.
 */
export type WebPreviewStatus =
  | 'idle'
  | 'loading'
  | 'loaded'
  | 'timeout'
  | 'blocked'

/** What the preview knows about the current load. */
export interface WebPreviewState {
  status: WebPreviewStatus
  src: string | undefined
  /** Time from the start of the load to the frame's `load` event, in ms. */
  duration: number | null
  /**
   * Bytes over the network. For a same-origin page, the document and every
   * resource it fetched before `load`. For a cross-origin page, the document
   * alone, and only when it sends `Timing-Allow-Origin`; otherwise null.
   */
  transferred: number | null
  /** Requests the page made before `load`. Same-origin pages only. */
  requests: number | null
  /** `performance.now()` when the current load started. */
  startedAt: number | null
}

interface WebPreviewContextValue extends WebPreviewState {
  /** The `src` the frame should carry; unset until the client takes over. */
  frameSrc: string | undefined
  /** True once any page has painted, so a reload keeps it on screen. */
  hasPainted: boolean
  timeout: number
  reload: () => void
  frameRef: React.RefObject<HTMLIFrameElement | null>
  handleLoad: () => void
}

const WebPreviewContext = React.createContext<WebPreviewContextValue | null>(
  null,
)

function useWebPreview(part: string) {
  const context = React.useContext(WebPreviewContext)
  if (!context) throw new Error(`${part} must be used inside <WebPreview>`)
  return context
}

/** Reads the preview's state from any part inside `WebPreview`. */
export function useWebPreviewState(): WebPreviewState {
  const { status, src, duration, transferred, requests, startedAt } =
    useWebPreview('useWebPreviewState')
  return { status, src, duration, transferred, requests, startedAt }
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface WebPreviewProps extends RenderProps<'div'> {
  /** The page to show. */
  src?: string
  /**
   * The page refuses to be framed (`X-Frame-Options` or CSP
   * `frame-ancestors`). The browser doesn't tell the parent page, so find
   * out on a server and pass it here: the frame then shows the fallback
   * instead of the browser's error page.
   * @default false
   */
  blocked?: boolean
  /** How long to wait for `load` before showing the fallback, in ms. @default 10000 */
  timeout?: number
  /** Called whenever the status changes, with the state at that moment. */
  onStatusChange?: (status: WebPreviewStatus, state: WebPreviewState) => void
}

/**
 * A web page shown inside the app: an optional toolbar, the framed page with
 * its loading and fallback states, and an optional stats bar. Sets
 * `data-status` to the current `WebPreviewStatus`.
 */
export function WebPreview({
  src,
  blocked = false,
  timeout = 10_000,
  onStatusChange,
  render,
  sx,
  children,
  ...props
}: WebPreviewProps) {
  const [state, setState] = React.useState<WebPreviewState>({
    status: src ? (blocked ? 'blocked' : 'loading') : 'idle',
    src,
    duration: null,
    transferred: null,
    requests: null,
    startedAt: null,
  })
  const [frameSrc, setFrameSrc] = React.useState<string | undefined>()
  const [hasPainted, setHasPainted] = React.useState(false)
  const [nonce, setNonce] = React.useState(0)

  const frameRef = React.useRef<HTMLIFrameElement>(null)
  const statusRef = React.useRef(state.status)
  statusRef.current = state.status
  const startedAtRef = React.useRef<number | null>(null)
  const lastNonce = React.useRef(nonce)

  // Starts each load. The frame gets its `src` here rather than in the
  // server HTML: a page that loads before hydration fires `load` before React
  // listens for it, and the preview would never leave `loading`.
  React.useLayoutEffect(() => {
    const reloading = nonce !== lastNonce.current
    lastNonce.current = nonce

    if (!src || blocked) {
      startedAtRef.current = null
      setFrameSrc(undefined)
      setHasPainted(false)
      setState({
        status: src ? 'blocked' : 'idle',
        src,
        duration: null,
        transferred: null,
        requests: null,
        startedAt: null,
      })
      return
    }

    const startedAt = performance.now()
    startedAtRef.current = startedAt
    if (!reloading) setHasPainted(false)
    setFrameSrc(src)
    setState({
      status: 'loading',
      src,
      duration: null,
      transferred: null,
      requests: null,
      startedAt,
    })

    // Assigning `src` again navigates even when it is unchanged, and the old
    // page stays up until the new one commits, as a browser reload does.
    const frame = frameRef.current
    if (reloading && frame) frame.src = src

    const timer = setTimeout(() => {
      if (statusRef.current !== 'loading') return
      setState((current) => ({ ...current, status: 'timeout' }))
    }, timeout)
    return () => clearTimeout(timer)
  }, [src, blocked, timeout, nonce])

  const handleLoad = React.useCallback(() => {
    const frame = frameRef.current
    const startedAt = startedAtRef.current
    // Ignore the blank document a frame loads before it has a `src`, and
    // later navigations inside the page, which the parent can't time.
    if (!frame || startedAt === null) return
    if (statusRef.current !== 'loading' && statusRef.current !== 'timeout') {
      return
    }

    const duration = performance.now() - startedAt
    statusRef.current = 'loaded'
    setHasPainted(true)
    setState((current) => ({ ...current, status: 'loaded', duration }))

    // The parent's resource entry for the frame is queued around `load`, so
    // read the sizes a task later.
    setTimeout(() => {
      const { transferred, requests } = measureTransfer(frame)
      setState((current) =>
        current.startedAt === startedAt
          ? { ...current, transferred, requests }
          : current,
      )
    }, 0)
  }, [])

  const onStatusChangeRef = React.useRef(onStatusChange)
  onStatusChangeRef.current = onStatusChange
  const reported = React.useRef<WebPreviewStatus | null>(null)
  React.useEffect(() => {
    if (reported.current === state.status) return
    reported.current = state.status
    onStatusChangeRef.current?.(state.status, state)
  }, [state])

  const reload = React.useCallback(() => setNonce((n) => n + 1), [])

  const context = React.useMemo<WebPreviewContextValue>(
    () => ({
      ...state,
      frameSrc,
      hasPainted,
      timeout,
      reload,
      frameRef,
      handleLoad,
    }),
    [state, frameSrc, hasPainted, timeout, reload, handleLoad],
  )

  return (
    <WebPreviewContext.Provider value={context}>
      {renderElement(
        'div',
        {
          ...props,
          'data-status': state.status,
          'aria-busy': state.status === 'loading' || undefined,
          children,
          ...stylex.props(styles.root, sx),
        },
        render,
      )}
    </WebPreviewContext.Provider>
  )
}

function measureTransfer(frame: HTMLIFrameElement): {
  transferred: number | null
  requests: number | null
} {
  // Same origin: the page's own timeline has the document and every
  // resource. Reading it throws for a cross-origin page.
  try {
    const timeline = frame.contentWindow?.performance
    if (timeline) {
      const entries = [
        ...timeline.getEntriesByType('navigation'),
        ...timeline.getEntriesByType('resource'),
      ] as Array<PerformanceResourceTiming>
      if (entries.length > 0) {
        return {
          transferred: entries.reduce((sum, e) => sum + e.transferSize, 0),
          requests: entries.length,
        }
      }
    }
  } catch {
    // Cross-origin; fall through to the parent's entry for the document.
  }

  // Cross-origin: the parent records the frame's document as one resource.
  // Its sizes are zero unless the page sends `Timing-Allow-Origin`.
  const entry = performance
    .getEntriesByName(frame.src)
    .filter(
      (e): e is PerformanceResourceTiming =>
        e instanceof PerformanceResourceTiming && e.initiatorType === 'iframe',
    )
    .at(-1)
  return {
    transferred: entry && entry.transferSize > 0 ? entry.transferSize : null,
    requests: null,
  }
}

/* -------------------------------------------------------------------------- */
/* Toolbar                                                                    */
/* -------------------------------------------------------------------------- */

/** Row above the page for the address and actions. */
export function WebPreviewToolbar({ render, sx, ...props }: RenderProps<'div'>) {
  return renderElement('div', { ...props, ...stylex.props(styles.toolbar, sx) }, render)
}

/**
 * The page's address: host in full, path dimmed, truncated at the end. Pass
 * `children` to show something else.
 */
export function WebPreviewAddress({
  render,
  sx,
  children,
  ...props
}: RenderProps<'div'>) {
  const { src } = useWebPreview('WebPreviewAddress')
  const parts = splitUrl(src)

  return renderElement(
    'div',
    {
      title: src,
      ...props,
      children: children ?? (
        <span {...stylex.props(styles.addressText)}>
          <span {...stylex.props(styles.addressHost)}>{parts.host}</span>
          <span {...stylex.props(styles.addressPath)}>{parts.rest}</span>
        </span>
      ),
      ...stylex.props(styles.address, sx),
    },
    render,
  )
}

function splitUrl(src: string | undefined) {
  if (!src) return { host: '', rest: '' }
  // A relative `src` is shown as written: resolving it needs the page's
  // location, which the server doesn't have, and the two would not hydrate.
  if (!/^[a-z][a-z\d+.-]*:/i.test(src)) return { host: src, rest: '' }
  try {
    const url = new URL(src)
    const rest = `${url.pathname === '/' ? '' : url.pathname}${url.search}${url.hash}`
    return { host: url.host, rest }
  } catch {
    return { host: src, rest: '' }
  }
}

/** Reloads the page. A ghost icon button; the old page stays up meanwhile. */
export function WebPreviewReload({
  children,
  onClick,
  ...props
}: Omit<ButtonProps, 'iconOnly'>) {
  const { status, reload } = useWebPreview('WebPreviewReload')
  return (
    <Button
      variant="ghost"
      size="sm"
      iconOnly
      aria-label="Reload"
      disabled={status === 'idle' || status === 'blocked'}
      onClick={(event, details) => {
        onClick?.(event, details)
        if (!event.defaultPrevented) reload()
      }}
      {...props}
    >
      {children ?? <IconRefresh size={16} aria-hidden />}
    </Button>
  )
}

/** Opens the page in a new tab. A ghost icon link. */
export function WebPreviewOpen({
  children,
  ...props
}: Omit<ButtonLinkProps, 'iconOnly'>) {
  const { src } = useWebPreview('WebPreviewOpen')
  return (
    <ButtonLink
      variant="ghost"
      size="sm"
      iconOnly
      aria-label="Open in new tab"
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    >
      {children ?? <IconExternalLink size={16} aria-hidden />}
    </ButtonLink>
  )
}

/* -------------------------------------------------------------------------- */
/* Frame                                                                      */
/* -------------------------------------------------------------------------- */

export interface WebPreviewFrameProps
  extends Omit<React.ComponentProps<'iframe'>, 'className' | 'style' | 'src' | 'children'> {
  /** Names the frame for screen readers, e.g. the bookmark's title. */
  title: string
  /** `WebPreviewLoading` and `WebPreviewFallback`, laid over the page. */
  children?: React.ReactNode
  /** StyleX styles for the viewport around the frame, merged last. */
  sx?: StyleXStyles
}

/**
 * The framed page in a viewport that fills the rest of the preview, at
 * least 240px tall. A line sweeps along its top edge while a page loads.
 * Props other than `children` and `sx` go to the `<iframe>`.
 */
export function WebPreviewFrame({
  title,
  children,
  sx,
  onLoad,
  sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox',
  referrerPolicy = 'no-referrer',
  ...props
}: WebPreviewFrameProps) {
  const { status, frameSrc, frameRef, handleLoad } =
    useWebPreview('WebPreviewFrame')
  const loading = status === 'loading' || status === 'timeout'

  return (
    <div {...stylex.props(styles.viewport, sx)}>
      <iframe
        ref={frameRef}
        title={title}
        src={frameSrc}
        sandbox={sandbox}
        referrerPolicy={referrerPolicy}
        onLoad={(event) => {
          handleLoad()
          onLoad?.(event)
        }}
        {...props}
        {...stylex.props(styles.frame, status === 'blocked' && styles.frameHidden)}
      />
      <Progress
        value={null}
        aria-label="Loading page"
        aria-hidden={!loading}
        sx={loading ? styles.line : styles.lineHidden}
      >
        <ProgressTrack sx={styles.lineTrack} />
      </Progress>
      {children}
    </div>
  )
}

/**
 * Covers the frame during the first load. On a reload the old page stays up
 * and only the line at the top shows. Children replace the default label.
 */
export function WebPreviewLoading({
  render,
  sx,
  children,
  ...props
}: RenderProps<'div'>) {
  const { status, hasPainted } = useWebPreview('WebPreviewLoading')
  const visible = status === 'loading' && !hasPainted

  return renderElement(
    'div',
    {
      'aria-hidden': !visible,
      inert: !visible,
      ...props,
      children: (
        <>
          <IconLoader2 size={16} aria-hidden {...stylex.props(styles.spinner)} />
          {children ?? 'Loading preview'}
        </>
      ),
      ...stylex.props(styles.overlay, styles.loading, !visible && styles.hidden, sx),
    },
    render,
  )
}

export interface WebPreviewFallbackProps
  extends Omit<RenderProps<'div'>, 'children'> {
  /**
   * Content, or a function of the state that returns it. Defaults to a short
   * message for the status and a link that opens the page in a new tab.
   */
  children?: React.ReactNode | ((state: WebPreviewState) => React.ReactNode)
}

/**
 * Covers the frame when the page is `blocked` or has hit the `timeout`. A
 * page that arrives after the timeout clears it.
 */
export function WebPreviewFallback({
  render,
  sx,
  children,
  ...props
}: WebPreviewFallbackProps) {
  const context = useWebPreview('WebPreviewFallback')
  const { status, src } = context
  const visible = status === 'blocked' || status === 'timeout'

  const content =
    typeof children === 'function' ? (
      children(context)
    ) : children !== undefined ? (
      children
    ) : (
      <>
        <div {...stylex.props(styles.fallbackText)}>
          <div {...stylex.props(styles.fallbackTitle)}>
            {status === 'timeout'
              ? 'This page is taking a while'
              : 'This page can’t be previewed'}
          </div>
          <div {...stylex.props(styles.fallbackDescription)}>
            {status === 'timeout'
              ? 'It may still appear here. You can also open it in a new tab.'
              : 'The site doesn’t allow other apps to show it.'}
          </div>
        </div>
        {src && (
          <ButtonLink
            size="sm"
            href={src}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in new tab
          </ButtonLink>
        )}
      </>
    )

  return renderElement(
    'div',
    {
      role: visible ? 'status' : undefined,
      'aria-hidden': !visible,
      inert: !visible,
      ...props,
      children: visible ? content : null,
      ...stylex.props(styles.overlay, styles.fallback, !visible && styles.hidden, sx),
    },
    render,
  )
}

/* -------------------------------------------------------------------------- */
/* Stats                                                                      */
/* -------------------------------------------------------------------------- */

export interface WebPreviewStatsProps
  extends Omit<RenderProps<'div'>, 'children'> {
  /**
   * Content, or a function of the state that returns it, e.g. to add a size
   * your server measured. Defaults to the status, the load time, and the
   * transfer size where the browser reports one.
   */
  children?: React.ReactNode | ((state: WebPreviewState) => React.ReactNode)
}

/**
 * Bar under the page: a running timer while loading, then how long the load
 * took and what it transferred.
 */
export function WebPreviewStats({
  render,
  sx,
  children,
  ...props
}: WebPreviewStatsProps) {
  const context = useWebPreview('WebPreviewStats')
  const elapsed = useElapsed(context)

  const content =
    typeof children === 'function'
      ? children(context)
      : children ?? defaultStats(context, elapsed)

  return renderElement(
    'div',
    { ...props, children: content, ...stylex.props(styles.stats, sx) },
    render,
  )
}

// Ticks while a load runs, so the bar shows a live count; ten updates a
// second is as fine as the text can show.
function useElapsed({ status, startedAt }: WebPreviewState) {
  const running = status === 'loading' || status === 'timeout'
  const [now, setNow] = React.useState(() => startedAt ?? 0)

  React.useEffect(() => {
    if (!running) return
    setNow(performance.now())
    const timer = setInterval(() => setNow(performance.now()), 100)
    return () => clearInterval(timer)
  }, [running, startedAt])

  return running && startedAt !== null ? Math.max(0, now - startedAt) : null
}

function defaultStats(
  { status, duration, transferred, requests }: WebPreviewState,
  elapsed: number | null,
) {
  switch (status) {
    case 'idle':
      return 'No page'
    case 'blocked':
      return 'Preview unavailable'
    case 'loading':
      return `Loading… ${formatDuration(elapsed ?? 0)}`
    case 'timeout':
      return `Still loading after ${formatDuration(elapsed ?? 0)}`
    case 'loaded': {
      const parts = [`Loaded in ${formatDuration(duration ?? 0)}`]
      if (transferred !== null) parts.push(formatBytes(transferred))
      if (requests !== null) {
        parts.push(`${requests} ${requests === 1 ? 'request' : 'requests'}`)
      }
      return parts.join(' · ')
    }
  }
}

/** `412 ms` under a second, `1.24 s` above. */
export function formatDuration(ms: number) {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`
}

/** Decimal units, as browsers' network panels use: `840 B`, `38.2 kB`, `1.4 MB`. */
export function formatBytes(bytes: number) {
  if (bytes < 1000) return `${bytes} B`
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} kB`
  return `${(bytes / 1_000_000).toFixed(1)} MB`
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
})


const styles = stylex.create({
  // A card, like Panel's: hairline ring and lift, lighter than the page in
  // dark mode. Give it a height and the frame takes what the bars leave.
  root: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    overflow: 'hidden',
    borderRadius: radii._6,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: sizes._2,
    height: controls.heightLg,
    paddingInline: sizes._4,
    borderBottomWidth: borders.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderTranslucentStrong,
  },
  // Sized like a small Input, so it lines up with the icon buttons beside it.
  address: {
    display: 'flex',
    alignItems: 'center',
    flexGrow: 1,
    minWidth: 0,
    height: controls.heightSm,
    paddingInline: sizes._4,
    borderRadius: radii._3,
    backgroundColor: colors.bgTint,
    fontSize: fontSizes.mini,
  },
  addressText: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  addressHost: {
    color: colors.textPrimary,
  },
  addressPath: {
    color: colors.textTertiary,
  },
  viewport: {
    position: 'relative',
    flexGrow: 1,
    flexShrink: 1,
    minHeight: sizes._120,
    backgroundColor: colors.bgCard,
  },
  frame: {
    position: 'absolute',
    inset: 0,
    display: 'block',
    width: '100%',
    height: '100%',
    borderWidth: 0,
  },
  frameHidden: {
    visibility: 'hidden',
  },
  // Progress, thinned to a 2px line along the top edge with no track tint.
  line: {
    position: 'absolute',
    insetInline: 0,
    top: 0,
    display: 'block',
    pointerEvents: 'none',
    transitionProperty: 'opacity',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  lineHidden: {
    position: 'absolute',
    insetInline: 0,
    top: 0,
    display: 'block',
    pointerEvents: 'none',
    opacity: 0,
    transitionProperty: 'opacity',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  lineTrack: {
    height: sizes._1,
    borderRadius: 0,
    backgroundColor: 'transparent',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: sizes._12,
    backgroundColor: colors.bgCard,
    textAlign: 'center',
    opacity: 1,
    visibility: 'visible',
    transitionProperty: 'opacity, visibility',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  // Fades out, then leaves the hit-test and accessibility trees.
  hidden: {
    opacity: 0,
    visibility: 'hidden',
    pointerEvents: 'none',
  },
  loading: {
    gap: sizes._4,
    color: colors.textTertiary,
  },
  spinner: {
    animationName: spin,
    animationDuration: { default: '0.7s', [media.reducedMotion]: '2.1s' },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
  fallback: {
    gap: sizes._6,
  },
  fallbackText: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._1,
    maxWidth: sizes._140,
  },
  fallbackTitle: {
    fontWeight: fontWeights.medium,
    textWrap: 'balance',
  },
  fallbackDescription: {
    fontSize: fontSizes.mini,
    color: colors.textTertiary,
    textWrap: 'pretty',
  },
  stats: {
    flexShrink: 0,
    height: sizes._14,
    lineHeight: sizes._14,
    paddingInline: sizes._6,
    borderTopWidth: borders.hairline,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderTranslucentStrong,
    fontSize: fontSizes.mini,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textTertiary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})
