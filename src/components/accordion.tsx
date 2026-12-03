import * as React from 'react'
import {
  Accordion as UiAccordion,
  AccordionHeader as UiAccordionHeader,
  AccordionItem as UiAccordionItem,
  AccordionPanel as UiAccordionPanel,
  AccordionTrigger as UiAccordionTrigger,
} from '@ui-sdk/react/accordion'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconChevronDown } from '@tabler/icons-react'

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
import { accordionTrigger } from '../styles/markers.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type AccordionVariant = 'plain' | 'card'

const VariantContext = React.createContext<AccordionVariant>('plain')

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type AccordionProps = WithSx<
  React.ComponentProps<typeof UiAccordion>
> & {
  /**
   * `plain` divides the items with hairlines and draws no box, for a page or
   * a panel. `card` puts them in a card. @default 'plain'
   */
  variant?: AccordionVariant
}

/**
 * Sections that open from their headings, one at a time unless you pass
 * `multiple`. The value is always an array of open item values; control it
 * with `value` / `onValueChange` or start from `defaultValue`.
 */
export function Accordion({
  variant = 'plain',
  sx,
  ...props
}: AccordionProps) {
  return (
    <VariantContext value={variant}>
      <UiAccordion
        {...props}
        {...stylex.props(styles.root, variant === 'card' && styles.card, sx)}
      />
    </VariantContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Item                                                                       */
/* -------------------------------------------------------------------------- */

export type AccordionItemProps = WithSx<
  React.ComponentProps<typeof UiAccordionItem>
>

/** One section: an `AccordionTrigger` and the `AccordionPanel` it opens. */
export function AccordionItem({
  sx,
  ...props
}: AccordionItemProps) {
  const variant = React.use(VariantContext)
  return (
    <UiAccordionItem
      {...props}
      {...stylex.props(
        styles.item,
        variant === 'card' && styles.itemCard,
        sx,
      )}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* -------------------------------------------------------------------------- */

export interface AccordionTriggerProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiAccordionTrigger>, 'children'>
  > {
  children?: React.ReactNode
  /**
   * The heading level that wraps the trigger. Pick the one that fits the
   * page's outline. @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6
}

/**
 * The heading row that opens and closes its item, with a chevron at the
 * end. Renders a `<button>` inside an `<h3>`; Tab moves between triggers.
 */
export function AccordionTrigger({
  level = 3,
  children,
  sx,
  ...props
}: AccordionTriggerProps) {
  const variant = React.use(VariantContext)
  const Heading = `h${level}` as const
  return (
    <UiAccordionHeader render={<Heading />} {...stylex.props(styles.header)}>
      <UiAccordionTrigger
        {...props}
        {...stylex.props(
          styles.trigger,
          variant === 'card' && styles.triggerCard,
          accordionTrigger,
          sx,
        )}
      >
        <span {...stylex.props(styles.label)}>{children}</span>
        <span aria-hidden {...stylex.props(styles.chevron)}>
          <IconChevronDown size={16} />
        </span>
      </UiAccordionTrigger>
    </UiAccordionHeader>
  )
}

/* -------------------------------------------------------------------------- */
/* Panel                                                                      */
/* -------------------------------------------------------------------------- */

export interface AccordionPanelProps
  extends WithSx<React.ComponentProps<typeof UiAccordionPanel>> {
  /** StyleX styles for the padded box inside the clipping panel. */
  contentSx?: StyleXStyles
}

/**
 * The section's content. Its height animates open and closed, and it clips
 * while it does, so the text sits in a padded box inside it.
 */
export function AccordionPanel({
  children,
  sx,
  contentSx,
  ...props
}: AccordionPanelProps) {
  const variant = React.use(VariantContext)
  return (
    <UiAccordionPanel {...props} {...stylex.props(styles.panel, sx)}>
      {(state) => (
        <div
          {...stylex.props(
            styles.content,
            variant === 'card' && styles.contentCard,
            contentSx,
          )}
        >
          {typeof children === 'function' ? children(state) : children}
        </div>
      )}
    </UiAccordionPanel>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    color: colors.textPrimary,
  },
  card: {
    paddingInline: sizes._2,
    borderRadius: radii._6,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
  },
  item: {
    borderBottomWidth: borders.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderPrimary,
  },
  // Inside a card the last divider would double the card's own edge.
  itemCard: {
    borderBottomWidth: { default: borders.hairline, ':last-child': 0 },
  },
  header: {
    margin: 0,
    fontSize: 'inherit',
    fontWeight: 'inherit',
  },
  // A list row: the fill changes instantly, with no transition. The row is
  // inset from the dividers so the hover fill reads as a row, not a band.
  trigger: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    width: '100%',
    minHeight: controls.heightLg,
    marginBlock: sizes._2,
    paddingBlock: sizes._3,
    paddingInline: sizes._4,
    borderWidth: 0,
    borderRadius: radii._4,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    textAlign: 'start',
    color: colors.textPrimary,
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: 'transparent',
        [media.hover]: colors.bgHover,
      },
      // Restated under the hover query, whose doubled class would otherwise
      // outrank the press while the pointer is over the control.
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: 0,
    outlineColor: colors.focusRing,
  },
  triggerCard: {
    paddingInline: sizes._5,
  },
  label: {
    flexGrow: 1,
    minWidth: 0,
    textWrap: 'pretty',
  },
  chevron: {
    display: 'inline-flex',
    flexShrink: 0,
    color: colors.textTertiary,
    rotate: {
      default: '0deg',
      [stylex.when.ancestor('[data-open]', accordionTrigger)]: '180deg',
    },
    transitionProperty: 'rotate',
    transitionDuration: {
      default: motion.regular,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuart,
  },
  // ui-sdk measures the content into this variable, and sets it to `auto`
  // once the panel has settled open. Same curve and length as the
  // collapsible, so the chevron and the height arrive together.
  panel: {
    overflow: 'hidden',
    height: {
      default: 'var(--accordion-panel-height)',
      '[data-starting-style]': 0,
      '[data-ending-style]': 0,
    },
    transitionProperty: 'height',
    transitionDuration: {
      default: motion.regular,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuart,
  },
  content: {
    paddingInline: sizes._4,
    paddingBlockEnd: sizes._8,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.normal,
    color: colors.textSecondary,
    textWrap: 'pretty',
  },
  contentCard: {
    paddingInline: sizes._5,
  },
})
