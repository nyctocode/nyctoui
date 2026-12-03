import * as React from 'react'
import { createPortal } from 'react-dom'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragStartEvent, Modifier } from '@dnd-kit/core'
import {
  Tree as UiTree,
  TreeGroup as UiTreeGroup,
  TreeItem as UiTreeItem,
  TreeItemIndicator as UiTreeItemIndicator,
  TreeItemLabel as UiTreeItemLabel,
} from '@ui-sdk/react/tree'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconChevronRight, IconGripVertical } from '@tabler/icons-react'

import {
  SCALE,
  borders,
  colors,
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
import { sidebarRow } from '../styles/markers.stylex'
import {
  SidebarItem,
  SidebarItemActions,
  SidebarItemButton,
  SidebarItemIcon,
  SidebarItemLabel,
} from './sidebar'

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

interface TreeContextValue {
  isExpanded: (id: string) => boolean
  setExpanded: (id: string, expanded: boolean) => void
  /** Items that always show their children, kept expanded in ui-sdk's eyes. */
  registerPinned: (id: string) => () => void
  /** The current page's item, for the first tab stop. */
  registerActive: (id: string) => () => void
  /** What a press or Enter on an item runs, by id. */
  registerAction: (id: string, run: (event: Event | undefined) => void) => () => void
}

/** Present only in a tree that can be rearranged. */
interface TreeDragContextValue {
  /** The item being moved, by pointer or by keyboard. */
  draggingId: string | null
  /** The item that was just dropped, for a brief highlight. */
  droppedId: string | null
  /** Id of the hidden text that tells screen readers how to move a row. */
  instructionsId: string
  onItemKeyDown: (
    id: string,
    name: string,
    event: React.KeyboardEvent<HTMLElement>,
  ) => void
  onItemBlur: (id: string) => void
}

const TreeContext = React.createContext<TreeContextValue | null>(null)
const TreeDragContext = React.createContext<TreeDragContextValue | null>(null)
const LevelContext = React.createContext(0)

function useTree() {
  const context = React.use(TreeContext)
  if (!context) throw new Error('TreeItem must be rendered inside a Tree.')
  return context
}

/** A set of ids kept in state, filled by items as they mount. */
function useRegistry() {
  const [ids, setIds] = React.useState<ReadonlyArray<string>>([])
  const register = React.useCallback((id: string) => {
    setIds((current) => (current.includes(id) ? current : [...current, id]))
    return () => setIds((current) => current.filter((other) => other !== id))
  }, [])
  return [ids, register] as const
}

/* -------------------------------------------------------------------------- */
/* Tree                                                                       */
/* -------------------------------------------------------------------------- */

export interface TreeProps
  extends Omit<
    React.ComponentProps<'ul'>,
    'className' | 'style' | 'defaultValue' | 'onChange'
  > {
  /** Ids of the expanded items. Use with `onExpandedChange` to control it. */
  expanded?: ReadonlyArray<string>
  /** Ids expanded on first render when the tree manages its own state. */
  defaultExpanded?: ReadonlyArray<string>
  onExpandedChange?: (expanded: Array<string>) => void
  /**
   * Called when an item is dropped somewhere new. Passing it gives every item
   * a drag handle; the tree does not reorder anything itself, so apply the
   * move to your data (see `moveTreeItem`).
   */
  onMove?: (move: TreeMove) => void
  /**
   * Return `false` to refuse a drop. The tree already refuses to put an item
   * inside itself or one of its descendants.
   */
  canMove?: (move: TreeMove) => boolean
  sx?: StyleXStyles
}

/** Where a dragged item was dropped. */
export interface TreeMove {
  /** The item that was moved. */
  id: string
  /** Its new parent, or `null` for the top level. */
  parentId: string | null
  /**
   * Its position among the new parent's children, counted without the moved
   * item, so it can be removed first and then inserted at this index.
   */
  index: number
}

const ITEM = '[data-tree-item]'
const ACTIONS = '[data-tree-actions]'
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]'

/**
 * A nested list of `TreeItem`s on ui-sdk's Tree. Which items are open lives
 * here rather than in each item, so it survives items remounting and can be
 * controlled, saved, or set from the current route.
 *
 * Follows the WAI-ARIA tree view pattern: each item is a `treeitem` with its
 * level, and the whole tree is one tab stop. Arrow keys move between rows: up
 * and down step through what is visible, right opens a branch or steps into
 * it, left closes it or steps out to its parent, and Home and End jump to the
 * ends. `*` opens every sibling branch, and typing jumps to the next row
 * starting with those letters.
 *
 * With `onMove`, rows gain a leading drag handle for the pointer. From the
 * keyboard, press Space on a row to pick it up, then use the arrow keys.
 */
export function Tree({
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  onMove,
  canMove,
  ref,
  children,
  sx,
  ...props
}: TreeProps) {
  const rootRef = React.useRef<HTMLUListElement | null>(null)
  // ui-sdk types the root as a <div>; it renders the <ul> passed as `render`.
  const setRoot = React.useCallback(
    (node: HTMLElement | null) => {
      const list = node as HTMLUListElement | null
      rootRef.current = list
      if (typeof ref === 'function') ref(list)
      else if (ref) ref.current = list
    },
    [ref],
  )

  const [uncontrolled, setUncontrolled] = React.useState<ReadonlyArray<string>>(
    () => defaultExpanded ?? [],
  )
  const expanded = expandedProp ?? uncontrolled
  const isControlled = expandedProp !== undefined
  const [pinned, registerPinned] = useRegistry()
  const [active, registerActive] = useRegistry()
  const [actions] = React.useState(
    () => new Map<string, (event: Event | undefined) => void>(),
  )

  const setAll = React.useCallback(
    (next: Array<string>) => {
      if (!isControlled) setUncontrolled(next)
      onExpandedChange?.(next)
    },
    [isControlled, onExpandedChange],
  )

  const context = React.useMemo<TreeContextValue>(
    () => ({
      isExpanded: (id) => expanded.includes(id),
      setExpanded: (id, open) => {
        if (expanded.includes(id) === open) return
        setAll(open ? [...expanded, id] : expanded.filter((other) => other !== id))
      },
      registerPinned,
      registerActive,
      registerAction: (id, run) => {
        actions.set(id, run)
        return () => {
          if (actions.get(id) === run) actions.delete(id)
        }
      },
    }),
    [expanded, setAll, registerPinned, registerActive, actions],
  )

  // Row actions are reachable with Tab from the focused row only, so Tab
  // leaves the tree after one row rather than walking every row's buttons.
  const syncActions = React.useCallback(() => {
    const root = rootRef.current
    if (!root) return
    for (const group of root.querySelectorAll<HTMLElement>(ACTIONS)) {
      const item = group.closest<HTMLElement>(ITEM)
      const own = item?.tabIndex === 0 || item?.contains(document.activeElement)
      for (const control of group.querySelectorAll<HTMLElement>(FOCUSABLE)) {
        if (own && control.hasAttribute('data-tree-roving')) {
          control.removeAttribute('tabindex')
          control.removeAttribute('data-tree-roving')
        } else if (!own && control.tabIndex >= 0) {
          control.tabIndex = -1
          control.setAttribute('data-tree-roving', '')
        }
      }
    }
  }, [])
  React.useLayoutEffect(syncActions)

  const renderList = (indicator?: React.ReactNode, dragging?: boolean) => (
    <UiTree
      mode="none"
      expanded={[...new Set([...expanded, ...pinned])]}
      onExpandedChange={(next) =>
        // A pinned item never closes, so it is left out of what is reported.
        setAll(next.filter((id) => !pinned.includes(id)))
      }
      // Pressing a row runs its own action instead: a link opens its branch
      // as it navigates, and a plain row toggles.
      expandOnPress={false}
      current={active[0] ?? null}
      hiddenUntilFound
      onAction={(value, details) => {
        actions.get(value)?.(details.event)
      }}
      render={<ul />}
      {...(props as object)}
      ref={setRoot}
      onFocus={(event: React.FocusEvent<HTMLElement>) => {
        props.onFocus?.(event as React.FocusEvent<HTMLUListElement>)
        syncActions()
      }}
      {...stylex.props(
        styles.list,
        onMove && styles.listDraggable,
        dragging && styles.listDragging,
        sx,
      )}
    >
      {children}
      {indicator}
    </UiTree>
  )

  return (
    <TreeContext value={context}>
      {onMove ? (
        <TreeDrag
          rootRef={rootRef}
          tree={context}
          onMove={onMove}
          canMove={canMove}
        >
          {renderList}
        </TreeDrag>
      ) : (
        renderList()
      )}
    </TreeContext>
  )
}

/* -------------------------------------------------------------------------- */
/* TreeItem                                                                   */
/* -------------------------------------------------------------------------- */

export interface TreeItemProps {
  /** Unique within the tree; identifies the item in `expanded`. */
  id: string
  label: React.ReactNode
  /**
   * Plain-text name, used for typeahead and when announcing a move. Only
   * needed when `label` is not a string.
   */
  textValue?: string
  icon?: React.ReactNode
  /** Shown instead of `icon` while the item is expanded. */
  expandedIcon?: React.ReactNode
  /**
   * Makes the row a link, e.g. `render={<Link to="/docs" />}`. Without it the
   * row opens and closes the item.
   */
  render?: React.ReactElement
  /**
   * Marks the row as the current page. It takes the tree's tab stop first and
   * its ancestors open. See `SidebarItemButton`.
   */
  active?: boolean
  /** Trailing controls, shown on hover or focus. See `SidebarItemActions`. */
  actions?: React.ReactNode
  /**
   * Set to `false` for a parent that always shows its children and has no
   * expand button. @default true
   */
  collapsible?: boolean
  /**
   * Set to `false` to pin the item in place. Only matters in a tree with
   * `onMove`. @default true
   */
  draggable?: boolean
  /**
   * Set to `false` for an item that cannot take children, such as a file.
   * Children it already has can still be reordered. @default true
   */
  droppable?: boolean
  /** Runs when the row is pressed or chosen with Enter. */
  onClick?: (event: Event | undefined) => void
  /** Nested `TreeItem`s. An item with children can be expanded. */
  children?: React.ReactNode
  sx?: StyleXStyles
}

export function TreeItem({
  id,
  label,
  textValue,
  icon,
  expandedIcon,
  render,
  active,
  actions,
  collapsible = true,
  draggable = true,
  droppable = true,
  onClick,
  children,
  sx,
}: TreeItemProps) {
  const tree = useTree()
  const drag = React.use(TreeDragContext)
  const level = React.use(LevelContext)
  const [focusVisible, setFocusVisible] = React.useState(false)

  const hasChildren = React.Children.count(children) > 0
  const expandable = hasChildren && collapsible
  const expanded = hasChildren && (!collapsible || tree.isExpanded(id))
  const name = textValue ?? (typeof label === 'string' ? label : 'item')
  const currentIcon = expanded && expandedIcon != null ? expandedIcon : icon
  const movable = drag != null && draggable

  const { registerPinned, registerActive, registerAction, setExpanded } = tree
  React.useEffect(() => {
    if (hasChildren && !collapsible) return registerPinned(id)
  }, [hasChildren, collapsible, id, registerPinned])
  React.useEffect(() => {
    if (active) return registerActive(id)
  }, [active, id, registerActive])

  const runRef = React.useRef<(event: Event | undefined) => void>(() => {})
  runRef.current = (event) => {
    onClick?.(event)
    if (event?.defaultPrevented && !render) return
    if (expandable) setExpanded(id, render ? true : !expanded)
  }
  React.useEffect(
    () => registerAction(id, (event) => runRef.current(event)),
    [id, registerAction],
  )

  const row = (
    <SidebarItem
      data-tree-row=""
      sx={[
        drag ? styles.indentDraggable(level) : styles.indent(level),
        drag?.droppedId === id && styles.dropped,
        sx,
      ]}
    >
      {drag ? (
        draggable ? (
          <TreeDragHandle id={id} name={name} label={label} icon={currentIcon} />
        ) : (
          // A pinned item keeps the handle's room, so labels still line up.
          <span aria-hidden {...stylex.props(styles.handleSlot)} />
        )
      ) : null}
      {expandable ? (
        // A pointer shortcut only. The item carries `aria-expanded` and opens
        // with the arrow keys, so the indicator takes no focus of its own.
        <UiTreeItemIndicator aria-hidden {...stylex.props(styles.toggle)}>
          {currentIcon != null && (
            <span {...stylex.props(styles.toggleLayer, styles.toggleIcon)}>
              {currentIcon}
            </span>
          )}
          <span
            {...stylex.props(
              styles.toggleLayer,
              styles.chevron,
              currentIcon != null && styles.chevronOverIcon,
              expanded && styles.chevronOpen,
            )}
          >
            <IconChevronRight size={16} aria-hidden />
          </span>
        </UiTreeItemIndicator>
      ) : null}
      <UiTreeItemLabel
        // Focus sits on the item, which holds the row and its children; the
        // row shows the ring for it.
        data-focus-visible={focusVisible ? '' : undefined}
        render={
          <SidebarItemButton
            render={render ?? <span />}
            active={active}
            tabIndex={-1}
            sx={focusVisible && labelStyles.focus}
          />
        }
      >
        {/* Without a toggle the icon sits in the same slot, so labels align. */}
        {!expandable && <SidebarItemIcon>{currentIcon}</SidebarItemIcon>}
        <SidebarItemLabel>{label}</SidebarItemLabel>
      </UiTreeItemLabel>
      {actions != null && (
        <SidebarItemActions data-tree-actions="">{actions}</SidebarItemActions>
      )}
    </SidebarItem>
  )

  return (
    <UiTreeItem
      value={id}
      label={name}
      branch={hasChildren || undefined}
      render={<li />}
      // Read back from the DOM while dragging, to work out where a drop lands.
      data-tree-item={id}
      data-tree-name={name}
      data-tree-droppable={droppable ? undefined : 'false'}
      data-tree-state={expandable ? (expanded ? 'open' : 'closed') : undefined}
      aria-describedby={movable ? drag.instructionsId : undefined}
      onKeyDown={(event: React.KeyboardEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget) return
        if (movable) drag.onItemKeyDown(id, name, event)
      }}
      onFocus={(event: React.FocusEvent<HTMLElement>) => {
        if (event.target === event.currentTarget) {
          setFocusVisible(event.currentTarget.matches(':focus-visible'))
        }
      }}
      onBlur={(event: React.FocusEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget) return
        setFocusVisible(false)
        if (movable) drag.onItemBlur(id)
      }}
      {...stylex.props(
        styles.listItem,
        drag?.draggingId === id && styles.listItemDragging,
      )}
    >
      {row}
      {hasChildren && (
        // Kept in the page while closed so find-in-page can reach and open it.
        // Not animated: dragging reads row positions right after a branch opens.
        <UiTreeGroup render={<ul />} {...stylex.props(styles.list)}>
          <LevelContext value={level + 1}>{children}</LevelContext>
        </UiTreeGroup>
      )}
    </UiTreeItem>
  )
}

/* -------------------------------------------------------------------------- */
/* Drag and drop                                                              */
/* -------------------------------------------------------------------------- */

const INDENT = sizes._8
// The same step in px, for hit-testing a drag against row geometry.
const INDENT_PX = 8 * SCALE
const ROW = '[data-tree-row]'
/** How long the pointer rests on a closed branch before it opens. */
const EXPAND_DELAY = 600
const DROPPED_FLASH = 600

/** One visible row, as read from the DOM when a drag needs it. */
interface Row {
  id: string
  name: string
  el: HTMLElement
  depth: number
  parent: Row | null
  /** Position among its siblings, not counting the dragged item. */
  index: number
  /** Number of children, not counting the dragged item. */
  childCount: number
  /** Showing at least one child row. */
  open: boolean
  /** A branch that is collapsed, and so can be opened by hovering. */
  closed: boolean
  droppable: boolean
}

interface DropTarget {
  parentId: string | null
  index: number
  /** Level the item would land on; sets where the line starts. */
  depth: number
  /** A line between rows, or a ring around the row that would take it. */
  kind: 'line' | 'inside'
  /** Offset from the top of the list. */
  top: number
  height: number
  /** How to describe the spot to a screen reader. */
  relation: 'before' | 'after' | 'inside'
  relativeTo: string
  /** A collapsed branch to open if the pointer stays here. */
  expandId: string | null
}

interface DragState {
  id: string
  name: string
  mode: 'pointer' | 'keyboard'
  target: DropTarget | null
  /** What the pointer carries: the row's label and icon. */
  preview?: { label: React.ReactNode; icon: React.ReactNode }
  /** The tree's `color-scheme`, since the preview renders in `<body>`. */
  scheme?: string
}

function itemsOf(list: Element) {
  return [...list.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.hasAttribute('data-tree-item'),
  )
}

/**
 * Reads the visible rows around the dragged item. The item and everything
 * under it are left out, which is what stops it from being dropped into
 * itself: nothing in its own branch is ever offered as a target.
 */
function readTree(
  root: HTMLElement,
  draggedId: string,
  canMove: ((move: TreeMove) => boolean) | undefined,
) {
  const rows: Array<Row> = []
  const byId = new Map<string, Row>()
  const found: { el: HTMLElement | null; parentId: string | null; index: number } =
    { el: null, parentId: null, index: -1 }

  const walk = (list: Element, parent: Row | null, depth: number) => {
    let index = 0
    for (const li of itemsOf(list)) {
      const id = li.dataset.treeItem ?? ''
      if (id === draggedId) {
        found.el = li
        found.parentId = parent ? parent.id : null
        found.index = index
        continue
      }
      const el = li.querySelector<HTMLElement>(`:scope > ${ROW}`)
      if (!el) continue
      const panel = li.querySelector<HTMLElement>(':scope > ul')
      const shown = panel != null && !panel.hasAttribute('hidden')
      const childCount = panel
        ? itemsOf(panel).filter((kid) => kid.dataset.treeItem !== draggedId)
            .length
        : 0
      const row: Row = {
        id,
        name: li.dataset.treeName ?? id,
        el,
        depth,
        parent,
        index: index++,
        childCount,
        open: shown && childCount > 0,
        closed: li.dataset.treeState === 'closed',
        droppable: li.dataset.treeDroppable !== 'false',
      }
      rows.push(row)
      byId.set(id, row)
      if (shown) walk(panel, row, depth + 1)
    }
  }
  walk(root, null, 0)

  const rootTop = root.getBoundingClientRect().top
  // Rows sit 1px apart; a 2px line is centred on that gap.
  const lineTop = (row: Row, edge: 'before' | 'after') => {
    const box = row.el.getBoundingClientRect()
    return edge === 'before' ? box.top - rootTop - 1.5 : box.bottom - rootTop - 0.5
  }

  const before = (row: Row): DropTarget => ({
    parentId: row.parent ? row.parent.id : null,
    index: row.index,
    depth: row.depth,
    kind: 'line',
    top: lineTop(row, 'before'),
    height: 0,
    relation: 'before',
    relativeTo: row.name,
    expandId: null,
  })

  /**
   * Below an open branch means its first child. Below the last row of a
   * branch there are several answers, one per level between that row and the
   * next; `depth` picks one by walking up to the ancestor on that level.
   */
  const after = (row: Row, depth: number): DropTarget => {
    if (row.open) {
      return {
        parentId: row.id,
        index: 0,
        depth: row.depth + 1,
        kind: 'line',
        top: lineTop(row, 'after'),
        height: 0,
        relation: 'inside',
        relativeTo: row.name,
        expandId: null,
      }
    }
    let ancestor = row
    while (ancestor.depth > depth && ancestor.parent) ancestor = ancestor.parent
    return {
      parentId: ancestor.parent ? ancestor.parent.id : null,
      index: ancestor.index + 1,
      depth: ancestor.depth,
      kind: 'line',
      top: lineTop(row, 'after'),
      height: 0,
      relation: 'after',
      relativeTo: ancestor.name,
      expandId: null,
    }
  }

  const inside = (row: Row): DropTarget => {
    const box = row.el.getBoundingClientRect()
    return {
      parentId: row.id,
      index: row.childCount,
      depth: row.depth + 1,
      kind: 'inside',
      top: box.top - rootTop,
      height: box.height,
      relation: 'inside',
      relativeTo: row.name,
      expandId: row.closed ? row.id : null,
    }
  }

  const isHome = (target: DropTarget) =>
    target.parentId === found.parentId && target.index === found.index

  const isValid = (target: DropTarget) => {
    if (isHome(target)) return false
    // An item that takes no new children still lets its own be reordered.
    if (target.parentId !== null && target.parentId !== found.parentId) {
      if (!byId.get(target.parentId)?.droppable) return false
    }
    return (
      canMove?.({
        id: draggedId,
        parentId: target.parentId,
        index: target.index,
      }) ?? true
    )
  }

  /** The shallowest level a drop below `rows[i]` can land on. */
  const minDepthAfter = (i: number) =>
    Math.min(i + 1 < rows.length ? rows[i + 1].depth : 0, rows[i].depth)

  return {
    rows,
    dragged: found.el,
    before,
    after,
    inside,
    isHome,
    isValid,
    minDepthAfter,
  }
}

type TreeModel = ReturnType<typeof readTree>

/**
 * The drop a pointer position stands for. The top and bottom quarters of a
 * row mean before and after it, the middle means inside it; a row that takes
 * no children is split in half instead. Under the last row of a branch the
 * line could belong to several levels, and sideways position picks one.
 */
function targetAtPoint(
  model: TreeModel,
  root: HTMLElement,
  point: { x: number; y: number },
): DropTarget | null {
  const { rows } = model
  const bounds = root.getBoundingClientRect()
  if (point.x < bounds.left || point.x > bounds.right) return null
  if (point.y < bounds.top - INDENT_PX || point.y > bounds.bottom + INDENT_PX) return null
  if (rows.length === 0) return null

  // Over the dragged item or its own rows: nothing to do.
  if (model.dragged) {
    const own = model.dragged.getBoundingClientRect()
    if (point.y >= own.top && point.y <= own.bottom) return null
  }

  let i = rows.length - 1
  let box = rows[i].el.getBoundingClientRect()
  for (let n = 0; n < rows.length; n++) {
    const candidate = rows[n].el.getBoundingClientRect()
    if (point.y < candidate.bottom + 0.5) {
      i = n
      box = candidate
      break
    }
  }
  const row = rows[i]
  const ratio = (point.y - box.top) / box.height

  const into = model.inside(row)
  const canEnter = row.droppable && model.isValid(into)
  const edge = canEnter
    ? ratio < 0.25
      ? 'before'
      : ratio > 0.75
        ? 'after'
        : 'inside'
    : ratio < 0.5
      ? 'before'
      : 'after'

  if (edge === 'inside') return into

  let target = model.before(row)
  if (edge === 'after') {
    // Below the last row of a branch, sideways position picks the level.
    // Each level's column is centred on the gap between its handle and its
    // toggle, so pointing at either picks that level.
    const rtl = getComputedStyle(root).direction === 'rtl'
    const inset = rtl ? bounds.right - point.x : point.x - bounds.left
    const wanted = Math.floor((inset - 4 * SCALE) / INDENT_PX)
    target = model.after(
      row,
      Math.max(model.minDepthAfter(i), Math.min(wanted, row.depth)),
    )
  }
  return model.isValid(target) ? target : null
}

/**
 * Every place the item can go, top to bottom, for stepping through with the
 * arrow keys. `null` stands for where it already is.
 */
function keyboardTargets(model: TreeModel) {
  const { rows } = model
  const seen = new Set<string>()
  const targets: Array<DropTarget | null> = []
  const add = (target: DropTarget) => {
    const key = JSON.stringify([target.parentId, target.index])
    if (seen.has(key)) return
    seen.add(key)
    if (model.isHome(target)) targets.push(null)
    else if (model.isValid(target)) targets.push(target)
  }

  rows.forEach((row, i) => {
    add(model.before(row))
    if (row.open) {
      add(model.after(row, row.depth))
      return
    }
    if (row.droppable) add(model.inside(row))
    for (let depth = row.depth; depth >= model.minDepthAfter(i); depth--) {
      add(model.after(row, depth))
    }
  })

  if (!targets.includes(null)) targets.unshift(null)
  return targets
}

function sameTarget(a: DropTarget | null, b: DropTarget | null) {
  if (a === null || b === null) return a === b
  return (
    a.parentId === b.parentId &&
    a.index === b.index &&
    a.kind === b.kind &&
    a.depth === b.depth &&
    a.top === b.top &&
    a.height === b.height
  )
}

function describeTarget(target: DropTarget | null) {
  if (!target) return 'Original position'
  const place =
    target.relation === 'before'
      ? 'Before'
      : target.relation === 'after'
        ? 'After'
        : 'Inside'
  return `${place} ${target.relativeTo}, level ${target.depth + 1}`
}

// Carries the preview below and to the right of the pointer rather than on
// top of the handle, so it never covers the line showing where the drop goes.
const besidePointer: Modifier = ({ activatorEvent, activeNodeRect, transform }) => {
  if (!activeNodeRect || !activatorEvent || !('clientX' in activatorEvent)) {
    return transform
  }
  const start = activatorEvent as PointerEvent
  return {
    ...transform,
    x: transform.x + start.clientX - activeNodeRect.left + 12,
    y: transform.y + start.clientY - activeNodeRect.top + 12,
  }
}

// The tree speaks for itself through its own live region, in terms of rows
// and levels, so dnd-kit's generic announcements are switched off.
const silent = () => undefined
const accessibility = {
  announcements: {
    onDragStart: silent,
    onDragOver: silent,
    onDragEnd: silent,
    onDragCancel: silent,
  },
  // Rows describe themselves with the tree's own instructions instead.
  screenReaderInstructions: { draggable: '' },
}

const INSTRUCTIONS =
  'Press Space to move. Then use the up and down arrow keys to choose a place, Space or Enter to drop, Escape to cancel.'

interface TreeDragProps {
  rootRef: React.RefObject<HTMLUListElement | null>
  tree: TreeContextValue
  onMove: (move: TreeMove) => void
  canMove: ((move: TreeMove) => boolean) | undefined
  /** Renders the list, given the drop indicator to put inside it. */
  children: (indicator: React.ReactNode, dragging: boolean) => React.ReactNode
}

/**
 * Everything a rearrangeable tree adds: dnd-kit for the pointer (activation,
 * touch, auto-scroll, the floating preview), a keyboard mode on the handles,
 * and the indicator both share. Rendered only when `onMove` is set.
 */
function TreeDrag({ rootRef, tree, onMove, canMove, children }: TreeDragProps) {
  const contextId = React.useId()
  const [drag, setDragState] = React.useState<DragState | null>(null)
  // Mirrors `drag` for event handlers that run between renders.
  const dragRef = React.useRef<DragState | null>(null)
  const [droppedId, setDroppedId] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState('')
  const [mounted, setMounted] = React.useState(false)

  const pointer = React.useRef({ x: 0, y: 0 })
  const keyboard = React.useRef<{
    targets: Array<DropTarget | null>
    cursor: number
  } | null>(null)
  const flashTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const sensors = useSensors(
    // A few pixels of travel first, so a plain click on the handle is not a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } }),
  )

  const setDrag = (next: DragState | null) => {
    dragRef.current = next
    setDragState(next)
  }

  const setTarget = (target: DropTarget | null) => {
    const current = dragRef.current
    if (!current || sameTarget(current.target, target)) return
    setDrag({ ...current, target })
  }

  const finish = (id: string, target: DropTarget) => {
    onMove({ id, parentId: target.parentId, index: target.index })
    // Open the new parent so the item is visible where it landed.
    if (target.parentId !== null) tree.setExpanded(target.parentId, true)
    setDroppedId(id)
    clearTimeout(flashTimer.current)
    flashTimer.current = setTimeout(() => setDroppedId(null), DROPPED_FLASH)
  }

  const updateFromPointer = () => {
    const root = rootRef.current
    const current = dragRef.current
    if (!root || !current || current.mode !== 'pointer') return
    const model = readTree(root, current.id, canMove)
    setTarget(targetAtPoint(model, root, pointer.current))
  }
  const updateRef = React.useRef(updateFromPointer)
  const expandRef = React.useRef(tree.setExpanded)
  React.useLayoutEffect(() => {
    updateRef.current = updateFromPointer
    expandRef.current = tree.setExpanded
  })

  React.useEffect(() => {
    setMounted(true)
    return () => clearTimeout(flashTimer.current)
  }, [])

  // dnd-kit moves the preview; the drop position is worked out here, from
  // the pointer itself. Scrolling moves rows under a still pointer, so that
  // counts too.
  const pointerDragging = drag?.mode === 'pointer'
  React.useEffect(() => {
    if (!pointerDragging) return
    let frame = 0
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        updateRef.current()
      })
    }
    const onPointerMove = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY }
      schedule()
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('scroll', schedule, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', schedule, true)
    }
  }, [pointerDragging])

  // A branch opening mid-drag shifts the rows; measure again.
  React.useLayoutEffect(() => {
    if (pointerDragging) updateRef.current()
  }, [pointerDragging, tree])

  const expandId = pointerDragging ? (drag.target?.expandId ?? null) : null
  React.useEffect(() => {
    if (expandId === null) return
    const timer = setTimeout(() => expandRef.current(expandId, true), EXPAND_DELAY)
    return () => clearTimeout(timer)
  }, [expandId])

  /* Pointer ---------------------------------------------------------------- */

  const onDragStart = (event: DragStartEvent) => {
    const root = rootRef.current
    const data = event.active.data.current as
      | { name: string; label: React.ReactNode; icon: React.ReactNode }
      | undefined
    const start = event.activatorEvent
    if ('clientX' in start) {
      const { clientX, clientY } = start as PointerEvent
      pointer.current = { x: clientX, y: clientY }
    }
    keyboard.current = null
    setDrag({
      id: String(event.active.id),
      name: data?.name ?? '',
      mode: 'pointer',
      target: null,
      preview: data && { label: data.label, icon: data.icon },
      scheme: root ? getComputedStyle(root).colorScheme : undefined,
    })
  }

  const onDragEnd = () => {
    const current = dragRef.current
    setDrag(null)
    if (current?.target) finish(current.id, current.target)
  }

  /* Keyboard --------------------------------------------------------------- */

  const endKeyboard = (announcement: string) => {
    keyboard.current = null
    setDrag(null)
    setMessage(announcement)
  }

  const onItemKeyDown: TreeDragContextValue['onItemKeyDown'] = (
    id,
    name,
    event,
  ) => {
    const root = rootRef.current
    if (!root || dragRef.current?.mode === 'pointer') return
    const session = keyboard.current

    if (!session) {
      // Enter keeps opening the row or following its link; Space picks it up.
      if (event.key !== ' ' || event.repeat) return
      event.preventDefault()
      const targets = keyboardTargets(readTree(root, id, canMove))
      keyboard.current = { targets, cursor: targets.indexOf(null) }
      setDrag({ id, name, mode: 'keyboard', target: null })
      setMessage(
        targets.length > 1
          ? `Picked up ${name}. Use the up and down arrow keys to choose a place, Enter to drop, Escape to cancel.`
          : `Picked up ${name}. There is nowhere to move it.`,
      )
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const cursor = Math.max(
        0,
        Math.min(session.targets.length - 1, session.cursor + step),
      )
      session.cursor = cursor
      const target = session.targets[cursor]
      setTarget(target)
      setMessage(describeTarget(target))
      // Keep the indicator in view in a long, scrolling tree.
      root
        .querySelector('[data-tree-indicator]')
        ?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      const target = session.targets[session.cursor]
      if (!target) {
        endKeyboard(`${name} was not moved.`)
        return
      }
      endKeyboard(`Moved ${name}. ${describeTarget(target)}.`)
      finish(id, target)
      // Moving to another parent remounts the row; find it again.
      requestAnimationFrame(() => {
        root
          .querySelector<HTMLElement>(`${ITEM}[data-tree-item="${CSS.escape(id)}"]`)
          ?.focus()
      })
    } else if (event.key === 'Escape') {
      event.preventDefault()
      // Not also a signal to close the dialog or popup the tree may sit in.
      event.stopPropagation()
      endKeyboard(`Cancelled. ${name} was not moved.`)
    } else if (event.key === 'Tab') {
      endKeyboard(`Cancelled. ${name} was not moved.`)
    } else if (event.key !== 'Shift') {
      // Anything else would move focus off the row mid-move, or type ahead.
      event.preventDefault()
    }
  }

  const onItemBlur = (id: string) => {
    if (keyboard.current && dragRef.current?.id === id) {
      endKeyboard(`Cancelled. ${dragRef.current.name} was not moved.`)
    }
  }

  const target = drag?.target
  const indicator = target ? (
    <li
      aria-hidden
      data-tree-indicator=""
      {...stylex.props(
        styles.indicator,
        target.kind === 'inside'
          ? styles.indicatorInside(target.top, target.height)
          : styles.indicatorLine(target.top, target.depth),
      )}
    />
  ) : null

  const dragContext: TreeDragContextValue = {
    draggingId: drag ? drag.id : null,
    droppedId,
    instructionsId: `${contextId}-instructions`,
    onItemKeyDown,
    onItemBlur,
  }

  return (
    <TreeDragContext value={dragContext}>
      <DndContext
        // A stable id keeps the described-by ids the same on server and client.
        id={contextId}
        sensors={sensors}
        accessibility={accessibility}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDrag(null)}
      >
        {children(indicator, pointerDragging)}
        {mounted &&
          createPortal(
            <>
              <DragOverlay dropAnimation={null} modifiers={[besidePointer]}>
                {pointerDragging && drag.preview ? (
                  <div
                    {...stylex.props(
                      styles.preview,
                      drag.scheme != null && styles.scheme(drag.scheme),
                    )}
                  >
                    {drag.preview.icon != null && (
                      <span {...stylex.props(styles.previewIcon)}>
                        {drag.preview.icon}
                      </span>
                    )}
                    <span {...stylex.props(styles.previewLabel)}>
                      {drag.preview.label}
                    </span>
                  </div>
                ) : null}
              </DragOverlay>
              <div role="status" aria-live="assertive" {...stylex.props(styles.srOnly)}>
                {message}
              </div>
            </>,
            document.body,
          )}
        {/* Outside the portal so it exists on the first render, server included. */}
        <span hidden id={dragContext.instructionsId}>
          {INSTRUCTIONS}
        </span>
      </DndContext>
    </TreeDragContext>
  )
}

interface TreeDragHandleProps {
  id: string
  name: string
  label: React.ReactNode
  icon: React.ReactNode
}

/**
 * The grip at the start of a row: the only part a pointer drags it by. It is
 * hidden from assistive technology and takes no focus, since the keyboard
 * moves the row itself with Space.
 */
function TreeDragHandle({ id, name, label, icon }: TreeDragHandleProps) {
  // dnd-kit's `attributes` would make the grip a focusable button; only the
  // pointer listeners are wanted.
  const { setNodeRef, listeners } = useDraggable({
    id,
    data: { name, label, icon },
  })

  return (
    <span
      {...listeners}
      ref={setNodeRef}
      aria-hidden
      data-tree-handle=""
      {...stylex.props(styles.handleSlot, styles.handle)}
    >
      <IconGripVertical size={16} aria-hidden />
    </span>
  )
}

/**
 * Applies a `TreeMove` to nested data shaped like `{ id, children? }` and
 * returns the new array, leaving the old one untouched. Use it in `onMove`.
 */
export function moveTreeItem<T extends { id: string; children?: Array<T> }>(
  items: Array<T>,
  move: TreeMove,
): Array<T> {
  let moved: T | undefined
  const remove = (list: Array<T>): Array<T> => {
    const next: Array<T> = []
    for (const item of list) {
      if (item.id === move.id) {
        moved = item
        continue
      }
      const kids = item.children && remove(item.children)
      next.push(kids === item.children ? item : { ...item, children: kids })
    }
    return moved === undefined && next.length === list.length ? list : next
  }
  const without = remove(items)
  const node = moved
  if (node === undefined) return items

  let placed = false
  const place = (list: Array<T>) => {
    placed = true
    const next = [...list]
    next.splice(Math.max(0, Math.min(move.index, next.length)), 0, node)
    return next
  }
  const insert = (list: Array<T>): Array<T> =>
    list.map((item) => {
      if (placed) return item
      if (item.id === move.parentId) {
        return { ...item, children: place(item.children ?? []) }
      }
      if (!item.children) return item
      const kids = insert(item.children)
      return placed ? { ...item, children: kids } : item
    })

  const result = move.parentId === null ? place(without) : insert(without)
  // No such parent, or it sat inside the moved item: leave everything be.
  return placed ? result : items
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// The row that was just dropped fades in from the pressed fill.
// The item holds focus, so the row's label shows the ring for it.
const labelStyles = stylex.create({
  focus: {
    outlineStyle: 'solid',
  },
})

const droppedFlash = stylex.keyframes({
  from: { backgroundColor: colors.bgActive },
})

const styles = stylex.create({
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: borders.hairline,
    minWidth: 0,
    margin: 0,
    padding: 0,
    listStyleType: 'none',
  },
  // Anchors the drop indicator.
  listDraggable: {
    position: 'relative',
  },
  // Rows under a dragged item should not light up as if about to be clicked.
  listDragging: {
    pointerEvents: 'none',
  },
  listItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: borders.hairline,
    minWidth: 0,
    // The row draws the focus ring; around the item it would circle the
    // whole branch.
    outlineStyle: 'none',
  },

  // The item stays where it was until dropped, dimmed along with its branch.
  listItemDragging: {
    opacity: 0.4,
  },
  // A color fade with no movement, so it stays under reduced motion: it is
  // the only sign of where the item landed.
  dropped: {
    animationName: droppedFlash,
    animationDuration: '0.6s',
    animationTimingFunction: motion.easeOutQuad,
  },
  // The handle's own column, ahead of the toggle. The grip is drawn narrower
  // than its 16px box, so the box tucks 2px into the gap that follows and the
  // toggle still sits a clear 2px away from its hover fill.
  handleSlot: {
    flexShrink: 0,
    width: sizes._8,
    height: sizes._10,
    marginInlineEnd: `calc(${sizes._1} * -1)`,
  },
  handle: {
    position: 'relative',
    // Above the row button's stretched hit area.
    zIndex: 1,
    display: 'inline-grid',
    placeItems: 'center',
    borderRadius: radii._2,
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgActive },
    },
    color: {
      default: colors.textQuaternary,
      ':hover': { default: null, [media.hover]: colors.textSecondary },
    },
    cursor: { default: 'grab', ':active': 'grabbing' },
    // Lets a finger drag the handle instead of scrolling the list.
    touchAction: 'none',
    WebkitTapHighlightColor: 'transparent',
    // Shown with the row's other controls: on hover, on keyboard focus, and
    // always on touch screens.
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', sidebarRow)]: 1,
      [stylex.when.ancestor(':has(:focus-visible)', sidebarRow)]: 1,
      [media.noHover]: 1,
    },
    // Appears at once with the row, like the row's own actions; only the
    // grip's color eases.
    transitionProperty: 'color',
    transitionDuration: motion.control,
    // Reaches the full height of the row, so a grab just above or below the
    // grip still lands. Sideways it stops at its box, clear of the toggle.
    '::after': {
      content: '""',
      position: 'absolute',
      insetBlock: `calc(${sizes._2} * -1)`,
      insetInline: 0,
    },
  },
  indicator: {
    position: 'absolute',
    zIndex: 2,
    pointerEvents: 'none',
  },
  // Starts at the level the item would land on, with a ring to mark the end.
  indicatorLine: (top: number, depth: number) => ({
    top,
    insetInlineStart: `calc(${sizes._13} + ${depth} * ${INDENT})`,
    insetInlineEnd: sizes._2,
    height: sizes._1,
    borderRadius: borders.hairline,
    backgroundColor: colors.accent,
    '::before': {
      content: '""',
      position: 'absolute',
      top: `calc(${sizes._1} * -1)`,
      insetInlineStart: `calc(${sizes._3} * -1)`,
      boxSizing: 'border-box',
      width: sizes._3,
      height: sizes._3,
      borderWidth: borders.ring,
      borderStyle: 'solid',
      borderColor: colors.accent,
      borderRadius: radii.full,
    },
  }),
  indicatorInside: (top: number, height: number) => ({
    top,
    height,
    insetInline: 0,
    borderRadius: radii._4,
    backgroundColor: colors.bgHover,
    boxShadow: `inset 0 0 0 2px ${colors.accent}`,
  }),
  preview: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._3,
    width: 'max-content',
    maxWidth: sizes._110,
    height: sizes._14,
    paddingInlineStart: sizes._3,
    paddingInlineEnd: sizes._5,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    borderRadius: radii._4,
    backgroundColor: colors.bgPopover,
    boxShadow: shadows.popover,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    pointerEvents: 'none',
    userSelect: 'none',
  },
  scheme: (value: string) => ({
    colorScheme: value,
  }),
  previewIcon: {
    display: 'inline-flex',
    flexShrink: 0,
    color: colors.textTertiary,
  },
  previewLabel: {
    minWidth: 0,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  },
  srOnly: {
    position: 'fixed',
    width: borders.hairline,
    height: borders.hairline,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
  // Rows stay full width at every depth; only their content steps in.
  indent: (level: number) => ({
    paddingInlineStart: `calc(${sizes._4} + ${level} * ${INDENT})`,
  }),
  // Room for the handle: the toggle lands 12px further in than without one.
  indentDraggable: (level: number) => ({
    paddingInlineStart: `calc(${sizes._1} + ${level} * ${INDENT})`,
  }),
  toggle: {
    position: 'relative',
    // Above the row button's stretched hit area.
    zIndex: 1,
    display: 'inline-grid',
    placeItems: 'center',
    flexShrink: 0,
    width: sizes._10,
    height: sizes._10,
    borderRadius: radii._3,
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgActive },
    },
    color: colors.textTertiary,
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
  },
  toggleLayer: {
    gridArea: '1 / 1',
    display: 'inline-flex',
  },
  // The item's icon and the chevron share one slot. The icon shows at rest;
  // the chevron takes over while the row is hovered or focused by keyboard,
  // and on touch screens, where there is no hover to reveal it.
  toggleIcon: {
    opacity: {
      default: 1,
      [stylex.when.ancestor(':hover', sidebarRow)]: 0,
      [stylex.when.ancestor(':has(:focus-visible)', sidebarRow)]: 0,
      [stylex.when.ancestor(':has([data-focus-visible])', sidebarRow)]: 0,
      [media.noHover]: 0,
    },
  },
  chevron: {
    transitionProperty: 'rotate',
    transitionDuration: {
      default: motion.quick,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  chevronOverIcon: {
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', sidebarRow)]: 1,
      [stylex.when.ancestor(':has(:focus-visible)', sidebarRow)]: 1,
      [stylex.when.ancestor(':has([data-focus-visible])', sidebarRow)]: 1,
      [media.noHover]: 1,
    },
  },
  chevronOpen: {
    rotate: '90deg',
  },
})
