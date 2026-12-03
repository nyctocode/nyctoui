import * as React from 'react'
import {
  Field as BaseField,
  FieldDescription as BaseFieldDescription,
  FieldError as BaseFieldError,
  FieldLabel as BaseFieldLabel,
} from '@ui-sdk/react/field'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  colors,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type TextControl = HTMLInputElement | HTMLTextAreaElement

/**
 * The live text of a field's control, for parts that show something about it
 * (such as `CharacterCounter`). It is a store rather than state so that typing
 * re-renders only the parts that subscribe, not the whole field.
 */
export interface FieldText {
  subscribe: (listener: () => void) => () => void
  getValue: () => string
  /** The field's text control, if it has one. */
  getControl: () => TextControl | null
  /** Marks the field invalid while a part reports its value is over a limit. */
  setOverLimit: (over: boolean) => void
}

const FieldTextContext = React.createContext<FieldText | null>(null)

/** The enclosing `Field`'s live text, or `null` outside a `Field`. */
export function useFieldText() {
  return React.use(FieldTextContext)
}

function findControl(root: HTMLElement | null): TextControl | null {
  return (
    root?.querySelector<TextControl>('textarea, input:not([type="hidden"])') ??
    null
  )
}

/** Groups an `Input` with its label and messages, and wires up the ARIA. */
export function Field({
  sx,
  invalid,
  ref,
  onInput,
  ...props
}: WithSx<React.ComponentProps<typeof BaseField>>) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [overLimit, setOverLimit] = React.useState(false)
  const [store] = React.useState(() => {
    let value = ''
    const listeners = new Set<() => void>()
    return {
      set(next: string) {
        if (next === value) return
        value = next
        for (const listener of listeners) listener()
      },
      text: {
        subscribe(listener) {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
        getValue: () => value,
        getControl: () => findControl(rootRef.current),
        setOverLimit,
      } satisfies FieldText,
    }
  })

  // Typing reaches the store through `onInput` below. Values set from code,
  // such as a controlled input cleared after submit, fire no event, so the
  // DOM is read again after every render; a parent that changes the value
  // re-renders the field too.
  React.useLayoutEffect(() => {
    const control = findControl(rootRef.current)
    if (control) store.set(control.value)
  })

  // A form reset restores default values without an input event.
  React.useEffect(() => {
    const form = rootRef.current?.closest('form')
    if (!form) return
    const onReset = () => {
      // The reset runs after the event, so read the value on the next task.
      setTimeout(() => {
        const control = findControl(rootRef.current)
        if (control) store.set(control.value)
      })
    }
    form.addEventListener('reset', onReset)
    return () => form.removeEventListener('reset', onReset)
  }, [store])

  return (
    <FieldTextContext value={store.text}>
      <BaseField
        {...props}
        invalid={overLimit ? true : invalid}
        ref={(node: HTMLDivElement | null) => {
          rootRef.current = node
          if (typeof ref === 'function') return ref(node)
          if (ref) ref.current = node
        }}
        onInput={(event) => {
          onInput?.(event)
          const target = event.target
          if (
            target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement
          ) {
            store.set(target.value)
          }
        }}
        {...stylex.props(styles.root, sx)}
      />
    </FieldTextContext>
  )
}

export function FieldLabel({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof BaseFieldLabel>>) {
  return <BaseFieldLabel {...props} {...stylex.props(styles.label, sx)} />
}

export function FieldDescription({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof BaseFieldDescription>>) {
  return (
    <BaseFieldDescription
      {...props}
      {...stylex.props(styles.message, styles.description, sx)}
    />
  )
}

/** Shown when the field is invalid. Use `match` to target one validity state. */
export function FieldError({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof BaseFieldError>>) {
  return (
    <BaseFieldError
      {...props}
      {...stylex.props(styles.message, styles.error, sx)}
    />
  )
}

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: sizes._3,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
  },
  label: {
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    color: {
      default: colors.textPrimary,
      '[data-disabled]': colors.textTertiary,
    },
  },
  message: {
    margin: 0,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
  },
  description: {
    color: colors.textTertiary,
  },
  // redInk: the `red` fill is 3.5:1 on white, too light for 12px text.
  error: {
    color: colors.redInk,
  },
})
