import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  radii,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * Glyphs for keys that are drawn as symbols, as macOS shows them:
 * `<Kbd>{SpecialKeys.Cmd}</Kbd>`. Keys that read better as words (Esc, Home,
 * Page Up, Space) are not here; write those out.
 */
export const SpecialKeys = {
  Cmd: '⌘',
  Shift: '⇧',
  Option: '⌥',
  Ctrl: '⌃',
  Enter: '↵',
  Backspace: '⌫',
  Delete: '⌦',
  Tab: '⇥',
  CapsLock: '⇪',
  Up: '↑',
  Down: '↓',
  Left: '←',
  Right: '→',
} as const

export type SpecialKey = keyof typeof SpecialKeys

// Spoken names for the glyphs above, which screen readers cannot name.
const keyNames: Record<string, string> = {
  [SpecialKeys.Cmd]: 'Command',
  [SpecialKeys.Shift]: 'Shift',
  [SpecialKeys.Option]: 'Option',
  [SpecialKeys.Ctrl]: 'Control',
  [SpecialKeys.Enter]: 'Enter',
  [SpecialKeys.Backspace]: 'Backspace',
  [SpecialKeys.Delete]: 'Delete',
  [SpecialKeys.Tab]: 'Tab',
  [SpecialKeys.CapsLock]: 'Caps Lock',
  [SpecialKeys.Up]: 'Up',
  [SpecialKeys.Down]: 'Down',
  [SpecialKeys.Left]: 'Left',
  [SpecialKeys.Right]: 'Right',
}

export type KbdProps = WithSx<React.ComponentProps<'kbd'>>

/**
 * One key the user presses, drawn as a small keycap: `⌘`, `K`, `Esc`.
 * A glyph from `SpecialKeys` is spoken by its name and gets it as a `title`
 * unless one is passed.
 */
export function Kbd({ sx, title, children, ...props }: KbdProps) {
  const name = typeof children === 'string' ? keyNames[children] : undefined
  return (
    <kbd
      title={title ?? name}
      {...props}
      {...stylex.props(styles.key, sx)}
    >
      {name ? (
        // Screen readers skip or misread the glyphs, and most never read a
        // title, so the name is text they can reach and the glyph is hidden.
        <>
          <span aria-hidden>{children}</span>
          <span {...stylex.props(styles.srOnly)}>{name}</span>
        </>
      ) : (
        children
      )}
    </kbd>
  )
}

export type KbdGroupProps = WithSx<React.ComponentProps<'kbd'>>

/**
 * Keys pressed together, such as `⌘ K`. Renders a `<kbd>` around the `Kbd`s,
 * which is how HTML marks up a key combination.
 */
export function KbdGroup({ sx, ...props }: KbdGroupProps) {
  return <kbd {...props} {...stylex.props(styles.group, sx)} />
}

const styles = stylex.create({
  key: {
    // Holds the hidden name, so it can't stretch a scroll container.
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    // Square for one character, wider for words like `Esc`.
    minWidth: sizes._9,
    height: sizes._9,
    paddingInline: sizes._2,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderControl,
    borderRadius: radii._2,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.none,
    color: colors.textTertiary,
    whiteSpace: 'nowrap',
    userSelect: 'none',
  },
  srOnly: {
    position: 'absolute',
    width: borders.hairline,
    height: borders.hairline,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
  group: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._2,
    fontFamily: fonts.regular,
    fontSize: fontSizes.mini,
    color: colors.textTertiary,
    whiteSpace: 'nowrap',
  },
})
