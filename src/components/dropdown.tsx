import * as React from 'react'
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from '@ui-sdk/react/menu'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconCaretRightFilled, IconCheck } from '@tabler/icons-react'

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

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type NodeChildren<Props> = Omit<Props, 'children'> & {
  children?: React.ReactNode
}

/* -------------------------------------------------------------------------- */
/* Root and trigger                                                           */
/* -------------------------------------------------------------------------- */

export type DropdownProps = React.ComponentProps<typeof Menu>

/**
 * A menu of actions or settings behind a trigger. For picking one value
 * from a long list someone may want to search, use a `Select` with
 * `SelectSearch` instead.
 */
export function Dropdown(props: DropdownProps) {
  return <Menu {...props} />
}

/**
 * Opens the menu. Renders a plain `<button>`; pass `render={<Button />}` to
 * use a styled one. Carries `data-open` while its menu is open.
 */
export function DropdownTrigger(props: React.ComponentProps<typeof MenuTrigger>) {
  return <MenuTrigger {...props} />
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export interface DropdownContentProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof MenuContent>>> {
  /**
   * Renders the children as they are, without the padded, scrolling list
   * around them, for a panel that brings its own layout, such as an
   * `EmojiPicker`.
   */
  bare?: boolean
}

function contentProps({
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  bare = false,
  sx,
  children,
  ...props
}: DropdownContentProps) {
  return {
    side,
    align,
    sideOffset,
    collisionPadding,
    ...props,
    ...stylex.props(styles.popup, bare && styles.bare, sx),
    children: bare ? (
      children
    ) : (
      <div {...stylex.props(styles.list)}>{children}</div>
    ),
  }
}

export function DropdownContent(props: DropdownContentProps) {
  return <MenuContent {...contentProps(props)} />
}

/* -------------------------------------------------------------------------- */
/* Items                                                                      */
/* -------------------------------------------------------------------------- */

interface ItemSlots {
  /** Icon shown before the label, tinted quieter than the label. */
  icon?: React.ReactNode
  /** @default 'default' */
  variant?: 'default' | 'danger'
}

/** Use plain-text children as the typeahead label so shortcuts are not matched. */
function textLabel(label: string | undefined, children: React.ReactNode) {
  return label ?? (typeof children === 'string' ? children : undefined)
}

function ItemBody({
  icon,
  children,
  trailing,
}: {
  icon?: React.ReactNode
  children: React.ReactNode
  trailing?: React.ReactNode
}) {
  return (
    <>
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
      {trailing}
    </>
  )
}

export interface DropdownItemProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof MenuItem>>>,
    ItemSlots {}

export function DropdownItem({
  icon,
  variant = 'default',
  label,
  sx,
  children,
  ...props
}: DropdownItemProps) {
  return (
    <MenuItem
      label={textLabel(label, children)}
      destructive={variant === 'danger' || undefined}
      {...props}
      {...stylex.props(
        styles.item,
        variant === 'danger' && styles.itemDanger,
        sx,
      )}
    >
      <ItemBody icon={icon}>{children}</ItemBody>
    </MenuItem>
  )
}

export interface DropdownLinkItemProps
  extends Omit<DropdownItemProps, 'variant'> {
  href?: string
}

/**
 * A link. An `<a>` by default; pass `render={<Link to="…" />}` for a router
 * link. Closes the menu when followed, because the page behind it is about
 * to change.
 */
export function DropdownLinkItem({
  href,
  render,
  sx,
  ...props
}: DropdownLinkItemProps) {
  return (
    <DropdownItem
      render={render ?? <a href={href} />}
      sx={[styles.linkItem, sx]}
      {...props}
    />
  )
}

export interface DropdownCheckboxItemProps
  extends WithSx<
      NodeChildren<
        Omit<React.ComponentProps<typeof MenuCheckboxItem>, 'value'>
      >
    >,
    Pick<ItemSlots, 'icon'> {
  /** Identifies the item in the menu's `onCheckedChange`. */
  value?: string
}

/** Toggles independently and keeps the menu open. */
export function DropdownCheckboxItem({
  icon,
  label,
  value,
  sx,
  children,
  ...props
}: DropdownCheckboxItemProps) {
  const id = React.useId()
  return (
    <MenuCheckboxItem
      value={value ?? id}
      label={textLabel(label, children)}
      {...props}
      {...stylex.props(styles.item, sx)}
    >
      <ItemBody
        icon={icon}
        trailing={
          <span {...stylex.props(styles.indicator)}>
            <MenuItemIndicator {...stylex.props(styles.indicatorMark)}>
              <IconCheck size={16} aria-hidden />
            </MenuItemIndicator>
          </span>
        }
      >
        {children}
      </ItemBody>
    </MenuCheckboxItem>
  )
}

export function DropdownRadioGroup<T extends string = string>({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof MenuRadioGroup<T>>>) {
  return <MenuRadioGroup<T> {...props} {...stylex.props(sx)} />
}

export interface DropdownRadioItemProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof MenuRadioItem>>>,
    Pick<ItemSlots, 'icon'> {}

/** One choice in a `DropdownRadioGroup`. */
export function DropdownRadioItem({
  icon,
  label,
  sx,
  children,
  ...props
}: DropdownRadioItemProps) {
  return (
    <MenuRadioItem
      label={textLabel(label, children)}
      {...props}
      {...stylex.props(styles.item, sx)}
    >
      <ItemBody
        icon={icon}
        trailing={
          <span {...stylex.props(styles.indicator)}>
            <MenuItemIndicator {...stylex.props(styles.indicatorMark)}>
              <IconCheck size={16} aria-hidden />
            </MenuItemIndicator>
          </span>
        }
      >
        {children}
      </ItemBody>
    </MenuRadioItem>
  )
}

/* -------------------------------------------------------------------------- */
/* Structure                                                                  */
/* -------------------------------------------------------------------------- */

export function DropdownGroup({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof MenuGroup>>) {
  return <MenuGroup {...props} {...stylex.props(sx)} />
}

/** Heading for a `DropdownGroup` or `DropdownRadioGroup`. */
export function DropdownLabel({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof MenuGroupLabel>>) {
  return <MenuGroupLabel {...props} {...stylex.props(styles.groupLabel, sx)} />
}

export function DropdownSeparator({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof MenuSeparator>>) {
  return <MenuSeparator {...props} {...stylex.props(styles.separator, sx)} />
}

/**
 * Hint aligned to the end of an item. Put `Kbd`s inside for a shortcut, or
 * plain text for anything else, such as a time.
 */
export function DropdownShortcut({
  sx,
  ...props
}: WithSx<React.ComponentProps<'span'>>) {
  // A <span>, not a <kbd>: the Kbds inside carry the semantics, and a hint
  // that is not a key (a time, a count) should not be marked up as one.
  return <span {...props} {...stylex.props(styles.shortcut, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Submenu                                                                    */
/* -------------------------------------------------------------------------- */

export type DropdownSubProps = React.ComponentProps<typeof MenuSub>

export function DropdownSub(props: DropdownSubProps) {
  return <MenuSub {...props} />
}

export interface DropdownSubTriggerProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof MenuSubTrigger>>>,
    Pick<ItemSlots, 'icon'> {}

export function DropdownSubTrigger({
  icon,
  sx,
  children,
  ...props
}: DropdownSubTriggerProps) {
  return (
    <MenuSubTrigger
      {...props}
      {...stylex.props(styles.item, styles.subTrigger, sx)}
    >
      <ItemBody
        icon={icon}
        trailing={
          <span {...stylex.props(styles.subArrow)}>
            <IconCaretRightFilled size={12} aria-hidden />
          </span>
        }
      >
        {children}
      </ItemBody>
    </MenuSubTrigger>
  )
}

export function DropdownSubContent({
  side,
  align = 'start',
  // Leaves a small gap and lines the first item up with the trigger row.
  sideOffset = 10,
  alignOffset = -6,
  ...props
}: DropdownContentProps) {
  return (
    <MenuSubContent
      {...contentProps({
        side: side ?? 'end',
        align,
        sideOffset,
        alignOffset,
        ...props,
      })}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Popup radius 12, highlight inset 6 and highlight radius 8: the popup
// family's values, shared with Select and Command.
const LIST_PADDING = sizes._3

const styles = stylex.create({
  popup: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: sizes._100,
    maxWidth: `min(${sizes._160}, var(--available-width))`,
    maxHeight: `min(${sizes._200}, var(--available-height))`,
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
    outlineStyle: 'none',
    transformOrigin: 'var(--transform-origin)',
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
    transitionProperty: 'opacity, transform',
    transitionDuration: {
      default: '0.12s',
      '[data-ending-style]': motion.quick,
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  // A panel sizes itself; the menu's width and height limits would clip it.
  bare: {
    minWidth: 0,
    maxWidth: 'var(--available-width)',
    maxHeight: 'var(--available-height)',
  },
  list: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minHeight: 0,
    padding: LIST_PADDING,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    outlineStyle: 'none',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    minHeight: controls.heightMd,
    paddingInlineStart: sizes._4,
    paddingInlineEnd: sizes._6,
    borderRadius: radii._4,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.tight,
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
    // Items rendered as links show the pointer.
    cursor: { default: 'default', '[href]': 'pointer' },
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  },
  // redInk: the `red` fill is too light to read as 14px text on white.
  itemDanger: {
    color: colors.redInk,
  },
  linkItem: {
    textDecoration: 'none',
  },
  subTrigger: {
    color: {
      default: colors.textSecondary,
      '[data-highlighted]': colors.textPrimary,
      '[data-open]': colors.textPrimary,
    },
    backgroundColor: {
      default: 'transparent',
      '[data-highlighted]': colors.bgHover,
      '[data-open]': colors.bgHover,
    },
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
  indicator: {
    display: 'inline-flex',
    flexShrink: 0,
    width: controls.iconSize,
    height: controls.iconSize,
    color: colors.textSecondary,
  },
  indicatorMark: {
    display: 'inline-flex',
  },
  subArrow: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: sizes._6,
    color: colors.textQuaternary,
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
  groupLabel: {
    paddingInline: sizes._4,
    paddingBlock: sizes._3,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    color: colors.textTertiary,
    userSelect: 'none',
  },
  // Drawn as a border so the line stays crisp; a 1px-tall box can blur.
  separator: {
    height: 0,
    marginBlock: sizes._3,
    marginInline: `calc(${LIST_PADDING} * -1)`,
    borderWidth: 0,
    borderTopWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
  },
})
