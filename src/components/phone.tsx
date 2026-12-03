import type * as React from 'react'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  device,
  fontWeights,
  fonts,
  layers,
  lineHeights,
  shadows,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/* -------------------------------------------------------------------------- */
/* Phone                                                                      */
/* -------------------------------------------------------------------------- */

export interface PhoneProps extends WithSx<React.ComponentProps<'div'>> {
  /**
   * Theme of the screen, set as its `color-scheme`. Leave it out to follow
   * the page. The frame always follows the page, as a Panel does.
   */
  appearance?: 'light' | 'dark'
  /**
   * Ref to the screen element, for measuring it or placing UI of your own
   * on it. It does not confine popups: a Drawer or Dialog opens in the
   * browser's top layer and covers the whole window, whatever its
   * `container`. Draw a sheet on the screen itself instead.
   */
  screenRef?: React.Ref<HTMLDivElement>
}

/**
 * An iPhone drawn to scale: a card-surface frame around a screen with the
 * Dynamic Island and home indicator. Children render on the 402 × 874 screen at 1:1, as a page
 * would in Safari, and the whole device scales to the width it is given.
 * Set that width with `sx`; it defaults to life size, capped at the parent.
 */
export function Phone({
  appearance,
  screenRef,
  sx,
  children,
  ...props
}: PhoneProps) {
  return (
    <div {...props} {...stylex.props(styles.root, sx)}>
      <div {...stylex.props(styles.body)}>
        <div
          ref={screenRef}
          {...stylex.props(
            styles.screen,
            appearance === 'light' && styles.light,
            appearance === 'dark' && styles.dark,
          )}
        >
          {children}
          <span aria-hidden {...stylex.props(styles.island)} />
          <span aria-hidden {...stylex.props(styles.homeIndicator)} />
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Status bar                                                                 */
/* -------------------------------------------------------------------------- */

export interface PhoneStatusBarProps
  extends WithSx<React.ComponentProps<'div'>> {
  /** The clock. Apple shows 9:41 in every product shot. @default '9:41' */
  time?: string
}

/**
 * The clock, signal, Wi-Fi and battery either side of the island. It floats
 * over the screen, as iOS draws it, so content scrolls underneath. Hidden
 * from assistive technology: none of it is real.
 */
export function PhoneStatusBar({
  time = '9:41',
  sx,
  ...props
}: PhoneStatusBarProps) {
  return (
    <div aria-hidden {...props} {...stylex.props(styles.statusBar, sx)}>
      <span {...stylex.props(styles.ear)}>
        <span {...stylex.props(styles.time)}>{time}</span>
      </span>
      <span {...stylex.props(styles.ear, styles.earEnd)}>
        <span {...stylex.props(styles.indicators)}>
          <SignalGlyph />
          <WifiGlyph />
          <BatteryGlyph />
        </span>
      </span>
    </div>
  )
}

// Drawn to match the iOS glyphs at 12pt tall. currentColor throughout, so
// they follow the screen's text color in either theme.
function SignalGlyph() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
      <rect x="0" y="7.5" width="3" height="4.5" rx="1" />
      <rect x="5" y="5" width="3" height="7" rx="1" />
      <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  )
}

function WifiGlyph() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
      {/* Two arcs and a wedge, all centred on (8, 11.5). */}
      <path
        d="M1.2 4.7a9.6 9.6 0 0 1 13.6 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M3.8 7.3a5.9 5.9 0 0 1 8.4 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M8 11.5 5.7 9.2a3.25 3.25 0 0 1 4.6 0Z" />
    </svg>
  )
}

function BatteryGlyph() {
  return (
    <svg width="27" height="12" viewBox="0 0 27 12" fill="currentColor">
      <rect
        x="0.5"
        y="0.5"
        width="23"
        height="11"
        rx="3.5"
        fill="none"
        stroke="currentColor"
        opacity="0.4"
      />
      <rect x="2" y="2" width="20" height="8" rx="2" />
      <path d="M25 4v4a2 2 0 0 0 0-4Z" opacity="0.4" />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export type PhoneContentProps = WithSx<React.ComponentProps<'div'>>

/**
 * A full-screen scroller padded by the safe areas, so content starts below
 * the status bar and ends above the home indicator but scrolls under both.
 */
export function PhoneContent({ sx, ...props }: PhoneContentProps) {
  return <div {...props} {...stylex.props(styles.content, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  // Holds the layout box. The device inside is laid out at life size and
  // scaled to fit, so the screen stays 402px wide for its content however
  // large the phone is drawn.
  root: {
    position: 'relative',
    flexShrink: 0,
    width: device.width,
    maxWidth: '100%',
    // Matches device.width / device.height; aspect-ratio takes numbers only.
    aspectRatio: '434 / 906',
    containerType: 'inline-size',
  },
  // A card surface, as Panel draws it: bgCard with a hairline ring and lift,
  // lighter than the page in dark mode. Not a model of the hardware.
  body: {
    position: 'absolute',
    insetBlockStart: 0,
    insetInlineStart: 0,
    boxSizing: 'border-box',
    width: device.width,
    height: device.height,
    padding: device.border,
    borderRadius: device.radius,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
    transformOrigin: '0 0',
    // 100cqi / 434px as a plain number: atan2 takes two lengths and tan
    // turns the angle back into their ratio, which calc() division of
    // lengths cannot yet do everywhere.
    transform: `scale(tan(atan2(100cqi, ${device.width})))`,
  },
  // The inner ring keeps the screen's edge visible where it and the frame
  // are the same white, in light mode.
  screen: {
    position: 'relative',
    isolation: 'isolate',
    // clip, not hidden: a hidden box can still be scrolled by focus, so a
    // drawer focusing its field mid-slide would shift the whole screen.
    overflow: 'clip',
    width: device.screenWidth,
    height: device.screenHeight,
    borderRadius: device.screenRadius,
    backgroundColor: colors.bgMain,
    boxShadow: `0 0 0 ${borders.hairline} ${colors.borderTranslucentStrong}`,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
  },
  light: { colorScheme: 'light' },
  dark: { colorScheme: 'dark' },

  // Dark in both themes: it stands for a cutout, and the clock and icons
  // either side read against it.
  island: {
    position: 'absolute',
    zIndex: layers.device,
    insetBlockStart: device.islandTop,
    insetInlineStart: '50%',
    width: device.islandWidth,
    height: device.islandHeight,
    borderRadius: device.islandHeight,
    backgroundColor: device.colorIsland,
    transform: 'translateX(-50%)',
    pointerEvents: 'none',
  },
  // 134 × 5pt, 8pt off the bottom edge.
  homeIndicator: {
    position: 'absolute',
    zIndex: layers.device,
    insetBlockEnd: 8,
    insetInlineStart: '50%',
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'currentColor',
    transform: 'translateX(-50%)',
    pointerEvents: 'none',
  },

  // Level with the island, one ear either side; each ear centres its content,
  // as iOS does on Dynamic Island phones.
  statusBar: {
    position: 'absolute',
    zIndex: 1,
    insetBlockStart: device.islandTop,
    insetInline: 0,
    display: 'grid',
    gridTemplateColumns: `1fr ${device.islandWidth} 1fr`,
    height: device.islandHeight,
    pointerEvents: 'none',
    userSelect: 'none',
  },
  ear: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  earEnd: { gridColumn: 3 },
  // 17pt semibold is the iOS clock. Heavier than component text by design:
  // this part reproduces system chrome, not NyctoUI's.
  time: {
    fontSize: 17,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.none,
    letterSpacing: '-0.02em',
    fontVariantNumeric: 'tabular-nums',
    paddingInlineStart: 6,
  },
  indicators: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    paddingInlineEnd: 4,
  },

  content: {
    boxSizing: 'border-box',
    height: '100%',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    paddingBlockStart: device.safeTop,
    paddingBlockEnd: device.safeBottom,
    // iOS shows no scrollbar until you scroll; a desktop one would eat into
    // the 402px the content was laid out for.
    scrollbarWidth: 'none',
  },
})
