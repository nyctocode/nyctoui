/*
 * Ranking for `Command`. Kept apart from the component so it can be read,
 * tuned and reused on its own, for example to rank results on the server.
 *
 * Scores run from 0 (no match, the item is hidden) to 1 (exact match), in
 * tiers that never overlap, so a better kind of match always wins:
 *
 *   1           the whole value
 *   0.9 – 0.95  a prefix of the value
 *   0.8 – 0.85  the start of a later word
 *   0.6 – 0.65  inside a word
 *   0.1 – 0.55  letters in order with gaps, as in `gtst` for “Go to settings”
 *
 * Keywords score 0.9 of the same match in the value, and only in the
 * unbroken-run tiers; fuzzy matching applies to the value alone.
 *
 * Within a tier, shorter values rank higher, so `Open` beats `Open recent`
 * for “open”. The fuzzy tier rewards letters that start words or follow each
 * other and decays with every skipped character.
 *
 * Everything is linear in the length of the value: one `indexOf`, then at
 * most a forward and a backward scan. No allocation per item, no recursion,
 * so ranking a few thousand items fits inside a keystroke.
 */

/**
 * Scores one item against the search. Return 0 to hide the item; higher
 * scores sort first, and equal scores keep the order the items were written
 * in. `Command` passes the raw strings; normalize them yourself if needed.
 */
export type CommandFilter = (
  value: string,
  search: string,
  keywords: ReadonlyArray<string>,
) => number

/** Keyword matches rank just under the same match in the value. */
const KEYWORD_WEIGHT = 0.9
/** The lowest score of a match that is one unbroken run of the search. */
const SUBSTRING_TIER = 0.6

/**
 * Lowercases and strips accents, so “cafe” finds “Café”. `Command` runs this
 * once per item when it registers, not on every keystroke.
 */
export function normalizeForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

/** Splits a normalized search into the words that must all match. */
export function tokenizeSearch(search: string): Array<string> {
  return search.split(/\s+/).filter(Boolean)
}

/**
 * True when `index` starts a word: the first character, or one after a
 * space, dash, slash, dot or other separator. Non-ASCII letters count as
 * word characters so accents and other scripts do not split words.
 */
function isWordStart(text: string, index: number): boolean {
  if (index === 0) return true
  const code = text.charCodeAt(index - 1)
  const isWordChar =
    (code >= 97 && code <= 122) || (code >= 48 && code <= 57) || code > 127
  return !isWordChar
}

/** Scores one search word against one normalized string. */
export function scoreWord(text: string, word: string): number {
  const length = text.length
  const size = word.length
  if (size === 0) return 1
  if (size > length) return 0

  const ratio = size / length
  const at = text.indexOf(word)

  if (at === 0) return size === length ? 1 : 0.9 + 0.05 * ratio

  if (at > 0) {
    // Prefer a hit at the start of a later word over the first, mid-word one.
    let wordAt = at
    while (wordAt !== -1 && !isWordStart(text, wordAt)) {
      wordAt = text.indexOf(word, wordAt + 1)
    }
    if (wordAt !== -1) {
      // Earlier words edge out later ones, but never by a whole tier.
      return 0.8 + 0.05 * ratio - Math.min(wordAt, 40) * 0.0005
    }
    return 0.6 + 0.05 * ratio
  }

  // Fuzzy: find the first window that holds every letter in order...
  let textIndex = 0
  let wordIndex = 0
  while (textIndex < length && wordIndex < size) {
    if (text.charCodeAt(textIndex) === word.charCodeAt(wordIndex)) wordIndex++
    textIndex++
  }
  if (wordIndex < size) return 0
  const end = textIndex

  // ...then walk back from its end to make it as short as possible, so
  // `gs` in “go to settings” scores the tight “gs” of “settings” rather
  // than the “g” of “go”.
  let start = end - 1
  wordIndex = size - 1
  for (; start >= 0; start--) {
    if (text.charCodeAt(start) === word.charCodeAt(wordIndex)) {
      if (--wordIndex < 0) break
    }
  }

  let quality = 0
  let gaps = 0
  let previous = -1
  wordIndex = 0
  for (let index = start; index < end && wordIndex < size; index++) {
    if (text.charCodeAt(index) !== word.charCodeAt(wordIndex)) continue
    if (isWordStart(text, index)) quality += 1
    else if (index === previous + 1) quality += 0.75
    else quality += 0.25
    if (previous !== -1) gaps += index - previous - 1
    previous = index
    wordIndex++
  }

  return 0.1 + 0.45 * (quality / size) * 0.97 ** Math.min(gaps, 60)
}

/**
 * Scores pre-normalized text. Every word of the search must match the value
 * or a keyword, in any order; the whole search matching as one run counts
 * as well, so “new pro” ranks “New project” as a prefix.
 */
export function scoreNormalized(
  text: string,
  keywordText: string,
  words: ReadonlyArray<string>,
  search: string,
): number {
  let total = 1
  for (const word of words) {
    let score = scoreWord(text, word)
    if (keywordText && score < 1) {
      // Keywords match as whole runs only. Letters scattered across a long
      // description would let nearly any search find nearly any item.
      const raw = scoreWord(keywordText, word)
      const keyword = raw >= SUBSTRING_TIER ? raw * KEYWORD_WEIGHT : 0
      if (keyword > score) score = keyword
    }
    if (score === 0) return 0
    total *= score
  }
  if (words.length > 1) {
    const whole = scoreWord(text, search)
    if (whole > total) total = whole
  }
  return total
}

/**
 * The filter `Command` uses by default, for composing your own: wrap it to
 * boost recent items, or pass it to a server-side ranker.
 */
export const defaultFilter: CommandFilter = (value, search, keywords) => {
  const normalized = normalizeForSearch(search).trim()
  return scoreNormalized(
    normalizeForSearch(value),
    keywords.length > 0 ? normalizeForSearch(keywords.join(' ')) : '',
    tokenizeSearch(normalized),
    normalized,
  )
}
