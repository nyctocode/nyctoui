import { renderElement, type RenderProp } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import { IconCheck, IconCopy } from '@tabler/icons-react'
import * as React from 'react'

import { Button } from './button'
import type { ButtonProps } from './button'
import { borders } from '../styles/tokens.stylex'

type ButtonClickArgs = Parameters<NonNullable<ButtonProps['onClick']>>

/** State passed to `children` and `render` as a function. */
export interface CopyButtonState extends Record<string, unknown> {
  /** True for `timeout` ms after a successful copy. */
  copied: boolean
}

export interface CopyButtonProps
  extends Omit<ButtonProps, 'children' | 'value' | 'render'> {
  /**
   * Text to copy. Pass a function to read it at click time, such as the
   * current value of an input.
   */
  value: string | (() => string)
  /**
   * Content, or a function of the copy state that returns it. Defaults to a
   * copy icon that turns into a check, on a square button.
   */
  children?: React.ReactNode | ((state: CopyButtonState) => React.ReactNode)
  /** Copied state, when controlled. */
  copied?: boolean
  /** Copied state on mount, when uncontrolled. @default false */
  defaultCopied?: boolean
  /** Called with `true` after a copy and `false` when `timeout` runs out. */
  onCopiedChange?: (copied: boolean) => void
  /** Called when the clipboard refuses the write, e.g. on an insecure origin. */
  onCopyError?: (error: unknown) => void
  /** How long the copied state lasts, in ms. @default 1500 */
  timeout?: number
  /** Announced to screen readers after a copy. @default 'Copied' */
  copiedLabel?: string
  /**
   * Replaces the default `Button`, e.g. `render={<DropdownItem />}`. A
   * function receives the props and `{ copied }`.
   */
  render?: RenderProp<CopyButtonState>
}

/**
 * Copies text to the clipboard and shows that it did for a moment. A
 * `Button` by default; `children` can be a function of `{ copied }` to swap
 * a label or icon.
 */
export function CopyButton({
  value,
  children,
  copied: copiedProp,
  defaultCopied = false,
  onCopiedChange,
  onCopyError,
  timeout = 1500,
  copiedLabel = 'Copied',
  render,
  iconOnly,
  onClick,
  ...props
}: CopyButtonProps) {
  const [copiedState, setCopiedState] = React.useState(defaultCopied)
  const controlled = copiedProp !== undefined
  const copied = controlled ? copiedProp : copiedState
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const setCopied = (next: boolean) => {
    if (!controlled) setCopiedState(next)
    onCopiedChange?.(next)
  }

  const state = React.useMemo(() => ({ copied }), [copied])
  const usesDefaultContent = children === undefined

  const element = renderElement(
    'button',
    {
      ...props,
      // The default content is an icon alone, which would leave the button
      // without a name; give it one unless the caller already did.
      ...(usesDefaultContent &&
        props['aria-label'] === undefined &&
        props['aria-labelledby'] === undefined && { 'aria-label': 'Copy' }),
      // The default icon has no text beside it, so square the button. A
      // custom `render` may not be a Button, so it gets `iconOnly` only when
      // it was passed; even an undefined key would reach the DOM.
      ...(render
        ? iconOnly !== undefined && { iconOnly }
        : { iconOnly: iconOnly ?? usesDefaultContent }),
      onClick: async (...[event, details]: ButtonClickArgs) => {
        onClick?.(event, details)
        if (event.defaultPrevented) return
        try {
          // Missing outside secure contexts; the await throws there too.
          await navigator.clipboard.writeText(
            typeof value === 'function' ? value() : value,
          )
        } catch (error) {
          onCopyError?.(error)
          return
        }
        setCopied(true)
        // Copying again restarts the timer rather than ending it early.
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), timeout)
      },
      children: usesDefaultContent ? (
        copied ? (
          <IconCheck size={16} aria-hidden />
        ) : (
          <IconCopy size={16} aria-hidden />
        )
      ) : typeof children === 'function' ? (
        children(state)
      ) : (
        children
      ),
    },
    render ?? <Button />,
    state,
  )

  return (
    <>
      {element}
      {/* A changed label or icon is not announced, so say it in a live
          region. It sits outside the button to keep it out of the button’s
          name, and is fixed so it takes no space in a row. */}
      <span role="status" {...stylex.props(styles.srOnly)}>
        {copied ? copiedLabel : ''}
      </span>
    </>
  )
}

const styles = stylex.create({
  srOnly: {
    position: 'fixed',
    width: borders.hairline,
    height: borders.hairline,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
})
