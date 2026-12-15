import * as React from 'react'
import {
  Command as UiCommand,
  CommandEmpty as UiCommandEmpty,
  CommandGroup as UiCommandGroup,
  CommandGroupLabel as UiCommandGroupLabel,
  CommandInput as UiCommandInput,
  CommandItem as UiCommandItem,
  CommandList as UiCommandList,
  CommandPage as UiCommandPage,
  CommandSeparator as UiCommandSeparator,
  CommandStatus as UiCommandStatus,
} from '@ui-sdk/react/command'
import type { CommandDataItem } from '@ui-sdk/react/command'
import { createDialogController } from '@ui-sdk/react/dialog'
import { useVirtualizer } from '@tanstack/react-virtual'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconLoader2, IconSearch } from '@tabler/icons-react'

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
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'
import { Dialog, DialogContent, DialogTrigger } from './dialog'

import { defaultFilter } from './command-filter'

export { defaultFilter } from './command-filter'
export type { CommandFilter } from './command-filter'
export { createCommandController } from '@ui-sdk/react/command'
export type { CommandDataItem } from '@ui-sdk/react/command'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type NodeChildren<Props> = Omit<Props, 'children'> & {
  children?: React.ReactNode
}

type DialogController = ReturnType<typeof createDialogController>

/** The palette's dialog, so a chosen item can close it. */
const DialogControllerContext = React.createContext<DialogController | null>(null)

/**
 * Where the highlighted item sits among the results, published by the root
 * so a virtual list can scroll a row that is not mounted into view.
 */
type IndexListener = (index: number) => void
const HighlightIndexContext = React.createContext<Set<IndexListener> | null>(null)

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type CommandProps = WithSx<React.ComponentProps<typeof UiCommand>>

// Matches whole words and their starts, not scattered letters, so a long
// keyword such as a page description does not match every short query.
const filterByWords: NonNullable<CommandProps['filter']> = (item, query) =>
  defaultFilter(item.label, query, item.keywords ?? [])

/**
 * A searchable list of commands. Put a `CommandInput`, a `CommandEmpty` and
 * a `CommandList` inside; for a ⌘ K palette, use `CommandDialog` and
 * `CommandDialogContent` instead, which take the same props. Choosing an
 * item runs its `onSelect`, then the root's `onAction` with its `value`.
 */
export function Command({
  loop = true,
  autoHighlight = true,
  filter = filterByWords,
  onValueChange,
  sx,
  ...props
}: CommandProps) {
  const [listeners] = React.useState(() => new Set<IndexListener>())

  return (
    <HighlightIndexContext value={listeners}>
      <UiCommand
        loop={loop}
        autoHighlight={autoHighlight}
        filter={filter}
        onValueChange={(value, details) => {
          onValueChange?.(value, details)
          for (const listener of listeners) listener(details.index)
        }}
        {...props}
        {...stylex.props(styles.root, sx)}
      />
    </HighlightIndexContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Input                                                                      */
/* -------------------------------------------------------------------------- */

export interface CommandInputProps
  extends WithSx<React.ComponentProps<typeof UiCommandInput>> {
  /**
   * Icon before the field. Pass `null` to drop it.
   * @default a search icon
   */
  icon?: React.ReactNode
  /** Shown after the field, such as an `Esc` keycap or a clear button. */
  children?: React.ReactNode
}

/**
 * The search field. Focus stays here the whole time; the arrow keys move
 * the highlight through the list. Labelled by its placeholder unless you
 * pass an `aria-label`. Use `Command`'s `query` to control the text.
 */
export function CommandInput({
  icon = <IconSearch size={16} aria-hidden />,
  placeholder = 'Search…',
  'aria-label': ariaLabel,
  sx,
  children,
  ...props
}: CommandInputProps) {
  return (
    <div {...stylex.props(styles.inputRow)}>
      {icon != null && <span {...stylex.props(styles.inputIcon)}>{icon}</span>}
      <UiCommandInput
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        enterKeyHint="go"
        {...props}
        {...stylex.props(styles.input, sx)}
      />
      {children}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* List                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The scrolling list of items and groups. Labelled “Suggestions” for screen
 * readers unless you pass an `aria-label`. Put `CommandPage`s inside for
 * nested pages.
 */
export function CommandList({
  'aria-label': ariaLabel = 'Suggestions',
  sx,
  ...props
}: WithSx<NodeChildren<React.ComponentProps<typeof UiCommandList>>>) {
  return (
    <UiCommandList
      aria-label={ariaLabel}
      {...props}
      {...stylex.props(styles.list, sx)}
    />
  )
}

interface VirtualRowContextValue {
  item: CommandDataItem
  index: number
}

const VirtualRowContext = React.createContext<VirtualRowContextValue | null>(null)

export interface CommandVirtualListProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiCommandList>, 'children'>
  > {
  /** Renders one row, usually a `CommandItem`. */
  children: (item: CommandDataItem, index: number) => React.ReactNode
  /**
   * Row height used before a row is measured. Rows are measured once they
   * render, so it only needs to be close. @default 32
   */
  estimateSize?: number
  /** Rows rendered past each edge of the view. @default 8 */
  overscan?: number
}

/**
 * A `CommandList` for data: thousands of items, of which only the rows in
 * view are rendered. Pass the items to `Command` as `items`; filtering,
 * ranking and the keyboard run on them, so a row is found and reached
 * whether or not it is mounted. The list is flat: no groups or separators.
 */
export function CommandVirtualList({
  children,
  estimateSize = 32,
  overscan = 8,
  'aria-label': ariaLabel = 'Suggestions',
  sx,
  ...props
}: CommandVirtualListProps) {
  const [list, setList] = React.useState<HTMLDivElement | null>(null)

  return (
    <UiCommandList
      aria-label={ariaLabel}
      {...props}
      ref={setList}
      {...stylex.props(styles.list, styles.virtualList, sx)}
    >
      {(state) => (
        <VirtualRows
          items={state.items.filter(isDataItem)}
          scroller={list}
          estimateSize={estimateSize}
          overscan={overscan}
          render={children}
        />
      )}
    </UiCommandList>
  )
}

function isDataItem(entry: unknown): entry is CommandDataItem {
  return (
    typeof entry === 'object' &&
    entry !== null &&
    !('type' in entry) &&
    'value' in entry
  )
}

function VirtualRows({
  items,
  scroller,
  estimateSize,
  overscan,
  render,
}: {
  items: ReadonlyArray<CommandDataItem>
  scroller: HTMLDivElement | null
  estimateSize: number
  overscan: number
  render: (item: CommandDataItem, index: number) => React.ReactNode
}) {
  const listeners = React.use(HighlightIndexContext)
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scroller,
    estimateSize: () => estimateSize,
    overscan,
    paddingStart: LIST_PADDING_PX,
    paddingEnd: LIST_PADDING_PX,
    scrollPaddingStart: LIST_PADDING_PX,
    scrollPaddingEnd: LIST_PADDING_PX,
    getItemKey: (index) => items[index].value,
  })

  React.useEffect(() => {
    if (!listeners) return
    const listener = (index: number) => {
      if (index >= 0) virtualizer.scrollToIndex(index)
    }
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [listeners, virtualizer])

  return (
    <div
      {...stylex.props(styles.virtualSpacer, virtualHeight.of(virtualizer.getTotalSize()))}
    >
      {virtualizer.getVirtualItems().map((row) => (
        <div
          key={row.key}
          data-index={row.index}
          ref={virtualizer.measureElement}
          {...stylex.props(styles.virtualRow, virtualOffset.of(row.start))}
        >
          <VirtualRowContext value={{ item: items[row.index], index: row.index }}>
            {render(items[row.index], row.index)}
          </VirtualRowContext>
        </div>
      ))}
    </div>
  )
}

/**
 * The items shown while a page is on top. An item whose `page` names it
 * opens it; Backspace in the empty field goes back. Without `value`, the
 * first page.
 */
export function CommandPage(props: React.ComponentProps<typeof UiCommandPage>) {
  return <UiCommandPage {...props} />
}

/* -------------------------------------------------------------------------- */
/* Items                                                                      */
/* -------------------------------------------------------------------------- */

/** The plain text in `children`, without any `CommandShortcut`. */
function textOf(children: React.ReactNode): string {
  let text = ''
  React.Children.forEach(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      text += child
    } else if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      if (child.type !== CommandShortcut) text += textOf(child.props.children)
    }
  })
  return text.trim()
}

export interface CommandItemProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof UiCommandItem>>> {
  /** Icon before the label, tinted quieter than the label. */
  icon?: React.ReactNode
  /**
   * Inside `CommandDialogContent`, close the palette once the item is
   * chosen. Items that open a `page` keep it open. @default true
   */
  closeOnSelect?: boolean
}

/**
 * One command. `onSelect` runs when it is clicked or chosen with Enter. A
 * `<div>` by default; pass `render={<a href="…" />}` or a router `Link` for
 * an item that navigates. The search matches its text, without its
 * shortcut, unless you pass a `label`.
 */
export function CommandItem({
  value,
  label,
  icon,
  page,
  closeOnSelect = true,
  onSelect,
  sx,
  children,
  ...props
}: CommandItemProps) {
  const dialog = React.use(DialogControllerContext)
  const row = React.use(VirtualRowContext)

  return (
    <UiCommandItem
      value={value ?? row?.item.value}
      label={label ?? row?.item.label ?? (textOf(children) || undefined)}
      index={row?.index}
      page={page}
      onSelect={(event, details) => {
        // A router link prevents the click's default to navigate itself, so
        // only a `preventDefault()` from this item's own handler keeps the
        // palette open.
        const preventedBefore = event.defaultPrevented
        const result = onSelect?.(event, details)
        const keepOpen =
          !closeOnSelect ||
          page !== undefined ||
          (!preventedBefore && event.defaultPrevented)
        const close = () => {
          if (!keepOpen) dialog?.close()
        }
        if (result instanceof Promise) return result.then(close)
        close()
        return result
      }}
      {...props}
      {...stylex.props(styles.item, sx)}
    >
      {icon != null && <span {...stylex.props(styles.icon)}>{icon}</span>}
      <span {...stylex.props(styles.label)}>
        {React.Children.map(children, (child) =>
          typeof child === 'string' ? (
            <span {...stylex.props(styles.truncate)}>{child}</span>
          ) : (
            child
          ),
        )}
      </span>
    </UiCommandItem>
  )
}

/**
 * Hint aligned to the end of an item. Put `Kbd`s inside for a shortcut, or
 * plain text for anything else, such as a type or a time. Never matched by
 * the search.
 */
export function CommandShortcut({
  sx,
  ...props
}: WithSx<React.ComponentProps<'span'>>) {
  return <span aria-hidden {...props} {...stylex.props(styles.shortcut, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Structure                                                                  */
/* -------------------------------------------------------------------------- */

/** A set of items under a `CommandLabel`. Hidden while none of its items match. */
export function CommandGroup({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiCommandGroup>>) {
  return <UiCommandGroup {...props} {...stylex.props(styles.group, sx)} />
}

/** Heading for a `CommandGroup`. Names the group for screen readers. */
export function CommandLabel({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiCommandGroupLabel>>) {
  return (
    <UiCommandGroupLabel {...props} {...stylex.props(styles.groupLabel, sx)} />
  )
}

/** A hairline between groups. Hidden while searching. */
export function CommandSeparator({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiCommandSeparator>>) {
  return (
    <UiCommandSeparator {...props} {...stylex.props(styles.separator, sx)} />
  )
}

/**
 * Shown when nothing matches, and announced when it appears. Put it beside
 * the `CommandList`, not inside it.
 */
export function CommandEmpty({
  sx,
  ...props
}: WithSx<NodeChildren<React.ComponentProps<typeof UiCommandEmpty>>>) {
  return <UiCommandEmpty {...props} {...stylex.props(styles.empty, sx)} />
}

/**
 * A live region for results: pass a function of `{ count, loading }` to
 * show the count, and screen readers hear it as it changes.
 */
export function CommandStatus({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiCommandStatus>>) {
  return <UiCommandStatus {...props} {...stylex.props(sx)} />
}

/**
 * A row with a spinner while results load, such as during a server search.
 * Pass `status="loading"` to `Command`; put this beside the `CommandList`.
 */
export function CommandLoading({
  sx,
  children,
  ...props
}: WithSx<NodeChildren<React.ComponentProps<typeof UiCommandStatus>>>) {
  return (
    <UiCommandStatus {...props}>
      {(state) =>
        state.loading && (
          <div {...stylex.props(styles.loading, sx)}>
            <IconLoader2 size={16} aria-hidden {...stylex.props(styles.spinner)} />
            {children}
          </div>
        )
      }
    </UiCommandStatus>
  )
}

/** A row of keyboard hints under the list. Hidden on touch screens. */
export function CommandFooter({ sx, ...props }: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.footer, sx)} />
}

/** One hint in a `CommandFooter`: `Kbd`s and what they do. */
export function CommandHint({ sx, ...props }: WithSx<React.ComponentProps<'span'>>) {
  return <span {...props} {...stylex.props(styles.hint, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Dialog                                                                     */
/* -------------------------------------------------------------------------- */

const isMac =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad|ipod/i.test(
    (navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData
      ?.platform ?? navigator.platform,
  )

/**
 * True when `event` is `shortcut`, written as `mod+k` or `mod+shift+p`.
 * `mod` is ⌘ on Apple platforms and Control elsewhere.
 */
function matchesShortcut(event: KeyboardEvent, shortcut: string) {
  const parts = shortcut.toLowerCase().split('+')
  const key = parts.pop() ?? ''
  const wanted = { meta: false, ctrl: false, shift: false, alt: false }
  for (const part of parts) {
    if (part === 'mod') wanted[isMac ? 'meta' : 'ctrl'] = true
    else if (part === 'cmd' || part === 'meta') wanted.meta = true
    else if (part === 'ctrl' || part === 'control') wanted.ctrl = true
    else if (part === 'shift') wanted.shift = true
    else if (part === 'alt' || part === 'option') wanted.alt = true
  }
  if (
    event.metaKey !== wanted.meta ||
    event.ctrlKey !== wanted.ctrl ||
    event.shiftKey !== wanted.shift ||
    event.altKey !== wanted.alt
  ) {
    return false
  }
  // `code` catches keys that Option turns into other characters on a Mac.
  const code = event.code.toLowerCase()
  return event.key.toLowerCase() === key || code === `key${key}` || code === `digit${key}`
}

/**
 * A controller for opening a `CommandDialog` from triggers outside it, such
 * as a search button in a sidebar and another in a mobile top bar. Pass it to
 * the dialog and to each `CommandDialogTrigger` as `controller`.
 */
export function createCommandDialogController() {
  return createDialogController()
}

export interface CommandDialogProps
  extends React.ComponentProps<typeof Dialog> {
  /**
   * A shortcut that opens and closes the palette from anywhere on the page,
   * such as `mod+k`. `mod` is ⌘ on Apple platforms and Control elsewhere.
   */
  shortcut?: string
}

/**
 * A command palette in a modal dialog. Takes the `Dialog` props; put a
 * `CommandDialogTrigger` and a `CommandDialogContent` inside.
 */
export function CommandDialog({
  shortcut,
  controller: controllerProp,
  ...props
}: CommandDialogProps) {
  const [ownController] = React.useState(createDialogController)
  const controller = (controllerProp as DialogController | undefined) ?? ownController

  React.useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || !matchesShortcut(event, shortcut)) return
      if (controller.isOpen()) {
        event.preventDefault()
        controller.close()
        return
      }
      // Focus inside another dialog means a modal is up; opening over it
      // would stack two modals the person did not ask for. One that is
      // animating out no longer counts.
      const modal = document.activeElement?.closest('[role="dialog"], [role="alertdialog"]')
      if (modal && !modal.hasAttribute('data-ending-style')) return
      event.preventDefault()
      void controller.open()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [shortcut, controller])

  return (
    <DialogControllerContext value={controller}>
      <Dialog controller={controller} {...props} />
    </DialogControllerContext>
  )
}

/**
 * Opens the palette. Renders a plain `<button>`; pass `render={<Button />}`
 * for a styled one. Outside its `CommandDialog`, pass the dialog's
 * `controller`.
 */
export function CommandDialogTrigger(
  props: React.ComponentProps<typeof DialogTrigger>,
) {
  return <DialogTrigger {...props} />
}

export interface CommandDialogContentProps extends CommandProps {
  /** Names the dialog for screen readers. @default 'Command menu' */
  'aria-label'?: string
}

/**
 * The palette window: a `Command` in a dialog, so it takes the same props.
 * Closes on Escape, an outside click, or choosing an item. The search starts
 * empty each time it opens.
 */
export function CommandDialogContent({
  'aria-label': ariaLabel = 'Command menu',
  sx,
  ...props
}: CommandDialogContentProps) {
  return (
    <DialogContent size="md" aria-label={ariaLabel}>
      <Command {...props} sx={[styles.bare, sx]} />
    </DialogContent>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// The dropdown's inset and padding, so icons in the input, items and footer
// all sit 14px from the edge.
const LIST_PADDING = sizes._3
const INLINE = sizes._7
// The same padding in px, for the virtualizer, which measures in numbers.
const LIST_PADDING_PX = 3 * SCALE

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
})

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    overflow: 'hidden',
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
  },
  // Inside a dialog, the popup already draws the surface.
  bare: {
    flexGrow: 1,
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
    boxShadow: 'none',
  },
  // A header bar rather than a boxed field, so it is taller than a control.
  inputRow: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    flexShrink: 0,
    height: sizes._24,
    paddingInline: INLINE,
    borderWidth: 0,
    borderBottomWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
  },
  inputIcon: {
    display: 'inline-flex',
    flexShrink: 0,
    color: colors.textTertiary,
  },
  input: {
    flexGrow: 1,
    minWidth: 0,
    height: '100%',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    // 16px on touch screens keeps iOS from zooming into the field.
    fontSize: {
      default: fontSizes.small,
      [media.coarse]: '16px',
    },
    outlineStyle: 'none',
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minHeight: 0,
    maxHeight: sizes._180,
    padding: LIST_PADDING,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    // Arrow-key scrolling stops short of the padding, not flush with the edge.
    scrollPaddingBlock: LIST_PADDING,
    outlineStyle: 'none',
  },
  // Rows are placed by the virtualizer, which also adds the block padding.
  virtualList: {
    display: 'block',
    height: sizes._180,
    paddingBlock: 0,
  },
  virtualSpacer: {
    position: 'relative',
    width: '100%',
  },
  virtualRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
  },
  group: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
  },
  groupLabel: {
    flexShrink: 0,
    paddingInline: sizes._4,
    paddingBlockStart: sizes._4,
    paddingBlockEnd: sizes._2,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    color: colors.textTertiary,
    userSelect: 'none',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    flexShrink: 0,
    // A finger needs the full control height; a pointer is fine at the
    // dropdown's density.
    minHeight: {
      default: controls.heightMd,
      [media.coarse]: controls.heightLg,
    },
    // Rows scrolled out of view skip layout and paint. With thousands of
    // items, laying out the rows is what a keystroke costs; this nearly
    // halves it. `auto` keeps each row's real height once it has rendered.
    contentVisibility: 'auto',
    containIntrinsicSize: {
      default: `auto ${controls.heightMd}`,
      [media.coarse]: `auto ${controls.heightLg}`,
    },
    paddingInlineStart: sizes._4,
    paddingInlineEnd: sizes._6,
    borderRadius: radii._4,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.tight,
    textDecoration: 'none',
    // Resting rows sit a step back; the highlighted row comes forward.
    color: {
      default: colors.textSecondary,
      '[data-highlighted]': colors.textPrimary,
    },
    backgroundColor: {
      default: 'transparent',
      '[data-highlighted]': colors.bgHover,
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    outlineStyle: 'none',
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  },
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: controls.iconSize,
    height: controls.iconSize,
    color: colors.textTertiary,
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    gap: sizes._4,
    minWidth: 0,
    // Clips anything a long label holds, so it can't run under the shortcut
    // or past the popup's max width.
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  },
  // Plain-text labels end in an ellipsis; a flex container can't draw one
  // for its own text, so the text gets a block of its own.
  truncate: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  shortcut: {
    display: 'inline-flex',
    // The label's text gives way to a long label, never the shortcut.
    flexShrink: 0,
    alignItems: 'center',
    gap: sizes._2,
    marginInlineStart: 'auto',
    paddingInlineStart: sizes._8,
    fontFamily: fonts.regular,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    color: colors.textTertiary,
  },
  separator: {
    flexShrink: 0,
    height: 0,
    marginBlock: sizes._3,
    marginInline: `calc(${LIST_PADDING} * -1)`,
    borderWidth: 0,
    borderTopWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
  },
  // Stays in the page so its message can be announced; it shows only while
  // nothing matches.
  empty: {
    display: { default: 'none', '[data-empty]': 'block' },
    flexShrink: 0,
    paddingInline: sizes._4,
    paddingBlock: sizes._12,
    textAlign: 'center',
    fontSize: fontSizes.small,
    color: colors.textTertiary,
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    flexShrink: 0,
    minHeight: controls.heightMd,
    paddingInline: sizes._4,
    color: colors.textTertiary,
  },
  spinner: {
    flexShrink: 0,
    animationName: spin,
    // Slowed, not stopped, under reduced motion: it still says “working”.
    animationDuration: { default: '0.7s', [media.reducedMotion]: '2.1s' },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
  // Key hints mean nothing without a keyboard.
  footer: {
    display: {
      default: 'flex',
      [media.touch]: 'none',
    },
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: sizes._8,
    rowGap: sizes._2,
    flexShrink: 0,
    minHeight: sizes._18,
    paddingInline: INLINE,
    paddingBlock: sizes._3,
    borderWidth: 0,
    borderTopWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    fontSize: fontSizes.mini,
    color: colors.textTertiary,
    userSelect: 'none',
  },
  hint: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._3,
    whiteSpace: 'nowrap',
  },
})

const virtualHeight = stylex.create({
  of: (height: number) => ({ height }),
})

const virtualOffset = stylex.create({
  of: (offset: number) => ({ transform: `translateY(${offset}px)` }),
})
