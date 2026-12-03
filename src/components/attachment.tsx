import type * as React from 'react'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconFile, IconX } from '@tabler/icons-react'

import { Button, type ButtonProps } from './button'
import { Progress, ProgressTrack, ProgressValue } from './progress'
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
import { attachmentRoot } from '../styles/markers.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * Where a file is in its life: `idle` for a file that is simply there,
 * `uploading` while it transfers, `complete` once it has, and `error` when
 * the transfer failed.
 */
export type AttachmentStatus = 'idle' | 'uploading' | 'complete' | 'error'

export interface AttachmentProps extends WithSx<PartProps<'div'>> {
  /** Sets `data-status`, which tints the preview and meta for an error. @default 'idle' */
  status?: AttachmentStatus
}

/**
 * One file shown as a card: a preview, its name and a line of meta, with
 * actions at the end. A `<div>` by default; pass `render` for a link to the
 * file. Holds `AttachmentPreview`, `AttachmentContent` and
 * `AttachmentActions`.
 *
 * Attachment draws a file; it does not upload one. Pair it with FileUpload to
 * show the files someone chose, or use it alone for files already sent.
 */
export function Attachment({
  status = 'idle',
  render,
  sx,
  ...props
}: AttachmentProps) {
  return renderElement(
    'div',
    {
      'data-status': status,
      'aria-busy': status === 'uploading' || undefined,
      ...props,
      ...stylex.props(attachmentRoot, styles.root, sx),
    },
    render,
  )
}

export interface AttachmentPreviewProps
  extends WithSx<Omit<React.ComponentProps<'span'>, 'children'>> {
  /** An image to show in place of an icon, such as an object URL for the file. */
  src?: string
  /** A 16px icon for the file’s type. @default a plain file icon */
  children?: React.ReactNode
}

/**
 * The 32px tile at the start: a thumbnail when given `src`, otherwise the
 * file-type icon passed as `children`. Decorative; the name says what it is.
 */
export function AttachmentPreview({
  src,
  sx,
  children,
  ...props
}: AttachmentPreviewProps) {
  return (
    <span aria-hidden {...props} {...stylex.props(styles.preview, sx)}>
      {src ? (
        <img src={src} alt="" draggable={false} {...stylex.props(styles.image)} />
      ) : (
        (children ?? <IconFile size={16} />)
      )}
    </span>
  )
}

/** Stacks `AttachmentName` over `AttachmentMeta` or `AttachmentProgress`. */
export function AttachmentContent({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.content, sx)} />
}

/** The file name, on one line, cut short with an ellipsis. */
export function AttachmentName({
  sx,
  ...props
}: WithSx<React.ComponentProps<'span'>>) {
  return <span {...props} {...stylex.props(styles.name, sx)} />
}

/**
 * A line under the name: the size, the type, or what went wrong. It turns
 * red while the attachment’s `status` is `error`.
 */
export function AttachmentMeta({
  sx,
  ...props
}: WithSx<React.ComponentProps<'span'>>) {
  return <span {...props} {...stylex.props(styles.meta, sx)} />
}

export interface AttachmentProgressProps
  extends WithSx<Omit<React.ComponentProps<typeof Progress>, 'children'>> {
  /** Shows the percentage after the track. @default true */
  showValue?: boolean
}

/**
 * Upload progress in place of `AttachmentMeta`: a track and a percentage on
 * the same line, so the card keeps its height as the upload starts and ends.
 * Pass `value={null}` while the amount is unknown.
 */
export function AttachmentProgress({
  showValue = true,
  'aria-label': ariaLabel = 'Upload progress',
  sx,
  ...props
}: AttachmentProgressProps) {
  return (
    <Progress aria-label={ariaLabel} {...props} sx={[styles.progress, sx]}>
      <ProgressTrack sx={styles.track} />
      {showValue && <ProgressValue sx={styles.value} />}
    </Progress>
  )
}

/** Buttons at the end of the card, such as remove, retry or download. */
export function AttachmentActions({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.actions, sx)} />
}

export type AttachmentRemoveProps = Omit<
  ButtonProps,
  'variant' | 'size' | 'iconOnly'
>

/**
 * A small × that removes the attachment. Name it for the file, as in
 * `aria-label="Remove report.pdf"`. Inside a FileUpload list, use
 * `FileUploadItemRemove`, which names itself.
 */
export function AttachmentRemove({ children, ...props }: AttachmentRemoveProps) {
  // An icon alone has no name; 'Remove' is the fallback, a file name is better.
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined
  return (
    <Button variant="ghost" size="sm" iconOnly aria-label={named ? undefined : 'Remove'} {...props}>
      {children ?? <IconX size={16} aria-hidden />}
    </Button>
  )
}

const styles = stylex.create({
  // A card row: the same surface as Panel, with room for a 32px preview and
  // two lines of text at 8px padding.
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._5,
    minWidth: 0,
    padding: sizes._4,
    paddingInlineEnd: sizes._4,
    borderRadius: radii._5,
    backgroundColor: colors.bgCard,
    // Rendered as a link or button, the card takes the row hover over its
    // own surface, and the shared focus ring.
    backgroundImage: {
      default: 'none',
      ':is(a, button):hover': {
        default: null,
        [media.hover]: `linear-gradient(${colors.bgHover}, ${colors.bgHover})`,
      },
    },
    boxShadow: shadows.card,
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: borders.ring,
    cursor: 'default',
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    textDecoration: 'none',
    WebkitTapHighlightColor: 'transparent',
  },
  preview: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: controls.heightMd,
    height: controls.heightMd,
    overflow: 'hidden',
    borderRadius: radii._3,
    backgroundColor: {
      default: colors.bgTint,
      [stylex.when.ancestor('[data-status="error"]', attachmentRoot)]: `color-mix(in oklch, ${colors.red} 14%, transparent)`,
    },
    color: {
      default: colors.textTertiary,
      [stylex.when.ancestor('[data-status="error"]', attachmentRoot)]: colors.redInk,
    },
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    // A hairline inside the edge, so a white image still reads as a tile.
    outlineWidth: borders.hairline,
    outlineStyle: 'solid',
    outlineColor: colors.borderTranslucentStrong,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    borderRadius: radii._3,
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: sizes._1,
    flexGrow: 1,
    minWidth: 0,
  },
  name: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: 1.3,
    color: colors.textPrimary,
  },
  // The meta line and the progress line share one height, so swapping one
  // for the other doesn't move the name.
  meta: {
    display: 'block',
    minWidth: 0,
    height: sizes._8,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: fontSizes.mini,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: sizes._8,
    color: {
      default: colors.textTertiary,
      [stylex.when.ancestor('[data-status="error"]', attachmentRoot)]: colors.redInk,
    },
  },
  progress: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._4,
    height: sizes._8,
  },
  track: {
    flexGrow: 1,
    gridColumn: 'auto',
  },
  // Wide enough for "100%", so the track doesn't shift as digits change.
  value: {
    minWidth: '4ch',
    textAlign: 'end',
    fontSize: fontSizes.mini,
    lineHeight: sizes._8,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._1,
    flexShrink: 0,
  },
})
