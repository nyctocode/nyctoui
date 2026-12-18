import * as React from 'react'
import {
  Combobox as UiCombobox,
  ComboboxChip as UiComboboxChip,
  ComboboxChipRemove as UiComboboxChipRemove,
  ComboboxChips as UiComboboxChips,
  ComboboxContent as UiComboboxContent,
  ComboboxEmpty as UiComboboxEmpty,
  ComboboxInput as UiComboboxInput,
  ComboboxItem as UiComboboxItem,
  ComboboxItemIndicator as UiComboboxItemIndicator,
  ComboboxList as UiComboboxList,
  ComboboxValue as UiComboboxValue,
  createComboboxController,
} from '@ui-sdk/react/combobox'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconCheck, IconX } from '@tabler/icons-react'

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

export type TagInputSize = 'sm' | 'md' | 'lg'

type Controller = ReturnType<typeof createComboboxController<string, true>>

interface TagInputContextValue {
  controller: Controller
  /** Adds each tag that isn't there yet, in order, and clears the input. */
  add: (tags: ReadonlyArray<string>) => void
  delimiters: ReadonlyArray<string>
}

const TagInputContext = React.createContext<TagInputContextValue | null>(null)

function useTagInput(part: string) {
  const context = React.use(TagInputContext)
  if (!context) throw new Error(`${part} must be placed inside a TagInput`)
  return context
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

type UiComboboxProps = React.ComponentProps<typeof UiCombobox<string, true>>

export interface TagInputProps
  extends Omit<
    UiComboboxProps,
    | 'multiple'
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
    | 'controller'
    | 'allowCustomValue'
  > {
  /** The tags. Pass it to control the input. */
  value?: Array<string>
  /** The tags at first, when uncontrolled. A form reset returns to them. */
  defaultValue?: Array<string>
  /** Runs when a tag is added or removed, with every tag. */
  onValueChange?: UiComboboxProps['onValueChange']
  /**
   * Keys that turn the typed text into a tag, as Enter does. Pasted text is
   * split on them too. @default [',']
   */
  delimiters?: ReadonlyArray<string>
}

/**
 * Collects free-form tags, such as labels or email addresses. Typing and
 * Enter, or a delimiter, adds a tag; Backspace in the empty input removes the
 * last one, and the arrow keys move between them. Holds a `TagInputField`,
 * and optionally a `TagInputContent` of suggestions.
 *
 * Built on ui-sdk’s Combobox with `multiple` and `allowCustomValue`, so it
 * takes the same props for forms (`name`, `required`), limits
 * (`maxSelected`) and filtering.
 */
export function TagInput({
  delimiters = [','],
  defaultValue = [],
  ...props
}: TagInputProps) {
  const [controller] = React.useState(() =>
    createComboboxController<string, true>(),
  )

  const context = React.useMemo<TagInputContextValue>(
    () => ({
      controller,
      delimiters,
      add(tags) {
        const current = controller.getValue()
        const next = [...current]
        for (const raw of tags) {
          const tag = raw.trim()
          if (tag && !next.includes(tag)) next.push(tag)
        }
        if (next.length !== current.length) controller.setValue(next)
        controller.setQuery('')
      },
    }),
    [controller, delimiters],
  )

  return (
    <TagInputContext value={context}>
      <UiCombobox<string, true>
        multiple
        allowCustomValue
        defaultValue={defaultValue}
        controller={controller}
        {...props}
      />
    </TagInputContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Field                                                                      */
/* -------------------------------------------------------------------------- */

export interface TagInputFieldProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof UiComboboxChips>>> {
  /** Control height for one row of tags; matches `Input` sizes. @default 'md' */
  size?: TagInputSize
  /** Hint shown in the input. */
  placeholder?: string
  /** Props for the text input after the tags, such as `aria-label` or `id`. */
  inputProps?: WithSx<React.ComponentProps<typeof UiComboboxInput>>
}

/**
 * The box that holds the tags and the text input, and wraps onto more rows as
 * tags are added. Name it with a `Field` label or `inputProps.aria-label`.
 */
export function TagInputField({
  size = 'md',
  placeholder,
  inputProps,
  onPointerDown,
  sx,
  children,
  ...props
}: TagInputFieldProps) {
  const { add, controller, delimiters } = useTagInput('TagInputField')
  const { sx: inputSx, onKeyDown, onPaste, ...restInput } = inputProps ?? {}

  return (
    <UiComboboxChips
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.defaultPrevented) return
        // Pressing the padding focuses the input, as in `InputGroup`.
        const target = event.target as HTMLElement
        if (target.closest('input, button')) return
        event.preventDefault()
        controller.focus()
      }}
      {...stylex.props(styles.field, fieldSizes[size], sx)}
    >
      <UiComboboxValue>
        {(state) =>
          (state.value as Array<string>).map((value, index) => (
            <TagInputTag key={value} value={value} size={size}>
              {state.labels[index] ?? value}
            </TagInputTag>
          ))
        }
      </UiComboboxValue>
      {children}
      <UiComboboxInput
        placeholder={placeholder}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          if (!delimiters.includes(event.key)) return
          event.preventDefault()
          add(splitOn(event.currentTarget.value, delimiters))
        }}
        onPaste={(event) => {
          onPaste?.(event)
          if (event.defaultPrevented) return
          const text = event.clipboardData.getData('text')
          const parts = splitOn(text, ['\n', ...delimiters])
          if (parts.length < 2) return
          event.preventDefault()
          add(parts)
        }}
        {...restInput}
        {...stylex.props(styles.input, inputSizes[size], inputSx)}
      />
    </UiComboboxChips>
  )
}

function splitOn(text: string, delimiters: ReadonlyArray<string>) {
  let parts = [text]
  for (const delimiter of delimiters) {
    parts = parts.flatMap((part) => part.split(delimiter))
  }
  return parts.map((part) => part.trim()).filter(Boolean)
}

interface TagInputTagProps
  extends WithSx<NodeChildren<React.ComponentProps<typeof UiComboboxChip>>> {
  value: string
  size: TagInputSize
}

/** One tag with its remove button. Rendered by `TagInputField`. */
function TagInputTag({ value, size, sx, children, ...props }: TagInputTagProps) {
  return (
    <UiComboboxChip
      value={value}
      {...props}
      {...stylex.props(styles.tag, tagSizes[size], sx)}
    >
      <span {...stylex.props(styles.tagText)}>{children}</span>
      <UiComboboxChipRemove
        value={value}
        aria-label={`Remove ${typeof children === 'string' ? children : value}`}
        tabIndex={-1}
        {...stylex.props(styles.remove)}
      >
        <IconX size={12} stroke={2.5} aria-hidden />
      </UiComboboxChipRemove>
    </UiComboboxChip>
  )
}

/* -------------------------------------------------------------------------- */
/* Suggestions                                                                */
/* -------------------------------------------------------------------------- */

/**
 * A list of suggestions that opens under the field as you type. Holds
 * `TagInputItem`s and a `TagInputEmpty`. Optional: without it, every tag is
 * typed.
 */
export function TagInputContent({
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  sx,
  children,
  ...props
}: WithSx<NodeChildren<React.ComponentProps<typeof UiComboboxContent>>>) {
  return (
    <UiComboboxContent
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
      {...stylex.props(styles.popup, sx)}
    >
      <UiComboboxList {...stylex.props(styles.list)}>{children}</UiComboboxList>
    </UiComboboxContent>
  )
}

/** One suggestion. Choosing it adds its `value` as a tag, or removes it. */
export function TagInputItem({
  label,
  sx,
  children,
  ...props
}: WithSx<NodeChildren<React.ComponentProps<typeof UiComboboxItem>>>) {
  return (
    <UiComboboxItem
      label={label ?? (typeof children === 'string' ? children : undefined)}
      {...props}
      {...stylex.props(styles.item, sx)}
    >
      <span {...stylex.props(styles.itemText)}>{children}</span>
      <span {...stylex.props(styles.indicator)}>
        <UiComboboxItemIndicator {...stylex.props(styles.indicatorMark)}>
          <IconCheck size={16} aria-hidden />
        </UiComboboxItemIndicator>
      </span>
    </UiComboboxItem>
  )
}

/**
 * Shown while no suggestion matches the text. Say what Enter will do, such
 * as “Press Enter to add”.
 */
export function TagInputEmpty({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiComboboxEmpty>>) {
  return <UiComboboxEmpty {...props} {...stylex.props(styles.empty, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const LIST_PADDING = sizes._2

const styles = stylex.create({
  // The `Input` box: a hairline on a transparent fill with a 1px focus line
  // inside the edge. It grows by rows instead of scrolling sideways.
  field: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      '[data-invalid]': colors.red,
      ':has([aria-invalid="true"])': { default: colors.red, [media.hover]: colors.red },
    },
    backgroundColor: 'transparent',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    cursor: 'text',
    outlineWidth: borders.hairline,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    outlineStyle: { default: 'none', ':focus-within': 'solid' },
    outlineColor: {
      default: colors.accent,
      '[data-invalid]': colors.red,
      ':has([aria-invalid="true"])': colors.red,
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  input: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: sizes._40,
    minWidth: sizes._40,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    color: colors.textPrimary,
    outlineStyle: 'none',
    cursor: { default: 'text', ':disabled': 'not-allowed' },
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  // A neutral soft `Badge` with a remove button; arrow keys focus it.
  tag: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    maxWidth: '100%',
    minWidth: 0,
    gap: sizes._1,
    paddingInlineStart: sizes._3,
    paddingInlineEnd: sizes._1,
    borderRadius: radii._2,
    backgroundColor: {
      default: colors.bgTint,
      ':focus': colors.bgTintActive,
    },
    color: colors.textSecondary,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.none,
    whiteSpace: 'nowrap',
    userSelect: 'none',
    cursor: 'default',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: 0,
  },
  tagText: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    // Room for descenders that `line-height: 1` would clip.
    lineHeight: lineHeights.snug,
  },
  remove: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: sizes._8,
    height: sizes._8,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii._2,
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgHover },
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
    },
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
    transitionProperty: 'background-color, color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
    // The × is 16px: too small for a finger. On touch screens the hit area
    // reaches 24px, as the checkbox's does; a mouse keeps the tight target so
    // a click on the tag's label never removes it.
    '::before': {
      content: '""',
      position: 'absolute',
      inset: { default: 0, [media.coarse]: `calc(${sizes._2} * -1)` },
    },
  },
  popup: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 'var(--anchor-width)',
    maxWidth: 'var(--available-width)',
    // ui-sdk sets --available-height on the popup only (it doesn't inherit),
    // so the cap lives here and the list shrinks and scrolls inside it.
    maxHeight: `min(${sizes._160}, var(--available-height))`,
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
    flexShrink: 1,
    minHeight: 0,
    padding: LIST_PADDING,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    scrollPaddingBlock: LIST_PADDING,
    outlineStyle: 'none',
    // An empty list collapses so the empty message sits alone.
    display: { default: 'block', ':not(:has([data-slot="combobox-item"]))': 'none' },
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
  itemText: {
    flexGrow: 1,
    minWidth: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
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
  empty: {
    display: { default: 'none', '[data-empty]': 'block' },
    paddingInline: sizes._6,
    paddingBlock: sizes._5,
    fontSize: fontSizes.small,
    color: colors.textTertiary,
  },
})

// One row of tags matches the `Input` height; the padding centers the tags
// and keeps their 4px corners concentric with the box.
const fieldSizes = stylex.create({
  sm: {
    minHeight: controls.heightSm,
    gap: sizes._1,
    padding: sizes._1,
    borderRadius: radii._3,
    fontSize: fontSizes.mini,
  },
  md: {
    minHeight: controls.heightMd,
    gap: sizes._2,
    padding: sizes._2,
    borderRadius: radii._4,
    fontSize: fontSizes.small,
  },
  lg: {
    minHeight: controls.heightLg,
    gap: sizes._2,
    padding: sizes._2,
    borderRadius: radii._4,
    fontSize: fontSizes.regular,
  },
})

const tagSizes = stylex.create({
  sm: { height: sizes._9, fontSize: fontSizes.mini },
  md: { height: sizes._11, fontSize: fontSizes.mini },
  lg: { height: sizes._15, fontSize: fontSizes.small },
})

// The text lines up with a plain `Input`'s; touch devices get 16px so iOS
// does not zoom the page on focus.
const inputSizes = stylex.create({
  sm: {
    height: sizes._9,
    paddingInline: sizes._3,
    fontSize: { default: fontSizes.mini, [media.coarse]: '16px' },
  },
  md: {
    height: sizes._11,
    paddingInline: sizes._4,
    fontSize: { default: fontSizes.small, [media.coarse]: '16px' },
  },
  lg: {
    height: sizes._15,
    paddingInline: sizes._5,
    fontSize: { default: fontSizes.regular, [media.coarse]: '16px' },
  },
})
