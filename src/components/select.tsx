import * as React from 'react'
import {
  Select as UiSelect,
  SelectContent as UiSelectContent,
  SelectEmpty as UiSelectEmpty,
  SelectGroup as UiSelectGroup,
  SelectGroupLabel as UiSelectGroupLabel,
  SelectInput as UiSelectInput,
  SelectItem as UiSelectItem,
  SelectItemIndicator as UiSelectItemIndicator,
  SelectItemText as UiSelectItemText,
  SelectList as UiSelectList,
  SelectSeparator as UiSelectSeparator,
  SelectTrigger as UiSelectTrigger,
  SelectValue as UiSelectValue,
} from '@ui-sdk/react/select'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconCheck, IconChevronDown } from '@tabler/icons-react'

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

export type SelectSize = 'sm' | 'md' | 'lg'

/* -------------------------------------------------------------------------- */
/* Root, trigger and value                                                    */
/* -------------------------------------------------------------------------- */

export type SelectProps<
  Value = string,
  Multiple extends boolean | undefined = false,
> = Omit<React.ComponentProps<typeof UiSelect<Value, Multiple>>, 'items'> & {
  /**
   * Labels by value, so `SelectValue` can show the selected label before the
   * list has ever opened.
   */
  items?: Record<string, React.ReactNode>
}

/**
 * Picks one value from a list. Pass `items` (a value-to-label map) so
 * `SelectValue` can show the selected label.
 */
export function Select<
  Value = string,
  Multiple extends boolean | undefined = false,
>({ items, itemToLabel, ...props }: SelectProps<Value, Multiple>) {
  const label =
    itemToLabel ??
    (items &&
      ((value: Value) => {
        const text = items[String(value)]
        return typeof text === 'string' ? text : String(value)
      }))
  const rootProps = { ...props, itemToLabel: label } as React.ComponentProps<
    typeof UiSelect<Value, Multiple>
  >
  return <UiSelect<Value, Multiple> {...rootProps} />
}

export interface SelectTriggerProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof UiSelectTrigger>>> {
  /** Control height; matches `Button` and `Input` sizes. @default 'md' */
  size?: SelectSize
}

/** The closed control. Put a `SelectValue` inside; the chevron is built in. */
export function SelectTrigger({
  size = 'md',
  sx,
  children,
  ...props
}: SelectTriggerProps) {
  return (
    <UiSelectTrigger
      {...props}
      {...stylex.props(styles.trigger, triggerSizes[size], sx)}
    >
      {children}
      <span aria-hidden {...stylex.props(styles.chevron)}>
        <IconChevronDown size={16} />
      </span>
    </UiSelectTrigger>
  )
}

/** Shows the selected item's label, or `placeholder` when nothing is chosen. */
export function SelectValue({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiSelectValue>>) {
  return <UiSelectValue {...props} {...stylex.props(styles.value, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export interface SelectContentProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof UiSelectContent>>> {
  /**
   * Leaves the children as they are, for a list with a `SelectSearch`: put
   * the search first, then a `SelectEmpty` and a `SelectList` of items.
   */
  searchable?: boolean
}

/**
 * The list of options. By default it opens over the trigger with the selected
 * option in place; set `alignItemWithTrigger={false}` to drop it below like
 * a menu.
 */
export function SelectContent({
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  alignItemWithTrigger = true,
  searchable = false,
  sx,
  children,
  ...props
}: SelectContentProps) {
  return (
    <UiSelectContent
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      // A search field sits above the list, so the list can't line up with the
      // trigger; it opens below instead.
      alignItemWithTrigger={searchable ? false : alignItemWithTrigger}
      {...props}
      {...stylex.props(styles.popup, sx)}
    >
      {searchable ? children : <SelectList>{children}</SelectList>}
    </UiSelectContent>
  )
}

/** The scrolling list of items, under a `SelectSearch`. */
export function SelectList({
  sx,
  ...props
}: WithSx<NodeChildren<React.ComponentProps<typeof UiSelectList>>>) {
  return <UiSelectList {...props} {...stylex.props(styles.list, sx)} />
}

/**
 * A search field at the top of a `searchable` list. Typing narrows the items
 * while arrow keys keep moving the highlight. Named 'Search' unless given an
 * `aria-label`; a more specific one ("Search statuses") is better.
 */
export function SelectSearch({
  placeholder = 'Search…',
  'aria-label': ariaLabel = 'Search',
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiSelectInput>>) {
  return (
    <UiSelectInput
      placeholder={placeholder}
      // A placeholder is not a name; without this the field has none.
      aria-label={props['aria-labelledby'] ? undefined : ariaLabel}
      {...props}
      {...stylex.props(styles.search, sx)}
    />
  )
}

/** Shown when the search matches nothing. */
export function SelectEmpty({
  sx,
  ...props
}: WithSx<NodeChildren<React.ComponentProps<typeof UiSelectEmpty>>>) {
  return <UiSelectEmpty {...props} {...stylex.props(styles.empty, sx)} />
}

export interface SelectItemProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof UiSelectItem>>> {
  /** Icon shown before the label. */
  icon?: React.ReactNode
}

export function SelectItem({
  icon,
  label,
  sx,
  children,
  ...props
}: SelectItemProps) {
  return (
    <UiSelectItem
      label={label ?? (typeof children === 'string' ? children : undefined)}
      {...props}
      {...stylex.props(styles.item, sx)}
    >
      {icon != null && <span {...stylex.props(styles.icon)}>{icon}</span>}
      <UiSelectItemText {...stylex.props(styles.itemText)}>
        {typeof children === 'string'
          ? (state) =>
              state.segments.map((segment, index) =>
                segment.match ? (
                  <span key={index} {...stylex.props(styles.match)}>
                    {segment.text}
                  </span>
                ) : (
                  segment.text
                ),
              )
          : children}
      </UiSelectItemText>
      <span {...stylex.props(styles.indicator)}>
        <UiSelectItemIndicator {...stylex.props(styles.indicatorMark)}>
          <IconCheck size={16} aria-hidden />
        </UiSelectItemIndicator>
      </span>
    </UiSelectItem>
  )
}

export function SelectGroup({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiSelectGroup>>) {
  return <UiSelectGroup {...props} {...stylex.props(sx)} />
}

/** Heading for a `SelectGroup`. */
export function SelectLabel({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiSelectGroupLabel>>) {
  return (
    <UiSelectGroupLabel {...props} {...stylex.props(styles.groupLabel, sx)} />
  )
}

export function SelectSeparator({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiSelectSeparator>>) {
  return (
    <UiSelectSeparator {...props} {...stylex.props(styles.separator, sx)} />
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const LIST_PADDING = sizes._2

const styles = stylex.create({
  // Borderless tinted fill with a soft 8px corner, unlike the pill buttons.
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: sizes._2,
    minWidth: 0,
    margin: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: 'transparent',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.none,
    color: colors.textSecondary,
    backgroundColor: {
      default: colors.bgTint,
      ':hover': { default: null, [media.hover]: colors.bgTintHover },
      '[data-open]': colors.bgTintHover,
    },
    userSelect: 'none',
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: borders.ring,
    opacity: { default: 1, '[data-disabled]': 0.5 },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    transitionProperty: 'background-color, border-color, color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  value: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minWidth: 0,
    overflow: 'hidden',
    textAlign: 'start',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    // Room for descenders that `line-height: 1` would clip with overflow hidden.
    lineHeight: lineHeights.snug,
    color: { default: 'inherit', '[data-placeholder]': colors.textTertiary },
  },
  chevron: {
    display: 'inline-flex',
    flexShrink: 0,
    color: colors.textTertiary,
  },
  popup: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 'var(--anchor-width)',
    maxWidth: `min(${sizes._160}, var(--available-width))`,
    // ui-sdk sets --available-height on the popup only (it doesn't inherit),
    // so the cap lives here and the list shrinks and scrolls inside it.
    maxHeight: `min(${sizes._200}, var(--available-height))`,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    // Item radius + list padding keeps the corners concentric.
    borderRadius: radii._6,
    backgroundColor: colors.bgPopover,
    backgroundClip: 'padding-box',
    boxShadow: shadows.popover,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    overflow: 'hidden',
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
  list: {
    position: 'relative',
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    padding: LIST_PADDING,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    scrollPaddingBlock: LIST_PADDING,
    outlineStyle: 'none',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    minHeight: controls.heightMd,
    paddingInline: sizes._4,
    borderRadius: radii._4,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.tight,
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
  // A search match reads a step stronger than the rest of the label, not
  // highlighted, so the list stays quiet while typing.
  match: {
    color: colors.textPrimary,
    fontWeight: fontWeights.medium,
  },
  itemText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minWidth: 0,
    // Long labels end in an ellipsis inside the popup's max width, as the
    // trigger's value does.
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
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
  indicator: {
    display: 'inline-flex',
    flexShrink: 0,
    width: controls.iconSize,
    height: controls.iconSize,
    marginInlineStart: sizes._4,
    color: colors.textSecondary,
  },
  indicatorMark: {
    display: 'inline-flex',
  },
  groupLabel: {
    paddingInline: sizes._4,
    paddingBlock: sizes._3,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    color: colors.textTertiary,
    userSelect: 'none',
  },
  // Lines the caret up with the item icons below.
  search: {
    flexShrink: 0,
    width: '100%',
    height: sizes._18,
    margin: 0,
    paddingInline: sizes._6,
    borderWidth: 0,
    borderBottomWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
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
  empty: {
    display: { default: 'none', '[data-empty]': 'block' },
    paddingInline: sizes._6,
    paddingBlock: sizes._5,
    fontSize: fontSizes.small,
    color: colors.textTertiary,
  },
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

const triggerSizes = stylex.create({
  sm: {
    height: controls.heightSm,
    paddingInlineStart: sizes._4,
    paddingInlineEnd: sizes._2,
    borderRadius: radii._3,
    fontSize: fontSizes.mini,
  },
  md: {
    height: controls.heightMd,
    paddingInlineStart: sizes._5,
    paddingInlineEnd: sizes._3,
    borderRadius: radii._4,
    fontSize: fontSizes.small,
  },
  lg: {
    height: controls.heightLg,
    paddingInlineStart: sizes._6,
    paddingInlineEnd: sizes._4,
    borderRadius: radii._4,
    fontSize: fontSizes.regular,
  },
})
