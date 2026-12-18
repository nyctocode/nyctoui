import * as React from 'react'
import { useFieldControl } from '@ui-sdk/react/field'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconCheck, IconChevronDown } from '@tabler/icons-react'
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  Metadata,
  parsePhoneNumber,
  type CountryCode,
  type PhoneNumber,
} from 'libphonenumber-js/min'
import examples from 'libphonenumber-js/mobile/examples'
import * as flags from 'country-flag-icons/react/3x2'

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './command'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  media,
  motion,
  radii,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type { CountryCode }

export type PhoneInputSize = 'sm' | 'md' | 'lg'

/**
 * When the number is tidied into the country's own format: as it is typed,
 * when the field loses focus, or never.
 */
export type PhoneInputFormat = 'typing' | 'blur' | 'none'

export interface PhoneInputValueDetails {
  /** The country the number belongs to, once it is known. */
  country: CountryCode | undefined
  /** Whether the number exists in that country's numbering plan. */
  valid: boolean
  /** Whether the number has a plausible length; looser than `valid`. */
  possible: boolean
  /** The number written the national way, as `(415) 555-2671`. */
  national: string
  /** The number written the international way, as `+1 415 555 2671`. */
  international: string
}

/* -------------------------------------------------------------------------- */
/* Numbers                                                                    */
/* -------------------------------------------------------------------------- */

// E.164 allows 15 digits; a little more leaves room for a trunk or exit
// prefix (`0`, `00`, `011`) typed in front.
const MAX_DIGITS = 18

/**
 * Keeps what can be part of a written phone number: digits, a leading `+`
 * and the separators people type (spaces, dashes, dots, slashes and
 * parentheses). Drops a `tel:` scheme and anything else, such as letters.
 */
function sanitize(text: string) {
  let digits = 0
  let out = ''
  for (const char of text.replace(/^\s*tel:/i, '')) {
    if (char >= '0' && char <= '9') {
      if (digits >= MAX_DIGITS) continue
      digits += 1
      out += char
    } else if (char === '+') {
      if (out.trim() === '') out += char
    } else if (' -./()'.includes(char) || char === '\u00a0') {
      out += char === '\u00a0' ? ' ' : char
    }
  }
  return out
}

function isSignificant(char: string) {
  return (char >= '0' && char <= '9') || char === '+'
}

function countSignificant(text: string, end = text.length) {
  let count = 0
  for (let i = 0; i < end; i++) if (isSignificant(text[i])) count += 1
  return count
}

/** The caret position just after the nth digit or `+` of `text`. */
function caretAfter(text: string, count: number) {
  if (count === 0) {
    // Before the first digit, past an opening parenthesis or `+`.
    let i = 0
    while (i < text.length && !isSignificant(text[i])) i++
    return i
  }
  let seen = 0
  for (let i = 0; i < text.length; i++) {
    if (isSignificant(text[i])) {
      seen += 1
      if (seen === count) return i + 1
    }
  }
  return text.length
}

interface Analysis {
  /** The text in the country's format, as typed so far. */
  formatted: string
  number: PhoneNumber | undefined
  international: boolean
  /** The country an international number belongs to, once known. */
  detected: CountryCode | undefined
  /** E.164, or '' while there is no number yet. */
  value: string
}

function analyze(text: string, country: CountryCode): Analysis {
  const result = analyzeAs(text, country)
  // `00` is the exit code in most of the world, though not everywhere (the
  // US dials `011`). No national number starts with it, so read it as `+`
  // when the country's own rules find no number.
  if (!result.international && /^\s*00/.test(text) && !result.number?.isValid()) {
    const plus = analyzeAs(text.replace(/^\s*00\s*/, '+'), country)
    if (plus.detected) return plus
  }
  return result
}

function analyzeAs(text: string, country: CountryCode): Analysis {
  const parser = new AsYouType(country)
  const formatted = parser.input(text)
  const number = parser.getNumber()
  const international = parser.isInternational()
  let detected = number?.country ?? parser.getCountry()
  // `+1 415` isn't tied to one country yet; keep ours if it shares the code.
  if (!detected && international) {
    const code = parser.getCallingCode()
    if (code && code === getCountryCallingCode(country)) detected = country
  }
  return {
    formatted,
    number,
    international,
    detected,
    value: number?.number ?? '',
  }
}

function formatFor(text: string, country: CountryCode, format: PhoneInputFormat) {
  return format === 'typing' ? new AsYouType(country).input(text) : text
}

function details(analysis: Analysis, country: CountryCode): PhoneInputValueDetails {
  const { number } = analysis
  return {
    country: analysis.detected ?? (analysis.international ? undefined : country),
    valid: number?.isValid() ?? false,
    possible: number?.isPossible() ?? false,
    national: number?.formatNational() ?? '',
    international: number?.formatInternational() ?? '',
  }
}

/**
 * A known number as it reads in the field. After a `+44` prefix it is the
 * international form without its code (`20 7946 0958`), since the national
 * form's trunk `0` would be wrong there; without one, the national form.
 */
function written(number: PhoneNumber, afterPrefix: boolean) {
  const national = number.formatNational()
  if (!afterPrefix) return national
  // Digits the national form has beyond the number itself are the trunk
  // prefix at its start; drop them and what separates them.
  let extra = countSignificant(national) - number.nationalNumber.length
  let i = 0
  while (extra > 0 && i < national.length) {
    if (isSignificant(national[i])) extra -= 1
    i++
  }
  return i === 0 ? national : national.slice(i).replace(/^[\s\-./)]+/, '')
}

/** Text and country for a stored E.164 value. */
function fromValue(value: string, fallback: CountryCode, afterPrefix = false) {
  if (!value) return { text: '', country: fallback }
  try {
    const number = parsePhoneNumber(value, fallback)
    const country =
      number.country ??
      (number.countryCallingCode === getCountryCallingCode(fallback)
        ? fallback
        : undefined)
    return country
      ? { text: written(number, afterPrefix), country }
      : { text: number.formatInternational(), country: fallback }
  } catch {
    return { text: sanitize(value), country: fallback }
  }
}

function placeholderFor(country: CountryCode, afterPrefix: boolean) {
  const example = getExampleNumber(country, examples)
  return example ? written(example, afterPrefix) : ''
}

/* -------------------------------------------------------------------------- */
/* Countries                                                                  */
/* -------------------------------------------------------------------------- */

interface Country {
  code: CountryCode
  name: string
  callingCode: string
  /** Lowercase, without accents, for search. */
  search: string
  /** Everyday names, such as `uk`, matched as a whole word. */
  aliases: string[]
}

// Names people search by that the country's own name doesn't contain.
const ALIASES: Partial<Record<CountryCode, string>> = {
  GB: 'uk britain england scotland wales',
  US: 'usa america',
  AE: 'uae emirates',
  KR: 'korea',
  KP: 'korea',
  CZ: 'czech',
  NL: 'holland',
}

function fold(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

const countryCache = new Map<string, Country[]>()

/** Every country with a phone plan, named in `locale` and sorted by name. */
function countriesIn(locale: string): Country[] {
  const cached = countryCache.get(locale)
  if (cached) return cached
  const names = new Intl.DisplayNames([locale], { type: 'region' })
  const list = getCountries()
    .map((code) => {
      const name = names.of(code) ?? code
      return {
        code,
        name,
        callingCode: getCountryCallingCode(code),
        search: fold(name),
        aliases: (ALIASES[code] ?? '').split(' ').filter(Boolean),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, locale))
  countryCache.set(locale, list)
  return list
}

function countryName(code: CountryCode, locale: string) {
  return countriesIn(locale).find((country) => country.code === code)?.name ?? code
}

// The countries sharing a calling code, main one first (GB for 44, US for
// 1). The method isn't in libphonenumber-js's types, so it is read with care
// and search simply loses the boost if it ever goes away.
const metadata = new Metadata() as unknown as {
  getCountryCodesForCallingCode?: (code: string) => CountryCode[] | undefined
}

function isMainCountry(country: Country) {
  return (
    metadata.getCountryCodesForCallingCode?.(country.callingCode)?.[0] ===
    country.code
  )
}

/**
 * Countries matching a search, best first: a name or word starting with the
 * text, then a name containing it. Digits, with or without `+`, match the
 * calling code, and two letters also match the ISO code.
 */
function searchCountries(list: Country[], query: string) {
  const text = fold(query.trim())
  if (!text) return list
  const dial = /^\+?\d+$/.test(text) ? text.replace('+', '') : null
  const scored: { country: Country; score: number }[] = []
  for (const country of list) {
    let score = 0
    if (dial) {
      if (country.callingCode === dial) score = isMainCountry(country) ? 4 : 3
      else if (country.callingCode.startsWith(dial)) score = 2
    } else {
      if (country.code.toLowerCase() === text || country.aliases.includes(text)) score = 4
      else if (country.search.startsWith(text)) score = 3
      else if (
        country.search.includes(` ${text}`) ||
        country.aliases.some((alias) => alias.startsWith(text))
      )
        score = 2
      else if (country.search.includes(text)) score = 1
    }
    if (score > 0) scored.push({ country, score })
  }
  // A stable sort keeps alphabetical order within each score.
  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.country)
}

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

interface PhoneInputContextValue {
  size: PhoneInputSize
  country: CountryCode
  text: string
  international: boolean
  disabled: boolean
  readOnly: boolean
  required: boolean | undefined
  locale: string
  placeholder: string
  controlRef: React.RefObject<HTMLInputElement | null>
  anchor: { getBoundingClientRect: () => DOMRect }
  input: (raw: string, caret: number | null, inputType: string | undefined) => void
  blur: () => void
  pickCountry: (country: CountryCode) => void
  /** Called by parts that show the country, so the number may drop its `+`. */
  registerIndicator: () => () => void
  /** Called by `PhoneInputPrefix`, so numbers drop their trunk `0` after it. */
  registerPrefix: () => () => void
}

const PhoneInputContext = React.createContext<PhoneInputContextValue | null>(null)

function usePhoneInput(part: string) {
  const context = React.use(PhoneInputContext)
  if (!context) throw new Error(`${part} must be placed inside a PhoneInput.`)
  return context
}

function useIndicator(context: PhoneInputContextValue) {
  const { registerIndicator } = context
  React.useLayoutEffect(registerIndicator, [registerIndicator])
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface PhoneInputProps
  extends WithSx<
    Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'>
  > {
  /** Control height; matches `Input`, `Select` and `Button` sizes. @default 'md' */
  size?: PhoneInputSize
  /** The number in E.164 (`+14155552671`), or '' when empty. */
  value?: string
  /** The number at first, when uncontrolled. A form reset returns to it. */
  defaultValue?: string
  /**
   * Runs as the number changes, with its E.164 form ('' while empty) and
   * what is known about it. A number still being typed is reported too;
   * check `details.valid` before you use it.
   */
  onValueChange?: (value: string, details: PhoneInputValueDetails) => void
  /** The selected country, as an ISO 3166 code. */
  country?: CountryCode
  /** The country at first, when uncontrolled. @default 'US' */
  defaultCountry?: CountryCode
  /**
   * Runs when the country changes: picked from the list, or found in a
   * number typed or pasted with its `+` code.
   */
  onCountryChange?: (country: CountryCode) => void
  /**
   * When the number is tidied into the country's format. Whatever the
   * setting, any way of writing it is accepted, and the value is E.164.
   * @default 'typing'
   */
  format?: PhoneInputFormat
  /** Language of the country names. @default 'en' */
  locale?: string
  /** Submits the E.164 value under this name. Inside a `Field`, the field's name is used. */
  name?: string
  form?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

/**
 * A phone number field. The root draws the box, like `InputGroup`, and
 * holds the number and its country; put a `PhoneInputCountry`, an optional
 * `PhoneInputPrefix` and a `PhoneInputControl` inside it. Numbers can be
 * typed or pasted in any form (spaces, dashes, slashes, `+44`, `0044`), and
 * the value is always E.164.
 */
export function PhoneInput({
  size = 'md',
  value,
  defaultValue,
  onValueChange,
  country: countryProp,
  defaultCountry = 'US',
  onCountryChange,
  format = 'typing',
  locale = 'en',
  name,
  form,
  disabled: disabledProp = false,
  readOnly = false,
  required,
  sx,
  children,
  onPointerDown,
  ref,
  ...props
}: PhoneInputProps) {
  const field = useFieldControl()
  const disabled = disabledProp || Boolean(field?.disabled)

  const [initial] = React.useState(() =>
    fromValue(value ?? defaultValue ?? '', countryProp ?? defaultCountry),
  )
  const [text, setText] = React.useState(initial.text)
  const [countryState, setCountryState] = React.useState(initial.country)
  const country = countryProp ?? countryState

  const [prefixes, setPrefixes] = React.useState(0)
  const hasPrefix = prefixes > 0
  const registerPrefix = React.useCallback(() => {
    setPrefixes((count) => count + 1)
    return () => setPrefixes((count) => count - 1)
  }, [])

  const analysis = React.useMemo(() => analyze(text, country), [text, country])

  // Follow a controlled value that changes from outside.
  const [prevValue, setPrevValue] = React.useState(value)
  const lastValue = React.useRef(analysis.value)
  if (value !== prevValue) {
    setPrevValue(value)
    if (value !== undefined && value !== analysis.value) {
      const next = fromValue(value, country, hasPrefix)
      lastValue.current = value
      setText(next.text)
      if (next.country !== country) {
        setCountryState(next.country)
        onCountryChange?.(next.country)
      }
    }
  }

  // One effect reports every change, whether typing, a picked country or a
  // blur made it, so `onValueChange` can't fire twice for one edit.
  const latest = React.useRef({ onValueChange, analysis, country })
  latest.current = { onValueChange, analysis, country }
  React.useEffect(() => {
    if (analysis.value === lastValue.current) return
    lastValue.current = analysis.value
    latest.current.onValueChange?.(
      analysis.value,
      details(latest.current.analysis, latest.current.country),
    )
  }, [analysis.value])

  const setCountry = React.useCallback(
    (next: CountryCode) => {
      if (next === country) return
      setCountryState(next)
      onCountryChange?.(next)
    },
    [country, onCountryChange],
  )

  const indicators = React.useRef(0)
  const registerIndicator = React.useCallback(() => {
    indicators.current += 1
    return () => {
      indicators.current -= 1
    }
  }, [])

  const controlRef = React.useRef<HTMLInputElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const pendingCaret = React.useRef<number | null>(null)
  const textRef = React.useRef(text)
  textRef.current = text

  React.useLayoutEffect(() => {
    const caret = pendingCaret.current
    const control = controlRef.current
    pendingCaret.current = null
    if (caret == null || !control || control.ownerDocument.activeElement !== control) return
    control.setSelectionRange(caret, caret)
  }, [text])

  const input = React.useCallback(
    (raw: string, caret: number | null, inputType: string | undefined) => {
      let next = raw
      let at = caret ?? raw.length
      const previous = textRef.current

      if (format === 'typing' && inputType?.startsWith('delete')) {
        // Deleting a space or parenthesis the format put there would bring it
        // straight back; delete the digit beside it instead.
        if (
          next.length < previous.length &&
          countSignificant(next) === countSignificant(previous)
        ) {
          if (inputType === 'deleteContentForward') {
            let i = at
            while (i < next.length && !isSignificant(next[i])) i++
            if (i < next.length) next = next.slice(0, i) + next.slice(i + 1)
          } else {
            let i = at - 1
            while (i >= 0 && !isSignificant(next[i])) i--
            if (i >= 0) {
              next = next.slice(0, i) + next.slice(i + 1)
              at = i
            }
          }
        }
      }

      let significant = countSignificant(next, at)
      const clean = sanitize(next)
      const result = analyze(clean, country)
      const display = format === 'typing' ? result.formatted : clean
      // A leading `00` read as `+` turns two characters into one.
      if (display.startsWith('+') && !clean.trimStart().startsWith('+')) {
        significant = Math.max(1, significant - 1)
      }

      // A pasted or typed `+44` picks the country as soon as it is known.
      if (result.international && result.detected) setCountry(result.detected)

      pendingCaret.current =
        format === 'typing'
          ? caretAfter(display, significant)
          : Math.min(at - (next.length - clean.length), display.length)
      setText(display)
    },
    [country, format, setCountry],
  )

  const blur = React.useCallback(() => {
    if (format === 'none') return
    const current = analyze(textRef.current, country)
    const { number } = current
    if (number?.isPossible()) {
      if (!current.international) {
        setText(written(number, hasPrefix))
        return
      }
      // Once the flag or prefix shows the country, the number can drop its
      // `+44`.
      if (current.detected && indicators.current > 0) {
        setCountry(current.detected)
        setText(written(number, hasPrefix))
        return
      }
    }
    if (format === 'blur') setText(current.formatted)
  }, [country, format, hasPrefix, setCountry])

  // A prefix that comes or goes changes how a finished number reads.
  React.useLayoutEffect(() => {
    if (format === 'none') return
    const current = analyze(textRef.current, country)
    if (!current.international && current.number?.isPossible()) {
      setText(written(current.number, hasPrefix))
    }
    // Only when the prefix changes; typing has its own formatting.
  }, [hasPrefix])

  const pickCountry = React.useCallback(
    (next: CountryCode) => {
      const current = analyze(textRef.current, country)
      // Picking a country keeps the digits typed after any `+code`.
      const national = current.international
        ? (current.number?.nationalNumber ?? '')
        : textRef.current
      setText(formatFor(national, next, format))
      setCountry(next)
    },
    [country, format, setCountry],
  )

  // A form reset returns to the first number and country.
  React.useEffect(() => {
    const formElement = controlRef.current?.form
    if (!formElement) return
    const reset = () => {
      setText(initial.text)
      setCountryState(initial.country)
    }
    formElement.addEventListener('reset', reset)
    return () => formElement.removeEventListener('reset', reset)
  }, [initial])

  const anchor = React.useMemo(
    () => ({
      getBoundingClientRect: () =>
        rootRef.current?.getBoundingClientRect() ?? new DOMRect(),
    }),
    [],
  )

  const context = React.useMemo<PhoneInputContextValue>(
    () => ({
      size,
      country,
      text,
      international: analysis.international,
      disabled,
      readOnly,
      required,
      locale,
      placeholder: placeholderFor(country, hasPrefix),
      controlRef,
      anchor,
      input,
      blur,
      pickCountry,
      registerIndicator,
      registerPrefix,
    }),
    [
      size,
      country,
      text,
      analysis.international,
      disabled,
      readOnly,
      required,
      locale,
      anchor,
      input,
      blur,
      pickCountry,
      registerIndicator,
      registerPrefix,
      hasPrefix,
    ],
  )

  const submitName = name ?? field?.name

  return (
    <PhoneInputContext value={context}>
      <div
        {...props}
        ref={(node) => {
          rootRef.current = node
          if (typeof ref === 'function') return ref(node)
          if (ref) ref.current = node
        }}
        data-disabled={disabled ? '' : undefined}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          if (event.defaultPrevented || disabled) return
          // Pressing the padding or the prefix focuses the input, like a
          // native field.
          const target = event.target as HTMLElement
          if (target.closest('input, button, [role="listbox"]')) return
          event.preventDefault()
          controlRef.current?.focus()
        }}
        {...stylex.props(styles.box, boxSizes[size], sx)}
      >
        {children}
        {submitName && (
          <input
            type="hidden"
            name={submitName}
            form={form}
            value={analysis.value}
            disabled={disabled}
          />
        )}
      </div>
    </PhoneInputContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Country                                                                    */
/* -------------------------------------------------------------------------- */

export interface PhoneInputCountryProps
  extends WithSx<Omit<React.ComponentProps<'button'>, 'children' | 'type'>> {
  /** Limits the list to these countries. @default every country */
  countries?: CountryCode[]
  /** Countries pinned above the rest, in this order, until a search starts. */
  preferred?: CountryCode[]
  /** @default 'Search countries…' */
  searchPlaceholder?: string
  /** Shown when the search matches nothing. @default 'No countries found.' */
  emptyText?: React.ReactNode
}

/**
 * The flag that opens the country list. The list drops below the whole
 * field and searches by name, ISO code or calling code (`44`, `+44`).
 * Its name says the country and code, as in “Country: Germany +49”.
 *
 * Built on a popover rather than a select on purpose: a select inside a
 * `Field` would take the field's name and label, and submit the country
 * where the number belongs.
 */
export function PhoneInputCountry({
  countries,
  preferred,
  searchPlaceholder = 'Search countries…',
  emptyText = 'No countries found.',
  'aria-label': ariaLabel,
  sx,
  ...props
}: PhoneInputCountryProps) {
  const context = usePhoneInput('PhoneInputCountry')
  useIndicator(context)
  const { size, country, locale, disabled, readOnly, controlRef, anchor, pickCountry } =
    context
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [highlight, setHighlight] = React.useState<string | null>(null)
  const picked = React.useRef(false)

  const all = countriesIn(locale)
  const list = React.useMemo(
    () => (countries ? all.filter((item) => countries.includes(item.code)) : all),
    [all, countries],
  )
  const pinned = React.useMemo(
    () =>
      (preferred ?? [])
        .map((code) => list.find((item) => item.code === code))
        .filter((item): item is Country => item !== undefined),
    [list, preferred],
  )
  const searching = query.trim() !== ''
  const results = React.useMemo(
    () => (searching ? searchCountries(list, query) : list),
    [list, query, searching],
  )
  const rest = searching
    ? results
    : results.filter((item) => !pinned.includes(item))

  return (
    <Popover
      open={open}
      onOpenChange={(next: boolean) => {
        setOpen(next)
        if (!next) {
          setQuery('')
          setHighlight(null)
          return
        }
        // Highlight the selected country once the list has laid out. Done at
        // once, the list isn't scrollable yet, and revealing the row would
        // scroll the page behind the popover instead.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setHighlight(country)),
        )
      }}
    >
      <PopoverTrigger
        disabled={disabled || readOnly}
        aria-label={
          ariaLabel ??
          `Country: ${countryName(country, locale)} +${getCountryCallingCode(country)}`
        }
        {...props}
        {...stylex.props(styles.trigger, triggerSizes[size], sx)}
      >
        <PhoneInputFlag country={country} size={size === 'sm' ? 'sm' : 'md'} />
        <span aria-hidden {...stylex.props(styles.chevron)}>
          <IconChevronDown size={size === 'sm' ? 12 : 16} />
        </span>
      </PopoverTrigger>
      <PopoverContent
        anchor={anchor}
        // After a pick, typing goes on in the number; Escape returns to the flag.
        finalFocus={() => {
          if (!picked.current) return undefined
          picked.current = false
          return controlRef.current
        }}
        sx={styles.popup}
      >
        <Command
          query={query}
          onQueryChange={(next: string) => setQuery(next)}
          // The list is ranked here, so dial codes find their main country.
          filter={false}
          value={highlight}
          onValueChange={(next: string | null) => setHighlight(next)}
          onAction={(value: string) => {
            picked.current = true
            pickCountry(value as CountryCode)
            setOpen(false)
          }}
          sx={styles.command}
        >
          <CommandInput
            placeholder={searchPlaceholder}
            aria-label="Search countries"
            onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
              // With nothing typed, one Escape closes the list; with a
              // search, the first one clears it.
              if (event.key === 'Escape' && query === '') {
                event.preventDefault()
                setOpen(false)
              }
            }}
          />
          <CommandEmpty>{emptyText}</CommandEmpty>
          <CommandList aria-label="Countries" sx={styles.list}>
            {!searching &&
              pinned.map((item) => (
                <CountryItem key={item.code} country={item} selected={item.code === country} />
              ))}
            {!searching && pinned.length > 0 && <CommandSeparator />}
            {rest.map((item) => (
              <CountryItem key={item.code} country={item} selected={item.code === country} />
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function CountryItem({ country, selected }: { country: Country; selected: boolean }) {
  return (
    <CommandItem
      value={country.code}
      label={country.name}
      icon={<PhoneInputFlag country={country.code} />}
      aria-current={selected ? 'true' : undefined}
    >
      {country.name}
      <CommandShortcut sx={styles.dial}>+{country.callingCode}</CommandShortcut>
      <span aria-hidden {...stylex.props(styles.indicator)}>
        {selected && <IconCheck size={16} />}
      </span>
    </CommandItem>
  )
}


/* -------------------------------------------------------------------------- */
/* Prefix and control                                                         */
/* -------------------------------------------------------------------------- */

export type PhoneInputPrefixProps = WithSx<
  Omit<React.ComponentProps<'span'>, 'children'>
>

/**
 * The country's calling code, as `+44`, shown before the number. It steps
 * aside while the number is typed with its own `+`.
 */
export function PhoneInputPrefix({ sx, ...props }: PhoneInputPrefixProps) {
  const context = usePhoneInput('PhoneInputPrefix')
  useIndicator(context)
  React.useLayoutEffect(context.registerPrefix, [context.registerPrefix])
  const { country, international, size } = context
  if (international) return null
  return (
    <span
      aria-hidden
      {...props}
      {...stylex.props(styles.prefix, prefixSizes[size], sx)}
    >
      +{getCountryCallingCode(country)}
    </span>
  )
}

export type PhoneInputControlProps = WithSx<
  Omit<
    React.ComponentProps<'input'>,
    'value' | 'defaultValue' | 'type' | 'name' | 'size'
  >
>

/**
 * The native `tel` input. Put attributes such as `id` and `aria-label`
 * here, and form options (`name`, `required`, `disabled`) on `PhoneInput`.
 * Its placeholder is an example number for the country, unless you pass one.
 */
export function PhoneInputControl({
  sx,
  placeholder,
  onChange,
  onBlur,
  ref,
  ...props
}: PhoneInputControlProps) {
  const context = usePhoneInput('PhoneInputControl')
  const field = useFieldControl()
  const { size, text, disabled, readOnly, required, controlRef, input, blur } =
    context

  const own = {
    type: 'tel',
    inputMode: 'tel' as const,
    autoComplete: 'tel',
    ...props,
    value: text,
    placeholder: placeholder ?? context.placeholder,
    disabled,
    readOnly,
    required,
    'data-slot': 'phone-input-control',
    ref: (node: HTMLInputElement | null) => {
      controlRef.current = node
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
    },
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(event)
      if (event.defaultPrevented) return
      const target = event.currentTarget
      input(
        target.value,
        target.selectionStart,
        (event.nativeEvent as InputEvent).inputType,
      )
    },
    onBlur: (event: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(event)
      blur()
    },
    ...stylex.props(styles.control, controlSizes[size], sx),
  }

  return <input {...(field ? field.props(own) : own)} />
}

/* -------------------------------------------------------------------------- */
/* Flag                                                                       */
/* -------------------------------------------------------------------------- */

type FlagComponent = (props: React.SVGProps<SVGSVGElement>) => React.JSX.Element
const flagComponents = flags as unknown as Partial<Record<string, FlagComponent>>

export interface PhoneInputFlagProps
  extends WithSx<Omit<React.ComponentProps<'span'>, 'children'>> {
  /** ISO 3166 code, such as `GB`. */
  country: CountryCode
  /** 15 × 10px or 18 × 12px. @default 'md' */
  size?: 'sm' | 'md'
}

/**
 * A 3:2 flag with softened corners. Decorative: the country's name belongs
 * in the text beside it. A country without a flag gets a plain one.
 */
export function PhoneInputFlag({
  country,
  size = 'md',
  sx,
  ...props
}: PhoneInputFlagProps) {
  const Flag = flagComponents[country]
  return (
    <span
      aria-hidden
      data-country={country}
      {...props}
      {...stylex.props(styles.flag, flagSizes[size], !Flag && styles.flagBlank, sx)}
    >
      {Flag && <Flag {...stylex.props(styles.flagSvg)} />}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  // The `InputGroup` box: a hairline on a transparent fill, with a 1px line
  // drawn just inside the edge while the number has focus.
  box: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      ':has([data-invalid])': { default: colors.red, [media.hover]: colors.red },
      ':has([aria-invalid="true"])': { default: colors.red, [media.hover]: colors.red },
    },
    backgroundColor: 'transparent',
    outlineWidth: borders.hairline,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    outlineStyle: {
      default: 'none',
      ':has([data-slot="phone-input-control"]:focus)': 'solid',
    },
    outlineColor: {
      default: colors.accent,
      ':has([data-invalid])': colors.red,
      ':has([aria-invalid="true"])': colors.red,
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    cursor: { default: 'text', '[data-disabled]': 'not-allowed' },
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  control: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    height: '100%',
    margin: 0,
    paddingBlock: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    outlineStyle: 'none',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: fontWeights.normal,
    color: colors.textPrimary,
    cursor: { default: 'text', ':disabled': 'not-allowed' },
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  // Muted like an `InputAddon`, and on the number's baseline and size so
  // `+44` and the digits read as one line.
  prefix: {
    flexShrink: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textTertiary,
    whiteSpace: 'nowrap',
    userSelect: 'none',
  },
  // A flush button inside the box, treated like the password toggle.
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    margin: 0,
    borderWidth: 0,
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textSecondary },
      '[data-open]': colors.textSecondary,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: 'transparent', [media.hover]: colors.bgHover },
      '[data-open]': { default: colors.bgHover, [media.hover]: colors.bgHover },
      // Restated under the hover query, whose doubled class would otherwise
      // outrank the press while the pointer is over the control.
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
    },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: 0,
    transitionProperty: 'color, background-color',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  chevron: {
    display: 'inline-flex',
    flexShrink: 0,
  },
  // The popover's surface holds a bare command: no padding of its own, and
  // only the list scrolls. Wide enough for long names next to their codes.
  popup: {
    width: `max(var(--anchor-width), ${sizes._140})`,
    gap: 0,
    padding: 0,
    overflow: 'hidden',
  },
  command: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
    boxShadow: 'none',
  },
  list: {
    maxHeight: sizes._160,
  },
  dial: {
    fontVariantNumeric: 'tabular-nums',
  },
  // Kept when empty, so codes line up whether or not a row is checked.
  indicator: {
    display: 'inline-flex',
    flexShrink: 0,
    width: controls.iconSize,
    height: controls.iconSize,
    marginInlineStart: sizes._2,
    color: colors.textSecondary,
  },
  // A hairline drawn over the flag's edge, so white flags keep their shape
  // on a white surface and dark ones on a dark one.
  flag: {
    position: 'relative',
    display: 'inline-flex',
    flexShrink: 0,
    overflow: 'hidden',
    aspectRatio: '3 / 2',
    borderRadius: radii._1,
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: 'inherit',
      boxShadow: `inset 0 0 0 ${borders.hairline} ${colors.borderTranslucentStrong}`,
    },
  },
  flagBlank: {
    backgroundColor: colors.bgTint,
  },
  flagSvg: {
    display: 'block',
    width: '100%',
    height: '100%',
  },
})

// The height sets the size and the ratio gives the width, so both land on
// whole pixels: 15 × 10 and 18 × 12.
const flagSizes = stylex.create({
  sm: { height: sizes._5 },
  md: { height: sizes._6 },
})

// The box's padding plus the trigger's matches `Input`'s text inset at each
// size, so the flag lines up with the text of the fields above it.
const boxSizes = stylex.create({
  sm: {
    height: controls.heightSm,
    paddingInline: sizes._1,
    gap: sizes._1,
    borderRadius: radii._3,
  },
  md: {
    height: controls.heightMd,
    paddingInline: sizes._2,
    gap: sizes._1,
    borderRadius: radii._4,
  },
  lg: {
    height: controls.heightLg,
    paddingInline: sizes._3,
    gap: sizes._2,
    borderRadius: radii._4,
  },
})

const triggerSizes = stylex.create({
  sm: {
    height: sizes._9,
    gap: sizes._1,
    paddingInlineStart: sizes._3,
    paddingInlineEnd: sizes._1,
    borderRadius: radii._2,
  },
  md: {
    height: controls.heightSm,
    gap: sizes._1,
    paddingInlineStart: sizes._4,
    paddingInlineEnd: sizes._2,
    borderRadius: radii._3,
  },
  lg: {
    height: controls.heightMd,
    gap: sizes._2,
    paddingInlineStart: sizes._4,
    paddingInlineEnd: sizes._3,
    borderRadius: radii._3,
  },
})

// Touch devices get 16px so iOS does not zoom the page on focus.
const controlSizes = stylex.create({
  sm: {
    paddingInline: sizes._3,
    fontSize: { default: fontSizes.mini, [media.coarse]: '16px' },
  },
  md: {
    paddingInline: sizes._4,
    fontSize: { default: fontSizes.small, [media.coarse]: '16px' },
  },
  lg: {
    paddingInline: sizes._4,
    fontSize: { default: fontSizes.regular, [media.coarse]: '16px' },
  },
})

// The prefix takes the control's inset when it comes first, and a small gap
// after the flag otherwise. Its negative end margin eats most of the
// control's padding, leaving a space's width between `+44` and the digits.
const prefixSizes = stylex.create({
  sm: {
    paddingInlineStart: { default: sizes._2, ':first-child': sizes._3 },
    marginInlineEnd: `calc(${sizes._2} - ${sizes._3})`,
    fontSize: { default: fontSizes.mini, [media.coarse]: '16px' },
  },
  md: {
    paddingInlineStart: { default: sizes._2, ':first-child': sizes._4 },
    marginInlineEnd: `calc(${sizes._2} - ${sizes._4})`,
    fontSize: { default: fontSizes.small, [media.coarse]: '16px' },
  },
  lg: {
    paddingInlineStart: { default: sizes._2, ':first-child': sizes._4 },
    marginInlineEnd: `calc(${sizes._2} - ${sizes._4})`,
    fontSize: { default: fontSizes.regular, [media.coarse]: '16px' },
  },
})
