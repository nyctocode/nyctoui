import type * as React from 'react'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconChevronRight, IconDots } from '@tabler/icons-react'

import {
  Dropdown,
  DropdownContent,
  DropdownTrigger,
} from './dropdown'
import type { DropdownContentProps } from './dropdown'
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
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/* -------------------------------------------------------------------------- */
/* Root and items                                                             */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbsProps extends WithSx<React.ComponentProps<'ol'>> {
  /** Names the landmark for screen readers. @default 'Breadcrumb' */
  'aria-label'?: string
}

/**
 * The trail: a `<nav>` landmark holding an ordered list. Children are
 * `BreadcrumbItem`s with a `BreadcrumbSeparator` between each pair.
 */
export function Breadcrumbs({
  'aria-label': ariaLabel = 'Breadcrumb',
  sx,
  ...props
}: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel} {...stylex.props(styles.nav)}>
      <ol {...props} {...stylex.props(styles.list, sx)} />
    </nav>
  )
}

/** One step of the trail. Holds a link, the current page or an ellipsis. */
export function BreadcrumbItem({
  sx,
  ...props
}: WithSx<React.ComponentProps<'li'>>) {
  return <li {...props} {...stylex.props(styles.item, sx)} />
}

interface CrumbSlots {
  /** Icon shown before the label, e.g. a team or project icon. */
  icon?: React.ReactNode
}

function CrumbBody({
  icon,
  children,
}: CrumbSlots & { children: React.ReactNode }) {
  return (
    <>
      {icon != null && (
        <span aria-hidden {...stylex.props(styles.icon)}>
          {icon}
        </span>
      )}
      <span {...stylex.props(styles.label)}>{children}</span>
    </>
  )
}

export interface BreadcrumbLinkProps
  extends WithSx<Omit<PartProps<'a'>, 'children'>>,
    CrumbSlots {
  children?: React.ReactNode
}

/**
 * A step the user can go back to. An `<a>` by default; pass
 * `render={<Link to="…" />}` for a router link.
 */
export function BreadcrumbLink({
  icon,
  render,
  sx,
  children,
  ...props
}: BreadcrumbLinkProps) {
  return renderElement('a', {
      ...props,
      children: <CrumbBody icon={icon}>{children}</CrumbBody>,
      ...stylex.props(styles.crumb, styles.link, sx),
    }, render)
}

export interface BreadcrumbPageProps
  extends WithSx<React.ComponentProps<'span'>>,
    CrumbSlots {}

/** The current page: the last step, not a link. */
export function BreadcrumbPage({
  icon,
  sx,
  children,
  ...props
}: BreadcrumbPageProps) {
  return (
    <span
      aria-current="page"
      {...props}
      {...stylex.props(styles.crumb, styles.page, sx)}
    >
      <CrumbBody icon={icon}>{children}</CrumbBody>
    </span>
  )
}

/**
 * Sits between two items. Draws a chevron unless given children. Hidden from
 * screen readers, which announce the list structure instead.
 */
export function BreadcrumbSeparator({
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<'li'>>) {
  return (
    <li
      role="presentation"
      aria-hidden
      {...props}
      {...stylex.props(styles.separator, sx)}
    >
      {children ?? <IconChevronRight size={14} />}
    </li>
  )
}

/* -------------------------------------------------------------------------- */
/* Collapsed steps                                                            */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbEllipsisProps
  extends WithSx<React.ComponentProps<typeof DropdownTrigger>>,
    Pick<DropdownContentProps, 'align' | 'side'> {
  /**
   * Names the button for screen readers.
   * @default 'Show hidden pages'
   */
  'aria-label'?: string
  /** The hidden steps, usually `DropdownLinkItem`s. */
  children: React.ReactNode
}

/**
 * Stands in for steps that do not fit. A `…` button that opens a dropdown;
 * put the hidden steps inside as `DropdownLinkItem`s, in trail order.
 */
export function BreadcrumbEllipsis({
  'aria-label': ariaLabel = 'Show hidden pages',
  align = 'start',
  side,
  sx,
  children,
  ...props
}: BreadcrumbEllipsisProps) {
  return (
    <Dropdown>
      <DropdownTrigger
        aria-label={ariaLabel}
        {...props}
        {...stylex.props(styles.crumb, styles.link, styles.ellipsis, sx)}
      >
        <IconDots size={16} aria-hidden />
      </DropdownTrigger>
      <DropdownContent align={align} side={side}>
        {children}
      </DropdownContent>
    </Dropdown>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Crumbs pull in by their padding so the first label lines up with the text
// around the trail, such as a page title in the same header.
const CRUMB_PADDING = sizes._3

const styles = stylex.create({
  nav: {
    minWidth: 0,
  },
  list: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._1,
    minWidth: 0,
    marginBlock: 0,
    marginInline: `calc(${CRUMB_PADDING} * -1)`,
    padding: 0,
    listStyle: 'none',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.none,
    color: colors.textTertiary,
  },
  // Items shrink so a long trail truncates its labels instead of overflowing.
  // Ancestors give way first; the current page keeps its width until they
  // are down to their minimum. The page's factor stays at 1: a factor below
  // 1 would only absorb that fraction of the overflow once it shrinks alone.
  item: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: { default: 100, ':has([aria-current="page"])': 1 },
    // A squeezed link keeps a few characters, so it is still recognisable.
    // The minimum is the smaller of 6ch and the link itself: a plain
    // `min-width: 6ch` would pad short links with empty space. Browsers
    // without calc-size() fall back to 0 and let links shrink fully.
    // The ellipsis button never shrinks.
    minWidth: {
      default: 0,
      ':has(> a)': stylex.firstThatWorks(
        'calc-size(max-content, min(size, 6ch))',
        '0',
      ),
      ':has(> button)': 'auto',
    },
  },
  crumb: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._3,
    minWidth: 0,
    height: controls.heightSm,
    margin: 0,
    paddingInline: CRUMB_PADDING,
    borderWidth: 0,
    borderRadius: radii._3,
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontWeight: fontWeights.normal,
    lineHeight: 'inherit',
    whiteSpace: 'nowrap',
  },
  link: {
    color: {
      default: colors.textSecondary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
      '[data-open]': colors.textPrimary,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgHover },
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
      '[data-open]': colors.bgHover,
    },
    textDecoration: 'none',
    // The current page renders without an href and keeps the default cursor.
    cursor: { default: 'default', '[href]': 'pointer' },
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: 0,
    transitionProperty: 'background-color, color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  page: {
    color: colors.textPrimary,
    fontWeight: fontWeights.medium,
  },
  ellipsis: {
    justifyContent: 'center',
    flexShrink: 0,
    width: controls.heightSm,
    paddingInline: 0,
  },
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: controls.iconSize,
    height: controls.iconSize,
  },
  label: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  // A notch smaller than the 16px icon size, so the chevron reads as
  // punctuation between labels rather than as a control.
  separator: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    color: colors.textQuaternary,
  },
})
