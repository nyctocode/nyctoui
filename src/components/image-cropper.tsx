import * as React from 'react'
import {
  ImageCropper as UiImageCropper,
  ImageCropperFlip as UiImageCropperFlip,
  ImageCropperGrid as UiImageCropperGrid,
  ImageCropperHandle as UiImageCropperHandle,
  ImageCropperImage as UiImageCropperImage,
  ImageCropperRotate as UiImageCropperRotate,
  ImageCropperSelection as UiImageCropperSelection,
  ImageCropperViewport as UiImageCropperViewport,
  createImageCropperController,
} from '@ui-sdk/react/image-cropper'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import {
  IconFlipHorizontal,
  IconFlipVertical,
  IconRotateClockwise2,
  IconZoomIn,
  IconZoomOut,
} from '@tabler/icons-react'

import {
  borders,
  colors,
  media,
  motion,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'
import { Button } from './button'
import type { ButtonSize } from './button'
import { Slider, SliderControl, SliderThumb } from './slider'

export { cropImage } from '@ui-sdk/react/image'
export type { ImageCrop } from '@ui-sdk/react/image-cropper'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

type Controller = ReturnType<typeof createImageCropperController>

interface ImageCropperContextValue {
  controller: Controller
  zoom: number
  maxZoom: number
  mode: 'box' | 'frame'
  aspectRatio: number | undefined
  inactive: boolean
}

const ImageCropperContext =
  React.createContext<ImageCropperContextValue | null>(null)

function useImageCropper(part: string) {
  const context = React.use(ImageCropperContext)
  if (!context) throw new Error(`${part} must be placed inside an ImageCropper`)
  return context
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type ImageCropperProps = WithSx<
  Omit<React.ComponentProps<typeof UiImageCropper>, 'children'>
> & { children?: React.ReactNode }

/**
 * Chooses the part of an image to keep. The crop is a box in the image's
 * own pixels, with its rotation and flip, ready for `cropImage`. In `box`
 * mode a selection moves and resizes over the image; in `frame` mode the
 * selection stays still and the image pans and zooms under it, as in an
 * avatar editor. Name it with `aria-label`.
 */
export function ImageCropper({
  sx,
  children,
  controller: controllerProp,
  maxZoom = 3,
  mode = 'box',
  aspectRatio,
  disabled,
  ...props
}: ImageCropperProps) {
  const [ownController] = React.useState(() => createImageCropperController())
  const controller = controllerProp ?? ownController
  return (
    <UiImageCropper
      controller={controller}
      maxZoom={maxZoom}
      mode={mode}
      aspectRatio={aspectRatio}
      disabled={disabled}
      {...props}
      {...stylex.props(styles.root, sx)}
    >
      {(state) => (
        <ImageCropperContext
          value={{
            controller,
            zoom: state.zoom,
            maxZoom,
            mode,
            aspectRatio,
            inactive: state.disabled || state.loading || state.error,
          }}
        >
          {children}
        </ImageCropperContext>
      )}
    </UiImageCropper>
  )
}

/* -------------------------------------------------------------------------- */
/* Viewport                                                                   */
/* -------------------------------------------------------------------------- */

export type ImageCropperViewportProps = WithSx<
  React.ComponentProps<typeof UiImageCropperViewport>
>

/**
 * The well the image shows in. It fills its container's width; in `box`
 * mode its height follows the image, in `frame` mode the crop's
 * `aspectRatio`. Set a size through `sx` to fix it.
 */
export function ImageCropperViewport({
  sx,
  ...props
}: ImageCropperViewportProps) {
  const { mode, aspectRatio } = useImageCropper('ImageCropperViewport')
  return (
    <UiImageCropperViewport
      {...props}
      {...stylex.props(
        styles.viewport,
        mode === 'frame'
          ? [styles.viewportFrame, frameRatio.of(aspectRatio ?? 1)]
          : styles.viewportBox,
        sx,
      )}
    />
  )
}

export type ImageCropperImageProps = WithSx<
  React.ComponentProps<typeof UiImageCropperImage>
>

/** The image, turned and flipped with the crop. Give it `alt`. */
export function ImageCropperImage({ sx, ...props }: ImageCropperImageProps) {
  return (
    <UiImageCropperImage {...props} {...stylex.props(styles.image, sx)} />
  )
}

/* -------------------------------------------------------------------------- */
/* Selection                                                                  */
/* -------------------------------------------------------------------------- */

export interface ImageCropperSelectionProps
  extends WithSx<React.ComponentProps<typeof UiImageCropperSelection>> {
  /** Draws thirds across the selection while it is dragged. @default true */
  grid?: boolean
}

/**
 * The crop, drawn over the image with everything outside it dimmed. Drag
 * it, or focus it and use the arrow keys (Shift moves further). Round it
 * with `shape="circle"` on the root.
 */
export function ImageCropperSelection({
  grid = true,
  children,
  sx,
  ...props
}: ImageCropperSelectionProps) {
  return (
    <UiImageCropperSelection {...props} {...stylex.props(styles.selection, sx)}>
      {(state) => (
        <>
          {grid && <UiImageCropperGrid {...stylex.props(styles.grid)} />}
          {typeof children === 'function' ? children(state) : children}
        </>
      )}
    </UiImageCropperSelection>
  )
}

export type ImageCropperHandlePosition =
  | 'n'
  | 'e'
  | 's'
  | 'w'
  | 'ne'
  | 'nw'
  | 'se'
  | 'sw'

export type ImageCropperHandleProps = WithSx<
  React.ComponentProps<typeof UiImageCropperHandle>
>

/**
 * Resizes the selection from one edge or corner. Place it beside the
 * selection, not inside it. Corners are small squares, edges short bars.
 * Holding Shift keeps the current ratio.
 */
export function ImageCropperHandle({ sx, ...props }: ImageCropperHandleProps) {
  return (
    <UiImageCropperHandle {...props} {...stylex.props(styles.handle, sx)} />
  )
}

const ALL_HANDLES: ReadonlyArray<ImageCropperHandlePosition> = [
  'nw',
  'n',
  'ne',
  'e',
  'se',
  's',
  'sw',
  'w',
]
const CORNER_HANDLES: ReadonlyArray<ImageCropperHandlePosition> = [
  'nw',
  'ne',
  'se',
  'sw',
]

export interface ImageCropperHandlesProps {
  /** `corners` leaves the edges without handles. @default 'all' */
  handles?: 'all' | 'corners'
}

/**
 * Every handle at once: the eight edges and corners, or the four corners.
 * Draws nothing in `frame` mode, where the selection does not resize.
 */
export function ImageCropperHandles({ handles = 'all' }: ImageCropperHandlesProps) {
  const { mode } = useImageCropper('ImageCropperHandles')
  if (mode === 'frame') return null
  return (handles === 'all' ? ALL_HANDLES : CORNER_HANDLES).map((position) => (
    <ImageCropperHandle key={position} position={position} />
  ))
}

/* -------------------------------------------------------------------------- */
/* Controls                                                                   */
/* -------------------------------------------------------------------------- */

export type ImageCropperControlsProps = WithSx<React.ComponentProps<'div'>>

/** A row under the viewport for the zoom, rotate and flip controls. */
export function ImageCropperControls({
  sx,
  ...props
}: ImageCropperControlsProps) {
  return <div {...props} {...stylex.props(styles.controls, sx)} />
}

export interface ImageCropperZoomProps {
  /** Shows the zoom out and zoom in buttons at the ends. @default true */
  buttons?: boolean
  /** Names the slider. @default 'Zoom' */
  'aria-label'?: string
  sx?: StyleXStyles
}

/**
 * Zooms from 1, the largest crop the image allows, to the root's `maxZoom`,
 * about the crop's middle. A `Slider`, with a button at each end that steps
 * a tenth of the range. The wheel, a pinch, and the + and − keys zoom too.
 */
export function ImageCropperZoom({
  buttons = true,
  'aria-label': ariaLabel = 'Zoom',
  sx,
}: ImageCropperZoomProps) {
  const { controller, zoom, maxZoom, inactive } =
    useImageCropper('ImageCropperZoom')
  const step = (maxZoom - 1) / 10
  const setZoom = (next: number) =>
    controller.setZoom(Math.min(maxZoom, Math.max(1, next)))

  return (
    <div {...stylex.props(styles.zoom, sx)}>
      {buttons && (
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          aria-label="Zoom out"
          disabled={inactive || zoom <= 1}
          onClick={() => setZoom(zoom - step)}
          sx={styles.zoomButton}
        >
          <IconZoomOut size={16} aria-hidden />
        </Button>
      )}
      <Slider
        min={1}
        max={maxZoom}
        step={0.01}
        value={zoom}
        disabled={inactive}
        format={{ style: 'percent', maximumFractionDigits: 0 }}
        onValueChange={(value) =>
          setZoom(Array.isArray(value) ? value[0] : value)
        }
        sx={styles.zoomSlider}
      >
        <SliderControl>
          <SliderThumb aria-label={ariaLabel} />
        </SliderControl>
      </Slider>
      {buttons && (
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          aria-label="Zoom in"
          disabled={inactive || zoom >= maxZoom}
          onClick={() => setZoom(zoom + step)}
          sx={styles.zoomButton}
        >
          <IconZoomIn size={16} aria-hidden />
        </Button>
      )}
    </div>
  )
}

export interface ImageCropperRotateProps
  extends WithSx<React.ComponentProps<typeof UiImageCropperRotate>> {
  /** @default 'sm' */
  size?: ButtonSize
}

/**
 * Turns the image a quarter clockwise; R does the same, Shift R turns it
 * back. A ghost icon button unless you pass children.
 */
export function ImageCropperRotate({
  'aria-label': ariaLabel = 'Rotate',
  size = 'sm',
  children,
  sx,
  ...props
}: ImageCropperRotateProps) {
  return (
    <UiImageCropperRotate
      {...props}
      render={
        <Button
          iconOnly={children == null}
          size={size}
          variant="ghost"
          aria-label={children == null ? ariaLabel : undefined}
          sx={[styles.toolButton, sx]}
        />
      }
    >
      {children ?? <IconRotateClockwise2 size={16} aria-hidden />}
    </UiImageCropperRotate>
  )
}

export interface ImageCropperFlipProps
  extends WithSx<React.ComponentProps<typeof UiImageCropperFlip>> {
  /** @default 'sm' */
  size?: ButtonSize
}

/**
 * Mirrors the image left to right, or top to bottom with
 * `direction="vertical"`. The crop flips with it.
 */
export function ImageCropperFlip({
  direction = 'horizontal',
  'aria-label': ariaLabel,
  size = 'sm',
  children,
  sx,
  ...props
}: ImageCropperFlipProps) {
  const label =
    ariaLabel ??
    (direction === 'vertical' ? 'Flip vertically' : 'Flip horizontally')
  return (
    <UiImageCropperFlip
      direction={direction}
      {...props}
      render={
        <Button
          iconOnly={children == null}
          size={size}
          variant="ghost"
          aria-label={children == null ? label : undefined}
          sx={[styles.toolButton, sx]}
        />
      }
    >
      {children ??
        (direction === 'vertical' ? (
          // Tabler names its flips by the mirror line: a horizontal line
          // flips top to bottom.
          <IconFlipHorizontal size={16} aria-hidden />
        ) : (
          <IconFlipVertical size={16} aria-hidden />
        ))}
    </UiImageCropperFlip>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const circle = '[data-shape="circle"]'

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._6,
    minWidth: 0,
  },
  // A recessed well, so letterboxing around the image reads as the
  // cropper's own surface rather than part of the photo.
  viewport: {
    boxSizing: 'border-box',
    width: '100%',
    borderRadius: radii._4,
    backgroundColor: colors.bgTertiary,
    boxShadow: `inset 0 0 0 ${borders.hairline} ${colors.borderTranslucent}`,
    userSelect: 'none',
    touchAction: 'none',
    opacity: { default: 1, '[data-disabled]': 0.5 },
  },
  // Room around the image so handles on its edge stay inside the well.
  viewportBox: {
    padding: sizes._6,
    aspectRatio: 'var(--image-cropper-aspect-ratio, 4 / 3)',
  },
  viewportFrame: {
    padding: sizes._8,
  },
  image: {
    display: 'block',
    maxWidth: 'none',
    pointerEvents: 'none',
    opacity: { default: 1, '[data-loading]': 0 },
    transitionProperty: 'opacity',
    transitionDuration: {
      default: motion.regular,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  // A hairline edge, and a scrim that dims the image outside the crop.
  selection: {
    boxSizing: 'border-box',
    overflow: 'hidden',
    borderRadius: { default: 0, [circle]: radii.full },
    boxShadow: `inset 0 0 0 ${borders.hairline} ${colors.strokeOnImage}, 0 0 0 9999px ${colors.bgScrim}`,
    cursor: 'default',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: borders.ring,
    outlineColor: colors.focusRing,
  },
  // Thirds, shown only while something is dragged.
  grid: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    backgroundImage: `linear-gradient(to right, ${colors.strokeOnImageSubtle} ${borders.hairline}, transparent ${borders.hairline}), linear-gradient(to bottom, ${colors.strokeOnImageSubtle} ${borders.hairline}, transparent ${borders.hairline})`,
    backgroundSize: 'calc(100% / 3) 100%, 100% calc(100% / 3)',
    backgroundPosition: 'calc(100% / 3) 0, 0 calc(100% / 3)',
    opacity: { default: 0, '[data-dragging]': 1 },
    transitionProperty: 'opacity',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  // Light knobs, as on a slider: a square at a corner, a short bar on an
  // edge. A larger invisible box around each keeps it easy to grab.
  handle: {
    boxSizing: 'border-box',
    translate: '-50% -50%',
    width: {
      default: sizes._5,
      '[data-position="n"]': sizes._8,
      '[data-position="s"]': sizes._8,
      '[data-position="e"]': sizes._3,
      '[data-position="w"]': sizes._3,
    },
    height: {
      default: sizes._5,
      '[data-position="n"]': sizes._3,
      '[data-position="s"]': sizes._3,
      '[data-position="e"]': sizes._8,
      '[data-position="w"]': sizes._8,
    },
    borderRadius: radii._1,
    backgroundColor: colors.bgKnob,
    boxShadow: shadows.knob,
    // Resizing needs its direction shown; nothing else would say it.
    cursor: {
      default: 'nwse-resize',
      '[data-position="ne"]': 'nesw-resize',
      '[data-position="sw"]': 'nesw-resize',
      '[data-position="n"]': 'ns-resize',
      '[data-position="s"]': 'ns-resize',
      '[data-position="e"]': 'ew-resize',
      '[data-position="w"]': 'ew-resize',
      '[data-disabled]': 'default',
    },
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: borders.ring,
    outlineColor: colors.focusRing,
    '::before': {
      content: '""',
      position: 'absolute',
      inset: `calc(${sizes._4} * -1)`,
    },
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._2,
    minWidth: 0,
  },
  zoom: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._2,
    flexGrow: 1,
    minWidth: 0,
  },
  zoomSlider: {
    flexGrow: 1,
    minWidth: sizes._40,
    // The zoom has no label row, so the control sits alone in the grid.
    rowGap: 0,
  },
  zoomButton: {
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
    },
  },
  toolButton: {
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
    },
  },
})

const frameRatio = stylex.create({
  of: (ratio: number) => ({ aspectRatio: ratio }),
})
