import * as React from 'react'
import { FieldDescription } from '@ui-sdk/react/field'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  motion,
} from '../styles/tokens.stylex'
import { useFieldText } from './field'

export type CharacterCounterMode = 'characters' | 'words'

/**
 * Where the count stands against `max`: `within` the limit, close enough to
 * it to show a `warning`, or past it (`exceeded`).
 */
export type CharacterCounterStatus = 'within' | 'warning' | 'exceeded'

export interface CharacterCounterState {
  count: number
  max: number | undefined
  /** `max - count`; negative once the limit is exceeded. */
  remaining: number | undefined
  mode: CharacterCounterMode
  status: CharacterCounterStatus
}

export interface CharacterCounterProps
  extends Omit<React.ComponentProps<'p'>, 'className' | 'style' | 'children'> {
  /**
   * Text to count. Inside a `Field` it is read from the field's control, so
   * leave it out; pass it to count text from anywhere else.
   */
  value?: string
  /** The limit. Without one the counter shows the count alone. */
  max?: number
  /** What to count. @default 'characters' */
  mode?: CharacterCounterMode
  /**
   * Count at which the counter turns to a warning. Defaults to 90% of `max`,
   * rounded up.
   */
  warnAt?: number
  /** Replaces the visible text. Screen readers still hear the full sentence. */
  children?: (state: CharacterCounterState) => React.ReactNode
  sx?: StyleXStyles
}

// How long typing must pause before the count is announced. Announcing every
// keystroke would talk over the characters a screen reader echoes.
const ANNOUNCE_DELAY = 1000

/**
 * Counts the characters or words in a field and shows them against a limit.
 * Inside a `Field` it follows the control on its own, describes it to screen
 * readers, and marks the field invalid once the text runs over `max`.
 */
export function CharacterCounter({
  value,
  max,
  mode = 'characters',
  warnAt,
  children,
  sx,
  ...props
}: CharacterCounterProps) {
  const field = useFieldText()
  const fieldValue = React.useSyncExternalStore(
    field?.subscribe ?? subscribeNothing,
    field?.getValue ?? getEmpty,
    getEmpty,
  )
  const text = value ?? fieldValue

  // A control with a native `maxLength` stops typing by UTF-16 code units, so
  // an emoji uses two. Counting the same way keeps the counter from showing
  // room the browser won't let anyone use. Read after every render, so a
  // `maxLength` added or removed later is picked up; an unchanged value bails.
  const [nativeLimit, setNativeLimit] = React.useState(false)
  React.useLayoutEffect(() => {
    const control = field?.getControl()
    setNativeLimit(!!control && control.maxLength >= 0)
  })

  const count = React.useMemo(() => {
    if (mode === 'words') return countWords(text)
    return nativeLimit ? text.length : countCharacters(text)
  }, [text, mode, nativeLimit])
  const threshold = warnAt ?? (max === undefined ? undefined : Math.ceil(max * 0.9))
  const status: CharacterCounterStatus =
    max !== undefined && count > max
      ? 'exceeded'
      : threshold !== undefined && count >= threshold
        ? 'warning'
        : 'within'
  const state: CharacterCounterState = {
    count,
    max,
    remaining: max === undefined ? undefined : max - count,
    mode,
    status,
  }
  const spoken = describe(state)

  // Layout effect, so the field's border turns red in the same frame as the count.
  const exceeded = status === 'exceeded'
  React.useLayoutEffect(() => {
    if (!field || !exceeded) return
    field.setOverLimit(true)
    return () => field.setOverLimit(false)
  }, [field, exceeded])

  const announcement = useAnnouncement(spoken, count, status, field?.getControl)

  const rootProps = {
    ...props,
    'data-warning': status === 'warning' ? '' : undefined,
    'data-exceeded': exceeded ? '' : undefined,
    ...stylex.props(styles.root, sx),
  }
  // The visible text is terse ("12/160"), so screen readers get a sentence
  // in its place. Inside a field the counter is a description of the control,
  // read out with it on focus.
  const content = (
    <>
      <span aria-hidden>{children ? children(state) : formatVisible(state)}</span>
      <span {...stylex.props(styles.srOnly)}>{spoken}</span>
    </>
  )

  return (
    <>
      {field ? (
        <FieldDescription {...rootProps}>{content}</FieldDescription>
      ) : (
        <p {...rootProps}>{content}</p>
      )}
      {/* Present from the first render: a live region only speaks changes. */}
      <span role="status" {...stylex.props(styles.srOnly)}>
        {announcement}
      </span>
    </>
  )
}

/**
 * Text for the live region. It speaks after typing pauses, and only when the
 * count is near or past the limit or has just moved back under it, so a
 * long field with room to spare stays quiet.
 */
function useAnnouncement(
  spoken: string,
  count: number,
  status: CharacterCounterStatus,
  getControl: (() => Element | null) | undefined,
) {
  const [announcement, setAnnouncement] = React.useState('')
  const previousCount = React.useRef(count)
  const announcedStatus = React.useRef(status)

  React.useEffect(() => {
    if (count === previousCount.current) return
    previousCount.current = count
    // A value set from code (a reset, a cleared draft) is not news to the
    // person typing; only announce while they are in the control. Drop the
    // last announcement too, so the region never holds a stale count.
    if (getControl && document.activeElement !== getControl()) {
      setAnnouncement('')
      announcedStatus.current = status
      return
    }

    const timeout = setTimeout(() => {
      if (status !== 'within' || announcedStatus.current !== 'within') {
        setAnnouncement(spoken)
      }
      announcedStatus.current = status
    }, ANNOUNCE_DELAY)
    return () => clearTimeout(timeout)
  }, [count, status, spoken, getControl])

  return announcement
}

function formatVisible({ count, max, mode }: CharacterCounterState) {
  if (max !== undefined) return `${count}/${max}`
  return `${count} ${unit(mode, count)}`
}

function describe({ count, max, remaining, mode }: CharacterCounterState) {
  if (max === undefined || remaining === undefined) {
    return `${count} ${unit(mode, count)}`
  }
  if (remaining < 0) {
    return `${-remaining} ${unit(mode, -remaining)} over the limit of ${max}`
  }
  return `${remaining} ${unit(mode, remaining)} left of ${max}`
}

function unit(mode: CharacterCounterMode, n: number) {
  const singular = mode === 'words' ? 'word' : 'character'
  return n === 1 ? singular : `${singular}s`
}

const subscribeNothing = () => () => {}
const getEmpty = () => ''

// Segmenters are costly to build, so each kind is made once, on first use.
const segmenters: Partial<Record<'grapheme' | 'word', Intl.Segmenter | null>> = {}
function getSegmenter(granularity: 'grapheme' | 'word') {
  if (!(granularity in segmenters)) {
    segmenters[granularity] =
      typeof Intl !== 'undefined' && 'Segmenter' in Intl
        ? new Intl.Segmenter(undefined, { granularity })
        : null
  }
  return segmenters[granularity] ?? null
}

/**
 * Counts what a person sees as characters: an emoji, a flag or a letter with
 * an accent is one, however many code units it takes. This differs from the
 * native `maxLength`, which counts UTF-16 code units.
 */
export function countCharacters(text: string) {
  if (text === '') return 0
  const segmenter = getSegmenter('grapheme')
  if (!segmenter) return Array.from(text).length
  let count = 0
  for (const _ of segmenter.segment(text)) count++
  return count
}

// Scripts written without spaces between words.
const UNSPACED_SCRIPT =
  /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/u
const HAS_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u

/**
 * Counts words the way a word processor does: runs of text between spaces
 * that hold a letter or a number, so "e-mail" is one word and a lone dash is
 * none. Text in scripts without spaces, such as Chinese or Thai, is split
 * into words by the browser's dictionary.
 */
export function countWords(text: string) {
  let count = 0
  for (const token of text.split(/\s+/)) {
    if (!HAS_LETTER_OR_NUMBER.test(token)) continue
    const segmenter = UNSPACED_SCRIPT.test(token) ? getSegmenter('word') : null
    if (!segmenter) {
      count++
      continue
    }
    for (const segment of segmenter.segment(token)) {
      if (segment.isWordLike) count++
    }
  }
  return count
}

const styles = stylex.create({
  root: {
    // Sits at the end of the field, or of a row it shares with a description.
    marginBlock: 0,
    marginInlineStart: 'auto',
    flexShrink: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
    // Digits keep one width, so the text does not jitter while typing.
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    textAlign: 'end',
    color: {
      default: colors.textTertiary,
      '[data-warning]': colors.orangeText,
      '[data-exceeded]': colors.redInk,
      '[data-disabled]': colors.textQuaternary,
    },
    transitionProperty: 'color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  srOnly: {
    position: 'fixed',
    width: borders.hairline,
    height: borders.hairline,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
})
