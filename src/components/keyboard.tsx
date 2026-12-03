import * as React from 'react'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import {
  IconArrowBigUp,
  IconArrowBigUpFilled,
  IconArrowBigUpLinesFilled,
  IconBackspace,
  IconCornerDownLeft,
  IconKeyboardHide,
} from '@tabler/icons-react'

import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  media,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'
import { Button } from './button'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/** Which keyboard to draw. `auto` picks one from the keyboard’s own width. */
export type KeyboardDevice = 'auto' | 'phone' | 'tablet'

/**
 * `text` is the full keyboard. The others are the phone keypad, with a
 * blank, a decimal point or a plus in the bottom-left corner.
 */
export type KeyboardLayout = 'text' | 'number' | 'decimal' | 'tel'

/** `on` lasts for one character, `locked` until shift is pressed again. */
export type KeyboardShift = 'off' | 'on' | 'locked'

export type KeyboardField = HTMLInputElement | HTMLTextAreaElement

export interface KeyboardKeyDetails {
  /** The field the key will edit, or `null` when no text field is in use. */
  field: KeyboardField | null
  /** Skips the default edit to the field. Shift and layer keys still work. */
  cancel: () => void
}

/* -------------------------------------------------------------------------- */
/* Layouts                                                                    */
/* -------------------------------------------------------------------------- */

type Action =
  | 'Backspace'
  | 'Enter'
  | 'Shift'
  | ' '
  | 'Dismiss'

type Layer = 'letters' | 'numbers' | 'symbols'
type Device = Exclude<KeyboardDevice, 'auto'>

type KeyDef =
  | {
      type: 'char'
      value: string
      /** Typed with shift, and drawn above the value on a two-glyph key. */
      shifted?: string
      /** Small letters under a keypad digit. */
      sub?: string
      span: number
    }
  | {
      type: 'action'
      action: Action
      span: number
    }
  | { type: 'layer'; layer: Layer; label: string; span: number }
  | { type: 'spacer'; span: number }

interface LayoutDef {
  /** Grid columns per row. Every row's spans add up to this. */
  columns: number
  rows: Array<Array<KeyDef>>
}

function chars(value: string, span: number): Array<KeyDef> {
  return Array.from(value, (char) => ({
    type: 'char',
    value: char,
    span,
  }))
}

/** Keys that type `base`, or the character after it with shift: `'1!2@'`. */
function pairs(value: string, span: number): Array<KeyDef> {
  const list = Array.from(value)
  const keys: Array<KeyDef> = []
  for (let i = 0; i < list.length; i += 2) {
    keys.push({
      type: 'char',
      value: list[i],
      shifted: list[i + 1],
      span,
    })
  }
  return keys
}

const action = (name: Action, span: number): KeyDef => ({
  type: 'action',
  action: name,
  span,
})
const layer = (to: Layer, label: string, span: number): KeyDef => ({
  type: 'layer',
  layer: to,
  label,
  span,
})
const spacer = (span: number): KeyDef => ({ type: 'spacer', span })

// iPhone: 40 columns, a letter is 4 wide. The second row is inset by half a
// key; shift and delete flank the third.
function phoneLayout(current: Layer, numberRow: boolean): LayoutDef {
  const bottom = (to: Layer, label: string) => [
    layer(to, label, 10),
    action(' ', 20),
    action('Enter', 10),
  ]
  const rows: Record<Layer, Array<Array<KeyDef>>> = {
    letters: [
      ...(numberRow ? [chars('1234567890', 4)] : []),
      chars('qwertyuiop', 4),
      [spacer(2), ...chars('asdfghjkl', 4), spacer(2)],
      [action('Shift', 6), ...chars('zxcvbnm', 4), action('Backspace', 6)],
      bottom('numbers', '123'),
    ],
    numbers: [
      chars('1234567890', 4),
      chars('-/:;()$&@"', 4),
      [
        layer('symbols', '#+=', 5),
        ...chars(".,?!'", 6),
        action('Backspace', 5),
      ],
      bottom('letters', 'ABC'),
    ],
    symbols: [
      chars('[]{}#%^*+=', 4),
      chars('_\\|~<>€£¥•', 4),
      [
        layer('numbers', '123', 5),
        ...chars(".,?!'", 6),
        action('Backspace', 5),
      ],
      bottom('letters', 'ABC'),
    ],
  }
  return { columns: 40, rows: rows[current] }
}

// iPad: 100 columns, a letter is 9 wide. Delete and return close the first
// two rows, a shift sits at each end of the third.
function tabletLayout(
  current: Layer,
  numberRow: boolean,
  dismissible: boolean,
): LayoutDef {
  const bottom = (to: Layer, label: string) =>
    dismissible
      ? [
          layer(to, label, 14),
          action(' ', 58),
          layer(to, label, 14),
          action('Dismiss', 14),
        ]
      : [layer(to, label, 18), action(' ', 64), layer(to, label, 18)]
  const rows: Record<Layer, Array<Array<KeyDef>>> = {
    letters: [
      ...(numberRow ? [chars('1234567890', 10)] : []),
      [...chars('qwertyuiop', 9), action('Backspace', 10)],
      [spacer(4), ...chars('asdfghjkl', 9), action('Enter', 15)],
      [
        action('Shift', 9),
        ...chars('zxcvbnm', 9),
        ...pairs(',!.?', 9),
        action('Shift', 10),
      ],
      bottom('numbers', '.?123'),
    ],
    numbers: [
      [...chars('1234567890', 9), action('Backspace', 10)],
      [spacer(4), ...chars('@#$&*()\'"', 9), action('Enter', 15)],
      [
        layer('symbols', '#+=', 9),
        ...chars('%-+=/;:,.', 9),
        layer('symbols', '#+=', 10),
      ],
      bottom('letters', 'ABC'),
    ],
    symbols: [
      [...chars('[]{}#%^*+=', 9), action('Backspace', 10)],
      [spacer(4), ...chars('_\\|~<>€£¥', 9), action('Enter', 15)],
      [
        layer('numbers', '123', 9),
        ...chars('•…§¶©®™°¢', 9),
        layer('numbers', '123', 10),
      ],
      bottom('letters', 'ABC'),
    ],
  }
  return { columns: 100, rows: rows[current] }
}

const KEYPAD_LETTERS = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ']

function keypadLayout(kind: Exclude<KeyboardLayout, 'text'>): LayoutDef {
  const digit = (n: number): KeyDef => ({
    type: 'char',
    value: String(n),
    sub: KEYPAD_LETTERS[n - 1],
    span: 1,
  })
  const corner: KeyDef =
    kind === 'decimal'
      ? { type: 'char', value: '.', span: 1 }
      : kind === 'tel'
        ? { type: 'char', value: '+', span: 1 }
        : spacer(1)
  return {
    columns: 3,
    rows: [
      [digit(1), digit(2), digit(3)],
      [digit(4), digit(5), digit(6)],
      [digit(7), digit(8), digit(9)],
      [
        corner,
        { type: 'char', value: '0', span: 1 },
        action('Backspace', 1),
      ],
    ],
  }
}

/* -------------------------------------------------------------------------- */
/* Editing the field                                                          */
/* -------------------------------------------------------------------------- */

const TEXT_INPUT_TYPES = new Set([
  'text',
  'search',
  'email',
  'url',
  'tel',
  'password',
  'number',
])

function isTextField(node: unknown): node is KeyboardField {
  if (node instanceof HTMLTextAreaElement) return true
  return node instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(node.type)
}

// Writes through the prototype setter and fires `input`, so React's
// onChange runs for a controlled field just as it does for typing.
function setFieldValue(
  field: KeyboardField,
  value: string,
  caret: number,
  init: InputEventInit,
) {
  const proto =
    field instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(field, value)
  // email and number inputs have no selection API; their caret stays at the end.
  if (field.selectionStart !== null) field.setSelectionRange(caret, caret)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, ...init }))
}

function editField(field: KeyboardField, key: string) {
  if (field.readOnly || field.disabled) return

  const value = field.value
  const start = field.selectionStart ?? value.length
  const end = field.selectionEnd ?? value.length
  const isArea = field instanceof HTMLTextAreaElement

  const insert = (text: string) => {
    const length = value.length - (end - start) + text.length
    if (field.maxLength >= 0 && length > field.maxLength) return
    setFieldValue(
      field,
      value.slice(0, start) + text + value.slice(end),
      start + text.length,
      {
        inputType: text === '\n' ? 'insertLineBreak' : 'insertText',
        data: text,
      },
    )
  }

  switch (key) {
    case 'Backspace': {
      if (start !== end) {
        setFieldValue(field, value.slice(0, start) + value.slice(end), start, {
          inputType: 'deleteContentBackward',
        })
        return
      }
      if (start === 0) return
      // An emoji or other astral character is two UTF-16 units; delete both.
      const unit = value.charCodeAt(start - 1)
      const size = unit >= 0xdc00 && unit <= 0xdfff && start > 1 ? 2 : 1
      setFieldValue(
        field,
        value.slice(0, start - size) + value.slice(start),
        start - size,
        { inputType: 'deleteContentBackward' },
      )
      return
    }
    case 'Enter':
      // A text field submits its form, as Enter does on a real keyboard.
      if (isArea) insert('\n')
      else field.form?.requestSubmit()
      return
    default:
      if (Array.from(key).length === 1) insert(key)
  }
}

// The character a key types: with shift, a capital or the upper glyph of a
// two-glyph key.
function typedChar(def: Extract<KeyDef, { type: 'char' }>, shift: KeyboardShift) {
  if (shift === 'off') return def.value
  return def.shifted ?? def.value.toUpperCase()
}

/* -------------------------------------------------------------------------- */
/* Keyboard                                                                   */
/* -------------------------------------------------------------------------- */

export interface KeyboardProps
  extends WithSx<Omit<React.ComponentProps<'div'>, 'children'>> {
  /**
   * The keyboard to draw: iPhone or iPad. `auto` picks by the keyboard’s
   * width: phone under 600px, tablet from there up.
   * @default 'auto'
   */
  device?: KeyboardDevice
  /** Full keyboard, or a phone keypad for numbers. @default 'text' */
  layout?: KeyboardLayout
  /**
   * Adds a row of digits above the letters, as Android keyboards do.
   * @default false
   */
  numberRow?: boolean
  /** Shift state. For controlled use. */
  shift?: KeyboardShift
  /** Starting shift state. For uncontrolled use. @default 'off' */
  defaultShift?: KeyboardShift
  /** Called when shift changes the shift state. */
  onShiftChange?: (shift: KeyboardShift) => void
  /**
   * The field to type into. Without it the keyboard types into the focused
   * input or textarea.
   */
  target?: React.RefObject<KeyboardField | null>
  /**
   * Called for every key before it edits the field, with the key named as
   * `KeyboardEvent.key` names it: `'a'`, `'A'`, `' '`, `'Backspace'`,
   * `'Enter'`. Call `details.cancel()` to skip the edit.
   */
  onKey?: (key: string, details: KeyboardKeyDetails) => void
  /** Adds a hide-keyboard key to the tablet keyboard, which calls this. */
  onDismiss?: () => void
}

const ENTER_HINTS = new Set(['done', 'go', 'next', 'previous', 'search', 'send'])

/**
 * An on-screen keyboard laid out like the iPhone’s and iPad’s. It types into the
 * focused field without taking focus from it, so pair it with
 * `inputMode="none"` on the field to keep a phone’s own keyboard away.
 */
export function Keyboard({
  device = 'auto',
  layout = 'text',
  numberRow = false,
  shift: shiftProp,
  defaultShift = 'off',
  onShiftChange,
  target,
  onKey,
  onDismiss,
  ref,
  sx,
  'aria-label': ariaLabel = 'Keyboard',
  onPointerDown,
  onMouseDown,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: KeyboardProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [measured, setMeasured] = React.useState<Device | null>(null)
  const resolved = device === 'auto' ? measured : device

  const [shiftState, setShiftState] = React.useState(defaultShift)
  const shift = shiftProp ?? shiftState
  const setShift = (next: KeyboardShift) => {
    if (next === shift) return
    if (shiftProp === undefined) setShiftState(next)
    onShiftChange?.(next)
  }
  const lastShiftTap = React.useRef(0)

  const [currentLayer, setLayer] = React.useState<Layer>('letters')
  const [enterHint, setEnterHint] = React.useState<string | null>(null)
  const [held, setHeld] = React.useState<HeldKeys>(() => new Map())

  // The field that had focus when the current press began. A touch can blur
  // the field before the key fires; the key still types into it.
  const focusedAtPress = React.useRef<KeyboardField | null>(null)

  const resolveField = React.useCallback((): KeyboardField | null => {
    const active = document.activeElement
    const field =
      target?.current ?? (isTextField(active) ? active : focusedAtPress.current)
    return field?.isConnected ? field : null
  }, [target])

  React.useLayoutEffect(() => {
    if (device !== 'auto' || !rootRef.current) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      setMeasured(width < 600 ? 'phone' : 'tablet')
    })
    observer.observe(rootRef.current)
    return () => observer.disconnect()
  }, [device])

  // Return follows the enterKeyHint of the field in use.
  React.useEffect(() => {
    const readHint = () => {
      const hint = resolveField()?.enterKeyHint ?? ''
      setEnterHint(ENTER_HINTS.has(hint) ? hint : null)
    }
    readHint()
    document.addEventListener('focusin', readHint)
    document.addEventListener('focusout', readHint)
    return () => {
      document.removeEventListener('focusin', readHint)
      document.removeEventListener('focusout', readHint)
    }
  }, [resolveField])

  const shown: Device = resolved ?? 'phone'

  const emit = (key: string) => {
    const field = resolveField()
    let canceled = false
    onKey?.(key, {
      field,
      cancel: () => {
        canceled = true
      },
    })

    if (key === 'Shift') {
      const now = Date.now()
      const doubleTap = now - lastShiftTap.current < 350
      lastShiftTap.current = now
      if (shift === 'off') setShift('on')
      else if (shift === 'on' && doubleTap) setShift('locked')
      else setShift('off')
    } else if (key === 'Dismiss') {
      onDismiss?.()
    } else if (Array.from(key).length === 1 && shift === 'on') {
      setShift('off')
    }

    // A space after a number or symbol goes back to letters, as on iOS.
    if (key === ' ' && currentLayer !== 'letters') setLayer('letters')

    if (!canceled && field) editField(field, key)

    // A touch can still pull focus out of the field; put it back unless the
    // handler moved focus somewhere on purpose.
    const pressed = focusedAtPress.current
    const active = document.activeElement
    if (
      pressed?.isConnected &&
      active !== pressed &&
      (active === document.body || rootRef.current?.contains(active))
    ) {
      pressed.focus({ preventScroll: true })
    }
  }

  const press = (def: KeyDef) => {
    if (def.type === 'layer') setLayer(def.layer)
    else if (def.type === 'char') {
      emit(typedChar(def, shift))
    } else if (def.type === 'action') emit(def.action)
  }

  const keypad = layout !== 'text'
  const layoutDef = keypad
    ? keypadLayout(layout)
    : shown === 'tablet'
      ? tabletLayout(currentLayer, numberRow, onDismiss !== undefined)
      : phoneLayout(currentLayer, numberRow)

  // A physical shift held while the keyboard has focus capitalizes the
  // labels, as it would the typing.
  const heldShift = [...held.values()].includes('Shift')
  const context: KeyContext = {
    device: shown,
    keypad,
    shift: shift === 'off' && heldShift ? 'on' : shift,
    enterHint,
    held,
    press,
    emit,
  }

  // Mirrors the physical keyboard while focus is in this one. Only for
  // show: these presses do not type, since the field is not focused.
  const onHeldDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const { code, key } = event
    setHeld((map) =>
      map.get(code) === key ? map : new Map(map).set(code, key),
    )
    // Space would scroll the page from a focused keyboard.
    if (event.target === event.currentTarget && key === ' ') {
      event.preventDefault()
    }
  }
  const onHeldUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const { code, key } = event
    setHeld((map) => {
      // macOS sends no keyup for keys released while ⌘ is held.
      if (key === 'Meta') return new Map()
      if (!map.has(code)) return map
      const next = new Map(map)
      next.delete(code)
      return next
    })
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      // Focusable so the keyboard can mirror physical keys while it has
      // focus; the keys themselves stay out of the tab order.
      tabIndex={0}
      // Typing must never start a drawer swipe.
      data-drawer-no-drag=""
      data-device={shown}
      {...props}
      ref={(node) => {
        rootRef.current = node
        if (typeof ref === 'function') return ref(node)
        if (ref) ref.current = node
      }}
      // Keeps focus, and the caret, in the field while keys are pressed.
      onPointerDown={(event) => {
        onPointerDown?.(event)
        const active = document.activeElement
        focusedAtPress.current = isTextField(active) ? active : null
        event.preventDefault()
        // With no field in use, a press focuses the keyboard itself.
        if (!focusedAtPress.current && !target?.current) {
          event.currentTarget.focus({ preventScroll: true })
        }
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        event.preventDefault()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        onHeldDown(event)
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event)
        onHeldUp(event)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHeld(new Map())
        }
      }}
      {...stylex.props(
        styles.root,
        rootDevices[shown],
        keypad && styles.rootKeypad,
        resolved === null && styles.measuring,
        sx,
      )}
    >
      <div {...stylex.props(styles.rows, keypad && styles.keypadRows)}>
        {layoutDef.rows.map((row, rowIndex) => (
          <div
            key={`${currentLayer}-${rowIndex}`}
            {...stylex.props(styles.row, dynamic.columns(layoutDef.columns))}
          >
            {row.map((def, index) => (
              <KeyCell key={index} def={def} context={context} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Keys                                                                       */
/* -------------------------------------------------------------------------- */

/** Physical keys held down while focus is in the keyboard: code → key. */
type HeldKeys = ReadonlyMap<string, string>

interface KeyContext {
  device: Device
  keypad: boolean
  /** The shift the labels show: the real state, or `on` while a physical shift is held. */
  shift: KeyboardShift
  enterHint: string | null
  held: HeldKeys
  press: (def: KeyDef) => void
  emit: (key: string) => void
}

// Short forms, as on older Apple keyboards: the full words only fit on a
// keyboard far wider than most layouts give it.
const ACTION_NAMES: Record<Action, string> = {
  Backspace: 'delete',
  Enter: 'return',
  Shift: 'shift',
  ' ': 'space',
  Dismiss: 'hide keyboard',
}

const ICON = 16

// Whether a held physical key is this one. Keys match by character, since
// they move between layers: `@` lights up on the numbers layer.
function isHeld(def: KeyDef, held: HeldKeys) {
  if (held.size === 0) return false
  for (const key of held.values()) {
    if (def.type === 'char') {
      if (key.toLowerCase() === def.value.toLowerCase()) return true
      if (key === def.shifted) return true
    } else if (def.type === 'action' && key === def.action) {
      return true
    }
  }
  return false
}

function KeyCell({ def, context }: { def: KeyDef; context: KeyContext }) {
  const span = dynamic.span(def.span)

  if (def.type === 'spacer') {
    return <span aria-hidden {...stylex.props(span)} />
  }

  return <Key def={def} context={context} sx={span} />
}

/** A label that ends in an ellipsis rather than spilling out of its key. */
function Label({
  children,
  sx,
}: {
  children: React.ReactNode
  sx?: StyleXStyles
}) {
  return <span {...stylex.props(styles.label, sx)}>{children}</span>
}

function Key({
  def,
  context,
  sx,
}: {
  def: Exclude<KeyDef, { type: 'spacer' }>
  context: KeyContext
  sx?: StyleXStyles
}) {
  const { device, keypad, shift, enterHint } = context
  const [pressed, setPressed] = React.useState(false)
  const repeat = React.useRef<{ timer?: number; fired: boolean }>({
    fired: false,
  })
  const caps = shift !== 'off'
  const isBackspace = def.type === 'action' && def.action === 'Backspace'
  const held = isHeld(def, context.held)

  const stopRepeat = () => window.clearTimeout(repeat.current.timer)
  React.useEffect(() => stopRepeat, [])

  let label: React.ReactNode = null
  let ariaLabel: string | undefined
  let tone: keyof typeof tones = 'letter'
  let active = false

  if (def.type === 'char') {
    const typed = typedChar(def, shift)
    if (keypad) {
      label = (
        <span {...stylex.props(styles.keypadLabel)}>
          <span {...stylex.props(styles.keypadDigit)}>{def.value}</span>
          {def.sub !== undefined && (
            <Label sx={styles.keypadSub}>{def.sub}</Label>
          )}
        </span>
      )
      ariaLabel = def.value
      if (def.sub === undefined) tone = 'ghost'
    } else if (def.shifted !== undefined) {
      label = (
        <span {...stylex.props(styles.pair)}>
          <span {...stylex.props(styles.pairShifted)}>{def.shifted}</span>
          <span>{def.value}</span>
        </span>
      )
      ariaLabel = def.value
    } else {
      label = typed
    }
  } else if (def.type === 'layer') {
    label = <Label>{def.label}</Label>
    tone = 'function'
    ariaLabel = def.layer
  } else {
    const name = def.action
    ariaLabel = ACTION_NAMES[name]
    tone = name === ' ' ? 'letter' : 'function'

    if (name === 'Shift') {
      label =
        shift === 'locked' ? (
          <IconArrowBigUpLinesFilled size={ICON} />
        ) : shift === 'on' ? (
          <IconArrowBigUpFilled size={ICON} />
        ) : (
          <IconArrowBigUp size={ICON} />
        )
      active = caps
    } else if (name === 'Backspace') {
      label = <IconBackspace size={ICON} />
      if (keypad) tone = 'ghost'
    } else if (name === 'Enter') {
      if (enterHint) {
        label = <Label>{enterHint}</Label>
        tone = 'primary'
      } else {
        label =
          device === 'phone' ? (
            <IconCornerDownLeft size={ICON} />
          ) : (
            <Label>return</Label>
          )
      }
    } else if (name === 'Dismiss') {
      label = <IconKeyboardHide size={ICON} />
    }
  }

  const release = () => {
    setPressed(false)
    stopRepeat()
  }

  // StyleX types conditional token values as `unknown`, which `StyleXStyles`
  // rejects although they compile and apply correctly; hence the cast.
  const keyStyles = [
    styles.key,
    keyDevices[keypad ? 'keypad' : device],
    tones[tone],
    def.type === 'char' && !keypad && def.shifted === undefined
      ? charSizes[device]
      : functionSizes[keypad ? 'keypad' : device],
    sx,
  ] as StyleXStyles

  return (
    <Button
      variant={
        tone === 'primary' ? 'primary' : tone === 'ghost' ? 'ghost' : 'secondary'
      }
      // The keys sit outside the tab order: whoever reaches them with Tab
      // already has a keyboard. The keyboard itself takes focus instead.
      tabIndex={-1}
      aria-label={ariaLabel}
      aria-pressed={
        def.type === 'action' && def.action === 'Shift' ? caps : undefined
      }
      data-pressed={pressed || held ? '' : undefined}
      data-active={active ? '' : undefined}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        setPressed(true)
        if (!isBackspace) return
        // Holding delete repeats it after a pause, as on iOS.
        repeat.current.fired = false
        const tick = (delay: number) => {
          repeat.current.timer = window.setTimeout(() => {
            repeat.current.fired = true
            context.emit('Backspace')
            tick(80)
          }, delay)
        }
        tick(450)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={() => {
        if (isBackspace && repeat.current.fired) {
          repeat.current.fired = false
          return
        }
        context.press(def)
      }}
      sx={keyStyles}
    >
      {label}
    </Button>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  // A card, like `Panel`: the keys are tinted buttons on it.
  root: {
    position: 'relative',
    boxSizing: 'border-box',
    width: '100%',
    containerType: 'inline-size',
    borderRadius: radii._6,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    userSelect: 'none',
    WebkitUserSelect: 'none',
    touchAction: 'manipulation',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: borders.ring,
    outlineColor: colors.focusRing,
  },
  rootKeypad: {
    paddingInline: sizes._3,
  },
  // `auto` draws nothing until it has measured, so it never flashes the
  // wrong keyboard.
  measuring: {
    visibility: 'hidden',
  },
  rows: {
    display: 'flex',
    flexDirection: 'column',
  },
  keypadRows: {
    maxWidth: sizes._240,
    marginInline: 'auto',
  },
  row: {
    display: 'grid',
  },
  // Overrides on Button: grid-sized instead of pill-shaped, tight padding so
  // a letter keeps its room.
  key: {
    minWidth: 0,
    paddingInline: sizes._2,
    touchAction: 'manipulation',
    WebkitTouchCallout: 'none',
    outlineOffset: borders.hairline,
    // Instant, like a menu row: a fill that trails the finger feels laggy.
    transitionProperty: 'none',
  },
  label: {
    display: 'block',
    minWidth: 0,
    maxWidth: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  // Two glyphs on one key: the shifted one small on top.
  pair: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: sizes._1,
    fontSize: fontSizes.regular,
  },
  pairShifted: {
    fontSize: '0.8em',
    color: colors.textTertiary,
  },
  keypadLabel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: sizes._1,
    minWidth: 0,
    maxWidth: '100%',
  },
  keypadDigit: {
    fontSize: fontSizes.title3,
  },
  keypadSub: {
    minHeight: sizes._5,
    fontSize: fontSizes.mini,
    color: colors.textTertiary,
    letterSpacing: '0.08em',
  },
})

const dynamic = stylex.create({
  columns: (count: number) => ({
    gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
  }),
  span: (count: number) => ({
    gridColumn: `span ${count}`,
  }),
})

const rootDevices = stylex.create({
  phone: {
    // Half of a 6px gutter on each side of the outer keys.
    paddingInline: `calc(${sizes._3} / 2)`,
    paddingBlockStart: sizes._2,
    paddingBlockEnd: `max(${sizes._2}, env(safe-area-inset-bottom))`,
  },
  tablet: {
    paddingInline: sizes._2,
    paddingBlock: sizes._2,
  },
})

const keyDevices = stylex.create({
  phone: {
    height: controls.heightLg,
    // Half gutters, so neighbouring keys sit 6px apart and rows 10px apart.
    marginInline: `calc(${sizes._3} / 2)`,
    marginBlock: `calc(${sizes._5} / 2)`,
    borderRadius: radii._4,
  },
  tablet: {
    height: sizes._24,
    marginInline: sizes._2,
    marginBlock: sizes._2,
    borderRadius: radii._4,
  },
  keypad: {
    height: sizes._24,
    marginInline: `calc(${sizes._3} / 2)`,
    marginBlock: `calc(${sizes._3} / 2)`,
    borderRadius: radii._4,
  },
})

const charSizes = stylex.create({
  phone: { fontSize: fontSizes.large, fontWeight: fontWeights.normal },
  tablet: { fontSize: fontSizes.large, fontWeight: fontWeights.normal },
})

const functionSizes = stylex.create({
  phone: { fontSize: fontSizes.small },
  tablet: { fontSize: fontSizes.small },
  keypad: { fontSize: fontSizes.small },
})

// Hover is gated to real pointers so a tapped key does not stay tinted on a
// phone. Pressed and active states are restated under hover so they still
// show while the pointer is over the key.
const tones = stylex.create({
  letter: {
    backgroundColor: {
      default: colors.bgTint,
      ':hover': {
        default: colors.bgTint,
        [media.hover]: colors.bgTintHover,
      },
      '[data-pressed]': {
        default: colors.bgTintActive,
        ':hover': {
          default: colors.bgTintActive,
          [media.hover]: colors.bgTintActive,
        },
      },
    },
  },
  // Shift, delete, return and the layer keys: the same fill with quieter
  // text, so the letters lead. An active shift takes the pressed fill.
  function: {
    color: {
      default: colors.textSecondary,
      '[data-active]': colors.textPrimary,
    },
    backgroundColor: {
      default: colors.bgTint,
      ':hover': {
        default: colors.bgTint,
        [media.hover]: colors.bgTintHover,
      },
      '[data-active]': {
        default: colors.bgTintActive,
        ':hover': {
          default: colors.bgTintActive,
          [media.hover]: colors.bgTintActive,
        },
      },
      '[data-pressed]': {
        default: colors.bgTintActive,
        ':hover': {
          default: colors.bgTintActive,
          [media.hover]: colors.bgTintActive,
        },
      },
    },
  },
  primary: {
    backgroundColor: {
      default: colors.brandBg,
      ':hover': {
        default: colors.brandBg,
        [media.hover]: colors.brandBgHover,
      },
      '[data-pressed]': {
        default: colors.brandBgActive,
        ':hover': {
          default: colors.brandBgActive,
          [media.hover]: colors.brandBgActive,
        },
      },
    },
  },
  // Keypad corners: no fill until pressed.
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: 'transparent',
        [media.hover]: colors.bgHover,
      },
      '[data-pressed]': {
        default: colors.bgActive,
        ':hover': {
          default: colors.bgActive,
          [media.hover]: colors.bgActive,
        },
      },
    },
  },
})
