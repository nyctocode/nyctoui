import * as stylex from '@stylexjs/stylex'

/**
 * Marks a sidebar row so its parts (actions, tree toggle, label) can react to
 * the row being hovered or focused. A named marker keeps this from firing
 * when some unrelated ancestor, such as a card, is hovered.
 */
export const sidebarRow = stylex.defineMarker()

/**
 * Marks a collapsible trigger so its chevron can turn when the trigger
 * carries `data-open`.
 */
export const collapsibleTrigger = stylex.defineMarker()

/**
 * Marks a toast so its close button can show while the toast is hovered or
 * holds focus.
 */
export const toastRoot = stylex.defineMarker()

/**
 * Marks a scroll area root so its content can widen to fit only when the
 * area has a horizontal scrollbar.
 */
export const scrollAreaRoot = stylex.defineMarker()

/**
 * Marks a table row so its cells can take the row's hover and selected
 * backgrounds, and so `TableActions` can show while the row is hovered.
 */
export const tableRow = stylex.defineMarker()

/**
 * Marks the table's scroll area so pinned cells can show an edge shadow only
 * while content has scrolled underneath them.
 */
export const tableViewport = stylex.defineMarker()

/**
 * Marks a calendar day so a hint under the date can take the day's color
 * when the day is filled as selected.
 */
export const calendarDay = stylex.defineMarker()

/**
 * Marks a sidebar layout so its panels can animate their size only while
 * the trigger collapses or expands the sidebar, never during a drag.
 */
export const sidebarLayoutRoot = stylex.defineMarker()

/**
 * Marks the sidebar layout's scrolling page, so its sticky header and footer
 * can draw their hairline only while content scrolls under them.
 */
export const sidebarLayoutMain = stylex.defineMarker()

/**
 * Marks the logo, or a link around it, so the logo opens from NUI to NYCTOUI
 * while it is hovered or holds keyboard focus.
 */
export const logoRoot = stylex.defineMarker()

/**
 * Marks an attachment card so its preview and meta can turn red while the
 * card's `data-status` is `error`.
 */
export const attachmentRoot = stylex.defineMarker()

/**
 * Marks a file upload drop zone so a trigger inside it can keep some room
 * from the text above, while a trigger on its own sits flush.
 */
export const fileUploadDropzone = stylex.defineMarker()

/**
 * Marks an accordion trigger so its chevron can turn when the trigger
 * carries `data-open`.
 */
export const accordionTrigger = stylex.defineMarker()
