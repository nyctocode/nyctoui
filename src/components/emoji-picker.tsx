import * as React from 'react'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import {
  IconApple,
  IconBallFootball,
  IconBulb,
  IconCar,
  IconClock,
  IconFlag,
  IconHeart,
  IconMoodSmile,
  IconPaw,
  IconSearch,
} from '@tabler/icons-react'
import type { Icon } from '@tabler/icons-react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { Virtualizer } from '@tanstack/react-virtual'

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
  sizes,
} from '../styles/tokens.stylex'
import {
  getLoadedEmojiData,
  preloadEmojiData,
  readStored,
  rememberEmoji,
  rememberTone,
  searchEmojis,
  withSkinTone,
} from './emoji-data'
import type { EmojiCategory, EmojiData, EmojiEntry, SkinTone } from './emoji-data'

export { preloadEmojiData }
export type { SkinTone }

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/** What `onEmojiSelect` receives. */
export interface EmojiPickerEmoji {
  /** The emoji as it should be inserted, with the skin tone applied. */
  emoji: string
  /** CLDR name, e.g. “thumbs up”. */
  label: string
  /** The tone that was applied; 0 when the emoji takes none. */
  skinTone: SkinTone
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

// A cell is a control height square, so 9 columns and the 6px inset make a
// 300px picker that fits a 375px phone with room to spare.
const CELL = 16 * SCALE
const HEADER = 14 * SCALE
const SECTION_GAP = 2 * SCALE
const INSET = 3 * SCALE
// Rows drawn above and below the viewport, so a fast flick never shows a gap.
const OVERSCAN = 4

type SectionId = EmojiCategory | 'recent' | 'results'

const SECTIONS: Record<SectionId, { label: string; icon?: Icon }> = {
  recent: { label: 'Recently used', icon: IconClock },
  people: { label: 'Smileys & People', icon: IconMoodSmile },
  nature: { label: 'Animals & Nature', icon: IconPaw },
  food: { label: 'Food & Drink', icon: IconApple },
  activity: { label: 'Activity', icon: IconBallFootball },
  travel: { label: 'Travel & Places', icon: IconCar },
  objects: { label: 'Objects', icon: IconBulb },
  symbols: { label: 'Symbols', icon: IconHeart },
  flags: { label: 'Flags', icon: IconFlag },
  results: { label: 'Results' },
}

interface Section {
  id: SectionId
  emojis: Array<EmojiEntry>
  /** Index of the first emoji in the flat list of emojis. */
  first: number
  /** Index of the heading row, or -1 for search results, which have none. */
  headerRow: number
  /** Index of the first row of emojis. */
  firstRow: number
}

/**
 * One row of the virtualized list: a section heading, or up to `columns`
 * emojis. Every row has a fixed height, so nothing needs measuring.
 */
interface Row {
  kind: 'header' | 'emojis'
  section: Section
  /** For emoji rows, the index of the first emoji in the section. */
  start: number
  /** Height, with the gap below a section's last row folded in. */
  size: number
}

interface Layout {
  sections: Array<Section>
  rows: Array<Row>
  items: Array<EmojiEntry>
}

function buildLayout(
  lists: Array<{ id: SectionId; emojis: Array<EmojiEntry> }>,
  columns: number,
): Layout {
  const sections: Array<Section> = []
  const rows: Array<Row> = []
  const items: Array<EmojiEntry> = []
  const filled = lists.filter((list) => list.emojis.length > 0)

  filled.forEach(({ id, emojis }, at) => {
    const headed = id !== 'results'
    const section: Section = {
      id,
      emojis,
      first: items.length,
      headerRow: headed ? rows.length : -1,
      firstRow: rows.length + (headed ? 1 : 0),
    }
    sections.push(section)
    items.push(...emojis)
    if (headed) rows.push({ kind: 'header', section, start: 0, size: HEADER })

    const count = Math.ceil(emojis.length / columns)
    for (let row = 0; row < count; row++) {
      const last = row === count - 1 && at < filled.length - 1
      rows.push({
        kind: 'emojis',
        section,
        start: row * columns,
        size: CELL + (last ? SECTION_GAP : 0),
      })
    }
  })

  return { sections, rows, items }
}

function sectionOf(layout: Layout, index: number) {
  let found = layout.sections[0]
  for (const section of layout.sections) {
    if (section.first > index) break
    found = section
  }
  return found
}

/** The row that holds an emoji. */
function rowOf(layout: Layout, index: number, columns: number) {
  const section = sectionOf(layout, index)
  return section.firstRow + Math.floor((index - section.first) / columns)
}

/** The emoji an arrow key lands on: by row within a section, then across. */
function move(layout: Layout, index: number, key: string, columns: number) {
  const last = layout.items.length - 1
  if (last < 0) return -1
  if (index < 0) return 0
  if (key === 'ArrowRight') return Math.min(index + 1, last)
  if (key === 'ArrowLeft') return Math.max(index - 1, 0)

  const at = layout.sections.indexOf(sectionOf(layout, index))
  const section = layout.sections[at]
  const local = index - section.first
  const row = Math.floor(local / columns)
  const column = local % columns

  if (key === 'ArrowDown') {
    if ((row + 1) * columns < section.emojis.length) {
      return section.first + Math.min((row + 1) * columns + column, section.emojis.length - 1)
    }
    const next = layout.sections[at + 1]
    return next ? next.first + Math.min(column, next.emojis.length - 1) : index
  }

  if (row > 0) return section.first + (row - 1) * columns + column
  const previous = layout.sections[at - 1]
  if (!previous) return index
  const lastRow = Math.floor((previous.emojis.length - 1) / columns)
  return previous.first + Math.min(lastRow * columns + column, previous.emojis.length - 1)
}

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

interface PickerContext {
  id: string
  data: EmojiData | null
  error: boolean
  columns: number
  query: string
  setQuery: (query: string) => void
  searching: boolean
  /** Whether the browse view has a recents section, searching or not. */
  hasRecents: boolean
  layout: Layout
  active: number
  setActive: (index: number) => void
  tone: SkinTone
  setTone: (tone: SkinTone) => void
  select: (entry: EmojiEntry, event: React.SyntheticEvent) => void
  viewportRef: React.RefObject<HTMLDivElement | null>
  /** Windows `layout.rows` to the ones in view. */
  virtualizer: Virtualizer<HTMLDivElement, Element>
  /** The section at the top of the list, lit in the category bar. */
  current: SectionId | null
  jumpTo: (id: SectionId) => void
  cellId: (index: number) => string
  autoFocus: boolean
}

const Context = React.createContext<PickerContext | null>(null)

function usePicker(part: string) {
  const context = React.use(Context)
  if (!context) throw new Error(`${part} must be inside an EmojiPicker`)
  return context
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface EmojiPickerProps
  extends WithSx<Omit<React.ComponentProps<'div'>, 'onSelect'>> {
  /**
   * Called with the picked emoji. The event tells you how: hold Shift to
   * pick several, as in Slack, by not closing the popup when it is set.
   */
  onEmojiSelect?: (emoji: EmojiPickerEmoji, event: React.SyntheticEvent) => void
  /** The skin tone. For controlled use. */
  skinTone?: SkinTone
  /** Starting tone, for uncontrolled use. The last tone picked is remembered over it. @default 0 */
  defaultSkinTone?: SkinTone
  onSkinToneChange?: (tone: SkinTone) => void
  /** Emojis per row. @default 9 */
  columns?: number
  /** Shows the emojis picked last, kept in localStorage. @default true */
  recents?: boolean
  /**
   * Focuses the search field once the picker mounts, for a popup that does
   * not move focus in by itself, such as a dropdown submenu.
   */
  autoFocus?: boolean
}

/**
 * A searchable grid of every emoji the platform can draw, grouped as on iOS
 * and macOS, with a skin tone that applies to all of them.
 *
 * With no children it renders the full picker. Pass parts to rearrange or
 * drop some: `EmojiPickerHeader`, `EmojiPickerSearch`,
 * `EmojiPickerSkinTone`, `EmojiPickerList`, `EmojiPickerCategories` and
 * `EmojiPickerPreview`.
 *
 * The data (about 42 KB gzipped) loads the first time a picker mounts; call
 * `preloadEmojiData()` earlier to skip the wait.
 */
export function EmojiPicker({
  onEmojiSelect,
  skinTone,
  defaultSkinTone = 0,
  onSkinToneChange,
  columns = 9,
  recents: showRecents = true,
  autoFocus = false,
  sx,
  children,
  onKeyDown,
  ...props
}: EmojiPickerProps) {
  const id = React.useId()
  const [data, setData] = React.useState(getLoadedEmojiData)
  const [error, setError] = React.useState(false)
  const [query, setQueryState] = React.useState('')
  const [active, setActive] = React.useState(-1)
  // Read once on mount: a list that reshuffled under the pointer as you
  // picked would be worse than one a pick behind.
  const [recents, setRecents] = React.useState<Array<string>>([])
  const [ownTone, setOwnTone] = React.useState<SkinTone>(defaultSkinTone)
  const tone = skinTone ?? ownTone
  const viewportRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const stored = readStored()
    setRecents(stored.recents)
    if (skinTone === undefined && stored.tone !== undefined) setOwnTone(stored.tone)
    if (!data) {
      let live = true
      preloadEmojiData().then(
        (loaded) => live && setData(loaded),
        () => live && setError(true),
      )
      return () => {
        live = false
      }
    }
    // Mount only: later prop changes go through the controlled path.
  }, [])

  // The query is not deferred: matching takes well under a millisecond and
  // only the rows in view render, while a deferred query would let arrow
  // keys pressed right after typing act on the old results.
  const searching = query.trim() !== ''

  // The browse view is kept while searching, so a category button can jump
  // straight back into it.
  const browse = React.useMemo(() => {
    if (!data) return buildLayout([], columns)
    const recent = showRecents
      ? recents.flatMap((emoji) => data.byEmoji.get(emoji) ?? [])
      : []
    return buildLayout([{ id: 'recent', emojis: recent }, ...data.categories], columns)
  }, [data, recents, showRecents, columns])

  const results = React.useMemo(
    () =>
      data && searching
        ? buildLayout([{ id: 'results', emojis: searchEmojis(data, query) }], columns)
        : null,
    [data, searching, query, columns],
  )

  const layout = results ?? browse

  const virtualizer = useVirtualizer({
    count: layout.rows.length,
    getScrollElement: () => viewportRef.current,
    estimateSize: (index) => layout.rows[index].size,
    getItemKey: (index) => {
      const row = layout.rows[index]
      return `${row.section.id}-${row.kind}-${row.start}`
    },
    paddingStart: INSET,
    paddingEnd: INSET,
    // The pinned heading covers the top of the list; keep the lit row clear of it.
    scrollPaddingStart: searching ? 0 : HEADER,
    scrollPaddingEnd: INSET,
    overscan: OVERSCAN,
  })

  // The section whose heading has reached the top, lit in the category bar.
  const offset = virtualizer.scrollOffset ?? 0
  let current: SectionId | null = layout.sections[0]?.id ?? null
  for (const section of layout.sections) {
    const start = virtualizer.measurementsCache[section.headerRow]?.start
    if (start !== undefined && start <= offset + HEADER) current = section.id
  }

  const scrollToSection = (target: SectionId) => {
    const section = browse.sections.find((s) => s.id === target)
    if (!section) return
    const start = virtualizer.measurementsCache[section.headerRow]?.start ?? 0
    // The first heading sits below the top inset; scroll all the way up for it.
    virtualizer.scrollToOffset(start === INSET ? 0 : start, { align: 'start' })
  }

  // A jump asked for from search waits until the browse view is back.
  const pendingJump = React.useRef<SectionId | null>(null)

  // On every new query: light the first result so Enter takes it, and start
  // from the top. Browsing starts with nothing lit.
  React.useLayoutEffect(() => {
    setActive(searching ? 0 : -1)
    if (!searching && pendingJump.current) {
      scrollToSection(pendingJump.current)
      pendingJump.current = null
    } else {
      virtualizer.scrollToOffset(0)
    }
    // Runs on query changes only; scrollToSection reads the latest layout.
  }, [searching, query])

  const setTone = (next: SkinTone) => {
    if (skinTone === undefined) {
      setOwnTone(next)
      rememberTone(next)
    }
    onSkinToneChange?.(next)
  }

  const select = (entry: EmojiEntry, event: React.SyntheticEvent) => {
    const emoji = withSkinTone(entry, tone)
    if (showRecents) rememberEmoji(entry.emoji)
    onEmojiSelect?.(
      { emoji, label: entry.label, skinTone: emoji === entry.emoji ? 0 : tone },
      event,
    )
  }

  const scrollToIndex = (index: number) => {
    if (index < 0) return
    const row = rowOf(layout, index, columns)
    const section = sectionOf(layout, index)
    const header = virtualizer.measurementsCache[section.headerRow]
    // Arriving at a section's first row from below, bring its heading back
    // into view with it, rather than stopping under the pinned copy.
    if (row === section.firstRow && header && header.start < (virtualizer.scrollOffset ?? 0)) {
      virtualizer.scrollToOffset(header.start === INSET ? 0 : header.start)
      return
    }
    virtualizer.scrollToIndex(row, { align: 'auto' })
  }

  const jumpTo = (target: SectionId) => {
    if (query) {
      pendingJump.current = target
      setQueryState('')
    } else {
      scrollToSection(target)
    }
  }

  const context: PickerContext = {
    id,
    data,
    error,
    columns,
    query,
    setQuery: setQueryState,
    searching,
    hasRecents: browse.sections[0]?.id === 'recent',
    layout,
    active,
    setActive,
    tone,
    setTone,
    select,
    viewportRef,
    virtualizer,
    current,
    jumpTo,
    cellId: (index) => `${id}-emoji-${index}`,
    autoFocus,
  }

  return (
    <Context value={context}>
      <div
        {...props}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          // Escape and Tab still reach a surrounding popup, so it can close.
          if (event.key === 'Escape' || event.key === 'Tab') return
          // Keep a surrounding menu's typeahead and arrow keys out of the picker.
          event.stopPropagation()
          if (event.nativeEvent.isComposing) return

          const inField = (event.target as HTMLElement).tagName === 'INPUT'
          const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
          // In the search field, Left and Right move the caret until a cell is lit.
          if (horizontal && inField && active < 0) return

          if (event.key.startsWith('Arrow')) {
            event.preventDefault()
            const next = move(layout, active, event.key, columns)
            setActive(next)
            scrollToIndex(next)
          } else if (event.key === 'Enter' && active >= 0 && layout.items[active]) {
            event.preventDefault()
            select(layout.items[active], event)
          }
        }}
        {...stylex.props(styles.root, styles.width(columns), sx)}
      >
        {children ?? (
          <>
            <EmojiPickerHeader>
              <EmojiPickerSearch />
              <EmojiPickerSkinTone />
            </EmojiPickerHeader>
            <EmojiPickerList />
            <EmojiPickerCategories />
          </>
        )}
      </div>
    </Context>
  )
}

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

/** The row along the top that holds the search field and the skin tone. */
export function EmojiPickerHeader({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.header, sx)} />
}

/**
 * Filters the emojis by name and tag. Arrow keys move through the results
 * while it keeps focus, and Enter picks the lit one, the first by default.
 */
export function EmojiPickerSearch({
  placeholder = 'Search emoji',
  'aria-label': ariaLabel = 'Search emoji',
  sx,
  onChange,
  ...props
}: WithSx<React.ComponentProps<'input'>>) {
  const picker = usePicker('EmojiPickerSearch')
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    // On a touch screen focusing the field opens the on-screen keyboard over
    // the grid people came to browse; let them tap the field when they want it.
    if (!picker.autoFocus || window.matchMedia('(pointer: coarse)').matches) return
    const focus = () => inputRef.current?.focus({ preventScroll: true })
    focus()
    // A menu focuses its popup once it has opened, which can be several
    // frames after the picker mounts, and again when an inner control goes
    // away. Whenever focus lands on a container of the picker, pass it on.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target !== document.body &&
        target !== inputRef.current &&
        target.contains(inputRef.current)
      ) {
        focus()
      }
    }
    document.addEventListener('focusin', onFocusIn)
    return () => document.removeEventListener('focusin', onFocusIn)
  }, [picker.autoFocus])

  return (
    <div {...stylex.props(styles.search)}>
      <span {...stylex.props(styles.searchIcon)}>
        <IconSearch size={16} aria-hidden />
      </span>
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        // The popup it controls is a grid, not the default listbox.
        aria-haspopup="grid"
        aria-expanded
        aria-controls={`${picker.id}-grid`}
        aria-autocomplete="list"
        aria-activedescendant={
          picker.active >= 0 ? picker.cellId(picker.active) : undefined
        }
        aria-label={ariaLabel}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        value={picker.query}
        {...props}
        onChange={(event) => {
          onChange?.(event)
          picker.setQuery(event.target.value)
        }}
        {...stylex.props(styles.searchInput, sx)}
      />
    </div>
  )
}

const TONES: Array<{ tone: SkinTone; label: string }> = [
  { tone: 0, label: 'Default' },
  { tone: 1, label: 'Light' },
  { tone: 2, label: 'Medium-light' },
  { tone: 3, label: 'Medium' },
  { tone: 4, label: 'Medium-dark' },
  { tone: 5, label: 'Dark' },
]

const HANDS = ['✋', '✋🏻', '✋🏼', '✋🏽', '✋🏾', '✋🏿']

/**
 * A raised hand in the current tone. Pressing it fans out the six tones over
 * the end of the header, as in Slack; picking one applies it everywhere.
 */
export function EmojiPickerSkinTone({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  const picker = usePicker('EmojiPickerSkinTone')
  const [open, setOpen] = React.useState(false)
  const optionsRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (!open) return
    optionsRef.current
      ?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      ?.focus()
  }, [open])

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) requestAnimationFrame(() => triggerRef.current?.focus())
  }

  return (
    <div {...props} {...stylex.props(styles.tone, sx)}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Skin tone: ${TONES[picker.tone].label}`}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        {...stylex.props(styles.toneButton, open && styles.hidden)}
      >
        <span {...stylex.props(styles.toneGlyph)}>{HANDS[picker.tone]}</span>
      </button>
      {open && (
        <div
          ref={optionsRef}
          role="radiogroup"
          aria-label="Skin tone"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) close(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              // Close the tones, not the popup the picker sits in.
              event.preventDefault()
              event.nativeEvent.stopImmediatePropagation()
              event.stopPropagation()
              close(true)
              return
            }
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
            event.preventDefault()
            event.stopPropagation()
            const buttons = [
              ...event.currentTarget.querySelectorAll<HTMLButtonElement>('button'),
            ]
            const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
            const step = event.key === 'ArrowRight' ? 1 : -1
            buttons[(at + step + buttons.length) % buttons.length]?.focus()
          }}
          {...stylex.props(styles.toneOptions)}
        >
          {TONES.map(({ tone, label }) => (
            <button
              key={tone}
              type="button"
              role="radio"
              aria-checked={tone === picker.tone}
              aria-label={label}
              tabIndex={tone === picker.tone ? 0 : -1}
              onClick={() => {
                picker.setTone(tone)
                close(true)
              }}
              {...stylex.props(styles.toneButton, styles.toneOption)}
            >
              <span {...stylex.props(styles.toneGlyph)}>{HANDS[tone]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* List                                                                       */
/* -------------------------------------------------------------------------- */

export interface EmojiPickerListProps
  extends WithSx<React.ComponentProps<'div'>> {
  /** Shown when a search matches nothing. @default 'No emoji found' */
  empty?: React.ReactNode
}

/**
 * The scrolling grid, virtualized with TanStack Virtual: only the rows in
 * view, plus a few either side, are in the DOM, so it opens and scrolls at
 * the same speed with ten emojis or two thousand. The heading of the section
 * in view stays pinned to the top and is pushed out by the next one, as on
 * iOS. Fills the height left over by the other parts.
 */
export function EmojiPickerList({
  empty = 'No emoji found',
  sx,
  ...props
}: EmojiPickerListProps) {
  const picker = usePicker('EmojiPickerList')
  const { layout, columns, viewportRef, virtualizer } = picker

  let content: React.ReactNode
  if (!picker.data) {
    content = picker.error ? (
      <div {...stylex.props(styles.message)}>Couldn’t load emoji</div>
    ) : (
      <Skeleton columns={columns} />
    )
  } else if (layout.items.length === 0) {
    content = <div {...stylex.props(styles.message)}>{empty}</div>
  } else {
    content = (
      <>
        <PinnedHeading />
        <div
          role="presentation"
          {...stylex.props(styles.canvas)}
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map((item) => {
            const row = layout.rows[item.index]
            const position = { height: item.size, transform: `translateY(${item.start}px)` }

            if (row.kind === 'header') {
              return (
                <div
                  key={item.key}
                  role="row"
                  aria-rowindex={item.index + 1}
                  {...stylex.props(styles.row)}
                  style={position}
                >
                  <div
                    role="columnheader"
                    aria-colspan={columns}
                    {...stylex.props(styles.heading)}
                  >
                    {SECTIONS[row.section.id].label}
                  </div>
                </div>
              )
            }

            const first = row.section.first + row.start
            return (
              <div
                key={item.key}
                role="row"
                aria-rowindex={item.index + 1}
                {...stylex.props(styles.row)}
                style={position}
              >
                {row.section.emojis
                  .slice(row.start, row.start + columns)
                  .map((entry, column) => (
                    <Cell key={entry.emoji} entry={entry} index={first + column} />
                  ))}
              </div>
            )
          })}
        </div>
      </>
    )
  }

  return (
    <div
      ref={viewportRef}
      id={`${picker.id}-grid`}
      role="grid"
      aria-label="Emoji"
      aria-busy={!picker.data || undefined}
      aria-colcount={columns}
      aria-rowcount={layout.rows.length}
      tabIndex={-1}
      onPointerLeave={() => !picker.searching && picker.setActive(-1)}
      {...props}
      {...stylex.props(styles.viewport, sx)}
    >
      {content}
    </div>
  )
}

/**
 * A copy of the current section's heading, pinned over the top of the list
 * once the real one has scrolled under it. A zero-height sticky slot keeps it
 * in place without taking up room; the next heading pushes it up and out.
 */
function PinnedHeading() {
  const { layout, virtualizer, searching } = usePicker('EmojiPickerList')
  if (searching) return null

  const offset = virtualizer.scrollOffset ?? 0
  const starts = layout.sections.map(
    (section) => virtualizer.measurementsCache[section.headerRow]?.start ?? 0,
  )
  // The last heading that has reached the top. Until the first one has, the
  // real heading is in view and needs no copy.
  let at = -1
  starts.forEach((start, i) => {
    if (start <= offset) at = i
  })
  if (at < 0) return null

  const next = starts[at + 1]
  const push = next === undefined ? 0 : Math.min(0, next - offset - HEADER)

  return (
    <div aria-hidden {...stylex.props(styles.pinnedSlot)}>
      <div
        {...stylex.props(styles.heading, styles.pinned)}
        style={{ transform: `translateY(${push}px)` }}
      >
        {SECTIONS[layout.sections[at].id].label}
      </div>
    </div>
  )
}

function Cell({
  entry,
  index,
}: {
  entry: EmojiEntry
  index: number
}) {
  const picker = usePicker('EmojiPickerList')
  const emoji = withSkinTone(entry, picker.tone)

  return (
    <button
      type="button"
      role="gridcell"
      id={picker.cellId(index)}
      tabIndex={-1}
      aria-label={entry.label}
      aria-selected={picker.active === index}
      data-active={picker.active === index ? '' : undefined}
      // Keep focus in the search field, so typing carries on after a click.
      onMouseDown={(event) => event.preventDefault()}
      onPointerMove={() => picker.active !== index && picker.setActive(index)}
      onClick={(event) => picker.select(entry, event)}
      {...stylex.props(styles.cell)}
    >
      {emoji}
    </button>
  )
}

function Skeleton({ columns }: { columns: number }) {
  return (
    <div aria-hidden {...stylex.props(styles.skeleton)}>
      <div {...stylex.props(styles.skeletonHeading)} />
      <div {...stylex.props(styles.skeletonGrid)}>
        {Array.from({ length: columns * 7 }, (_, i) => (
          <span key={i} {...stylex.props(styles.skeletonCell)} />
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Categories                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * The category bar along the bottom, as on iOS. Each button jumps to its
 * section; the one in view is lit. Recents get a clock once there are any.
 */
export function EmojiPickerCategories({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  const picker = usePicker('EmojiPickerCategories')
  // Before the first scroll, the first section is the one in view.
  const current = picker.current ?? picker.layout.sections[0]?.id
  const ids: Array<SectionId> = picker.data
    ? [
        ...(picker.hasRecents ? (['recent'] as const) : []),
        ...picker.data.categories.filter((c) => c.emojis.length > 0).map((c) => c.id),
      ]
    : []

  return (
    <div
      role="toolbar"
      aria-label="Emoji categories"
      {...props}
      {...stylex.props(styles.categories, sx)}
    >
      {ids.map((id) => {
        const { label, icon: CategoryIcon } = SECTIONS[id]
        const lit = !picker.searching && current === id
        return (
          <button
            key={id}
            type="button"
            aria-label={label}
            // The section in view, not a toggle: pressing it again does nothing.
            aria-current={lit ? 'true' : undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => picker.jumpTo(id)}
            {...stylex.props(styles.category)}
          >
            {CategoryIcon && <CategoryIcon size={16} aria-hidden />}
          </button>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Preview                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * The lit emoji, large, with its name: a footer that tells mouse users what
 * they are pointing at. Shows `children` when nothing is lit.
 */
export function EmojiPickerPreview({
  sx,
  children = 'Pick an emoji…',
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  const picker = usePicker('EmojiPickerPreview')
  const entry = picker.active >= 0 ? picker.layout.items[picker.active] : undefined

  return (
    <div {...props} {...stylex.props(styles.preview, sx)}>
      {entry ? (
        <>
          <span aria-hidden {...stylex.props(styles.previewGlyph)}>
            {withSkinTone(entry, picker.tone)}
          </span>
          <span {...stylex.props(styles.previewLabel)}>{entry.label}</span>
        </>
      ) : (
        <span {...stylex.props(styles.previewEmpty)}>{children}</span>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const fanOut = stylex.keyframes({
  from: { opacity: 0, transform: 'translateX(8px)' },
  to: { opacity: 1, transform: 'translateX(0)' },
})

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
})

const styles = stylex.create({
  // Content-box, so a border given through sx goes around the columns
  // instead of eating into the last one.
  root: {
    boxSizing: 'content-box',
    display: 'flex',
    flexDirection: 'column',
    height: sizes._180,
    maxWidth: '100%',
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    isolation: 'isolate',
  },
  width: (columns: number) => ({
    width: `calc(${columns} * ${sizes._16} + ${sizes._3} * 2)`,
  }),
  header: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: sizes._2,
    flexShrink: 0,
    height: sizes._20,
    paddingInlineEnd: sizes._4,
    borderBottomWidth: borders.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderPopover,
  },
  search: {
    display: 'flex',
    alignItems: 'center',
    flexGrow: 1,
    minWidth: 0,
    height: '100%',
  },
  // Lined up with the emojis below: 6px inset plus the cell's own 8px.
  searchIcon: {
    display: 'inline-flex',
    flexShrink: 0,
    paddingInlineStart: sizes._7,
    paddingInlineEnd: sizes._4,
    color: colors.textTertiary,
    pointerEvents: 'none',
  },
  searchInput: {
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
    // 16px on touch screens, so iOS does not zoom in on focus.
    fontSize: {
      default: fontSizes.small,
      [media.coarse]: '16px',
    },
    outlineStyle: 'none',
    appearance: 'none',
    '::placeholder': { color: colors.textQuaternary, opacity: 1 },
    '::-webkit-search-cancel-button': { display: 'none' },
  },
  tone: {
    display: 'flex',
    flexShrink: 0,
  },
  toneButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: controls.heightSm,
    height: controls.heightSm,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii._3,
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgHover },
      ':focus-visible': colors.bgHover,
      '[aria-checked="true"]': colors.bgActive,
    },
    outlineStyle: 'none',
    boxShadow: {
      default: 'none',
      ':focus-visible': `0 0 0 2px ${colors.focusRing}`,
    },
    cursor: 'default',
    transitionProperty: 'background-color',
    transitionDuration: motion.control,
    WebkitTapHighlightColor: 'transparent',
  },
  hidden: {
    visibility: 'hidden',
  },
  toneGlyph: {
    fontFamily: fonts.emoji,
    fontSize: sizes._8,
    lineHeight: lineHeights.none,
  },
  // Fans out over the end of the header, covering the search field's tail.
  toneOptions: {
    position: 'absolute',
    insetBlock: 0,
    insetInlineEnd: 0,
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    gap: sizes._1,
    paddingInline: sizes._4,
    backgroundColor: colors.bgPopover,
    borderTopRightRadius: 'inherit',
    animationName: {
      default: fanOut,
      [media.reducedMotion]: fadeIn,
    },
    animationDuration: motion.control,
    animationTimingFunction: motion.easeOutQuad,
  },
  toneOption: {
    transitionProperty: 'none',
  },
  viewport: {
    position: 'relative',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minHeight: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
    overscrollBehavior: 'contain',
    outlineStyle: 'none',
    // As on iOS: the category bar does the navigating, and a classic
    // scrollbar would eat into the last column.
    scrollbarWidth: 'none',
    '::-webkit-scrollbar': { display: 'none' },
  },
  canvas: {
    position: 'relative',
  },
  row: {
    position: 'absolute',
    top: 0,
    insetInline: sizes._3,
    display: 'flex',
    alignItems: 'flex-start',
  },
  heading: {
    display: 'flex',
    alignItems: 'center',
    flexGrow: 1,
    height: sizes._14,
    paddingInline: sizes._4,
    color: colors.textTertiary,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    userSelect: 'none',
  },
  pinnedSlot: {
    position: 'sticky',
    top: 0,
    zIndex: 1,
    height: 0,
  },
  // Full width with its own fill, so rows slide under it.
  pinned: {
    boxSizing: 'border-box',
    position: 'absolute',
    insetInline: 0,
    paddingInline: sizes._7,
    backgroundColor: colors.bgPopover,
  },
  cell: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: sizes._16,
    height: sizes._16,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii._4,
    // Instant, like a menu row: the highlight follows the pointer.
    backgroundColor: {
      default: 'transparent',
      '[data-active]': colors.bgHover,
    },
    fontFamily: fonts.emoji,
    fontSize: sizes._11,
    lineHeight: lineHeights.none,
    outlineStyle: 'none',
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    transform: {
      default: null,
      ':active': {
        default: 'scale(0.9)',
        [media.reducedMotion]: null,
      },
    },
    transitionProperty: 'transform',
    transitionDuration: motion.quick,
    transitionTimingFunction: motion.easeOutQuad,
  },
  message: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    paddingInline: sizes._8,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  skeleton: {
    paddingInline: sizes._3,
    paddingBlock: sizes._3,
  },
  skeletonHeading: {
    width: sizes._48,
    height: sizes._4,
    marginBlock: sizes._5,
    marginInline: sizes._4,
    borderRadius: radii.full,
    backgroundColor: colors.bgTint,
  },
  skeletonGrid: {
    display: 'flex',
    flexWrap: 'wrap',
  },
  skeletonCell: {
    width: sizes._10,
    height: sizes._10,
    margin: sizes._3,
    borderRadius: radii.full,
    backgroundColor: colors.bgTint,
  },
  categories: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
    height: sizes._18,
    paddingInline: sizes._3,
    borderTopWidth: borders.hairline,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderPopover,
  },
  category: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: sizes._14,
    height: controls.heightSm,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii._3,
    color: {
      default: colors.textQuaternary,
      ':hover': { default: null, [media.hover]: colors.textSecondary },
      '[aria-current="true"]': {
        default: colors.textPrimary,
        ':hover': { default: null, [media.hover]: colors.textPrimary },
      },
    },
    backgroundColor: {
      default: 'transparent',
      ':focus-visible': colors.bgHover,
      '[aria-current="true"]': {
        default: colors.bgHover,
        ':hover': { default: null, [media.hover]: colors.bgHover },
      },
    },
    outlineStyle: 'none',
    boxShadow: {
      default: 'none',
      ':focus-visible': `0 0 0 2px ${colors.focusRing}`,
    },
    cursor: 'default',
    transitionProperty: 'color',
    transitionDuration: motion.control,
    WebkitTapHighlightColor: 'transparent',
  },
  preview: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    flexShrink: 0,
    height: sizes._20,
    paddingInline: sizes._7,
    borderTopWidth: borders.hairline,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderPopover,
  },
  previewGlyph: {
    fontFamily: fonts.emoji,
    fontSize: sizes._11,
    lineHeight: lineHeights.none,
  },
  previewLabel: {
    overflow: 'hidden',
    color: colors.textSecondary,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    // CLDR names are lowercase; the first letter reads as a title.
    '::first-letter': { textTransform: 'uppercase' },
  },
  previewEmpty: {
    color: colors.textQuaternary,
  },
})
