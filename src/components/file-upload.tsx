import * as React from 'react'
import {
  FileInput as UiFileInput,
  FileInputDropzone as UiFileInputDropzone,
  FileInputItem as UiFileInputItem,
  FileInputItemRemove as UiFileInputItemRemove,
  FileInputList as UiFileInputList,
  FileInputTrigger as UiFileInputTrigger,
  createFileInputController,
  type FileInputController,
} from '@ui-sdk/react/file-input'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconUpload } from '@tabler/icons-react'

import { AttachmentRemove } from './attachment'
import { Button, type ButtonSize, type ButtonVariant } from './button'
import { fileUploadDropzone } from '../styles/markers.stylex'
import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  media,
  motion,
  radii,
  sizes,
} from '../styles/tokens.stylex'

export {
  createFileInputController as createFileUploadController,
  formatFileSize,
} from '@ui-sdk/react/file-input'
export type {
  FileInputController as FileUploadController,
  FileRejection,
} from '@ui-sdk/react/file-input'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

const FileUploadContext = React.createContext<FileInputController | null>(null)

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Takes files from a picker, a drop or a paste, checks them against
 * `accept`, `maxFiles` and `maxSize`, and submits them with a form when it has
 * a `name`. Uploading is up to the app: read the files from `onValueChange`
 * and show each one with an Attachment.
 *
 * Built on ui-sdk’s File Input, so it takes the same props, including
 * `multiple`, `validate`, `onReject` and a `controller`.
 */
export function FileUpload({
  controller: given,
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiFileInput>>) {
  const [own] = React.useState(createFileInputController)
  const controller = (given as FileInputController | undefined) ?? own

  return (
    <FileUploadContext value={controller}>
      <UiFileInput
        controller={controller}
        {...props}
        {...stylex.props(styles.root, sx)}
      />
    </FileUploadContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Drop zone                                                                  */
/* -------------------------------------------------------------------------- */

export interface FileUploadDropzoneProps
  extends WithSx<React.ComponentProps<typeof UiFileInputDropzone>> {
  /**
   * `dashed` draws the drop area as an outlined box of its own; `plain` adds
   * nothing until files are dragged over, for wrapping a composer or a panel
   * that should also take drops. @default 'dashed'
   */
  variant?: 'dashed' | 'plain'
  /**
   * Opens the file picker when the zone itself is pressed, not only its
   * trigger. Presses on buttons, links and text fields inside still do their
   * own thing. Keep a `FileUploadTrigger` inside for keyboard users.
   * @default true for `dashed`, false for `plain`
   */
  openOnClick?: boolean
}

/**
 * Where files can be dropped or pasted. Shows `data-dragging` while files are
 * over it, and `data-drag-reject` when they won’t be accepted, such as a
 * type `accept` rules out. Holds a `FileUploadIcon`, `FileUploadTitle`,
 * `FileUploadDescription` and `FileUploadTrigger`, or any content of yours.
 */
export function FileUploadDropzone({
  variant = 'dashed',
  openOnClick = variant === 'dashed',
  onClick,
  sx,
  ...props
}: FileUploadDropzoneProps) {
  const controller = React.use(FileUploadContext)

  return (
    <UiFileInputDropzone
      data-variant={variant}
      data-pressable={openOnClick || undefined}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !openOnClick) return
        const target = event.target as HTMLElement
        if (target.closest('button, a, input, textarea, select, [contenteditable], [data-slot="file-input-item"]')) return
        controller?.open()
      }}
      {...props}
      {...stylex.props(
        fileUploadDropzone,
        styles.dropzone,
        variant === 'dashed' ? styles.dashed : styles.plain,
        openOnClick && styles.pressable,
        sx,
      )}
    />
  )
}

export interface FileUploadIconProps
  extends WithSx<React.ComponentProps<'span'>> {
  /** A 16px icon. @default an upload arrow */
  children?: React.ReactNode
}

/** A 32px tile with an icon, above the title. Decorative. */
export function FileUploadIcon({ sx, children, ...props }: FileUploadIconProps) {
  return (
    <span aria-hidden {...props} {...stylex.props(styles.icon, sx)}>
      {children ?? <IconUpload size={16} />}
    </span>
  )
}

/** What to do, such as “Drop files here”. */
export function FileUploadTitle({
  sx,
  ...props
}: WithSx<React.ComponentProps<'p'>>) {
  return <p {...props} {...stylex.props(styles.title, sx)} />
}

/** What’s accepted, such as “PDF or PNG, up to 10 MB”. */
export function FileUploadDescription({
  sx,
  ...props
}: WithSx<React.ComponentProps<'p'>>) {
  return <p {...props} {...stylex.props(styles.description, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* -------------------------------------------------------------------------- */

export interface FileUploadTriggerProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiFileInputTrigger>, 'render' | 'children'>
  > {
  children?: React.ReactNode
  /** Button treatment. @default 'secondary' */
  variant?: ButtonVariant
  /** Button height. @default 'sm' */
  size?: ButtonSize
  /** Square the button for a single icon. Pass an `aria-label`. */
  iconOnly?: boolean
}

/**
 * A Button that opens the system file picker. The one keyboard stop for a
 * drop zone, so keep one inside it. Outside the FileUpload, connect it with
 * the same `controller`.
 */
export function FileUploadTrigger({
  variant = 'secondary',
  size = 'sm',
  iconOnly,
  sx,
  ...props
}: FileUploadTriggerProps) {
  return (
    <UiFileInputTrigger
      {...props}
      render={
        <Button
          variant={variant}
          size={size}
          iconOnly={iconOnly}
          sx={[styles.trigger, sx]}
        />
      }
    />
  )
}

/* -------------------------------------------------------------------------- */
/* List                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The chosen files, one `FileUploadItem` each. One Tab stop: the arrow keys
 * move between files, and Delete or Backspace removes the focused one. Name
 * it with an `aria-label`. Optional: an app that tracks uploads of its own
 * can render its Attachments anywhere instead.
 */
export function FileUploadList({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiFileInputList>>) {
  return <UiFileInputList {...props} {...stylex.props(styles.list, sx)} />
}

/**
 * One file in the list. Pass a function as `children` to get its `file` and
 * `index`, and draw it, usually as an Attachment.
 */
export function FileUploadItem({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiFileInputItem>>) {
  return <UiFileInputItem {...props} {...stylex.props(styles.item, sx)} />
}

/**
 * Removes its item’s file. Drawn as an `AttachmentRemove`, named for the
 * file and kept out of the Tab order, since the list handles the keys.
 */
export function FileUploadItemRemove({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof UiFileInputItemRemove>,
  'render' | 'className' | 'style'
>) {
  return (
    <UiFileInputItemRemove
      {...props}
      render={<AttachmentRemove>{children as React.ReactNode}</AttachmentRemove>}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const dragging = '[data-dragging]'
const reject = '[data-drag-reject]'
const pressableHover = ':is([data-pressable]:hover)'

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._4,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
  },
  dropzone: {
    position: 'relative',
    minWidth: 0,
    color: colors.textPrimary,
    opacity: { default: 1, '[data-disabled]': 0.5 },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    transitionProperty: 'background-color, border-color, outline-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  // A dashed hairline marks a place to drop, not a control. Dragging deepens
  // the line and fills the box with the tint; a file that won’t be accepted
  // turns both red.
  dashed: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: sizes._2,
    paddingBlock: sizes._12,
    paddingInline: sizes._8,
    borderWidth: borders.hairline,
    borderStyle: 'dashed',
    borderRadius: radii._6,
    // A press anywhere opens the picker, so hover says so, as on a row.
    borderColor: {
      default: colors.borderControl,
      [pressableHover]: { default: null, [media.hover]: colors.borderControlHover },
      [dragging]: colors.borderControlHover,
      [reject]: colors.red,
    },
    backgroundColor: {
      default: 'transparent',
      [pressableHover]: { default: null, [media.hover]: colors.bgTranslucent },
      [dragging]: colors.bgTint,
      [reject]: `color-mix(in oklch, ${colors.red} 6%, transparent)`,
    },
    textAlign: 'center',
  },
  // Nothing of its own until a drag, then a tint and a line inside the edge
  // of whatever it wraps.
  plain: {
    display: 'block',
    borderRadius: 'inherit',
    outlineStyle: { default: 'none', [dragging]: 'dashed' },
    outlineWidth: borders.hairline,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    outlineColor: {
      default: 'transparent',
      [dragging]: colors.borderControlHover,
      [reject]: colors.red,
    },
    backgroundColor: {
      default: 'transparent',
      [dragging]: colors.bgTint,
      [reject]: `color-mix(in oklch, ${colors.red} 6%, transparent)`,
    },
  },
  pressable: {
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
  },
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: controls.heightMd,
    height: controls.heightMd,
    marginBottom: sizes._4,
    borderRadius: radii._4,
    backgroundColor: colors.bgTint,
    color: {
      default: colors.textSecondary,
      [stylex.when.ancestor('[data-drag-reject]', fileUploadDropzone)]: colors.redInk,
    },
  },
  title: {
    margin: 0,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
    textWrap: 'balance',
  },
  description: {
    margin: 0,
    fontSize: fontSizes.mini,
    lineHeight: lineHeights.snug,
    color: colors.textTertiary,
    textWrap: 'balance',
  },
  // Inside a drop zone the button keeps clear of the text above; on its own
  // it sits flush, like any Button.
  trigger: {
    marginTop: {
      default: 0,
      [stylex.when.ancestor('[data-variant="dashed"]', fileUploadDropzone)]: sizes._4,
    },
  },
  // An empty list collapses, so the root's gap doesn't leave a space under
  // the drop zone.
  list: {
    display: { default: 'flex', ':not(:has([data-slot="file-input-item"]))': 'none' },
    flexDirection: 'column',
    gap: sizes._3,
    minWidth: 0,
    outlineStyle: 'none',
  },
  // A frame for the attachment drawn inside: the list moves focus between
  // items, so the ring sits on the item, at the card’s radius.
  item: {
    display: 'block',
    minWidth: 0,
    borderRadius: radii._5,
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: borders.ring,
  },
})
