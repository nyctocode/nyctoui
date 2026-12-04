# Image Cropper

> Chooses the part of an image to keep, by resizing a selection or by
> panning and zooming under a frame.

Source: `src/components/image-cropper.tsx`. Requires `Button`
(`button.tsx`) and `Slider` (`slider.tsx`). npm: `@tabler/icons-react`
(zoom, rotate, flip). Built on ui-sdk's Image Cropper
(`@ui-sdk/react/image-cropper`); `cropImage` comes from
`@ui-sdk/react/image`.

## When to use

A picture people upload and frame: an avatar, a cover image, a logo, a
product photo with a fixed aspect ratio.

Not for: editing an image (filters, drawing), or showing one (use an
`<img>` with `object-fit`).

## Good for

- Cropping a profile photo to a circle before upload.
- Framing a cover image for a blog post or a store banner.
- Trimming a product photo to a square in a marketplace listing.
- Choosing the part of a scanned document to keep in an expense app.

## Anatomy

```tsx
<ImageCropper>
  <ImageCropperViewport>
    <ImageCropperImage />
    <ImageCropperSelection />
    <ImageCropperHandles />
  </ImageCropperViewport>
  <ImageCropperControls>
    <ImageCropperZoom />
    <ImageCropperRotate />
    <ImageCropperFlip />
  </ImageCropperControls>
</ImageCropper>
```

## The crop

The crop is a box in the image’s own pixels (`{ x, y, width, height,
rotation, flipX, flipY }`), counted from the top left of the image as it
shows, turned and flipped. Read it from `onCropCommit`, or control it with
`crop` and `onCropChange`, and pass it to `cropImage(src, crop, options)`
for a file. A circle is still a box to the crop, so pass `shape: 'circle'`
to `cropImage` too.

## Parts and props

| Part | Description | Props |
|---|---|---|
| `ImageCropper` | Holds the crop and the image’s `src`. A `<div role="group">`. | `src`; `mode` (`'box'` default: resize a selection; `'frame'`: pan and zoom the image under a fixed frame); `aspectRatio` (free without one); `shape` (`'rectangle'` default, `'circle'`); `crop` / `defaultCrop` (`ImageCrop`); `onCropChange(crop, details)` (every drag step, and once the image loads); `onCropCommit(crop, details)` (once an interaction ends: for saving); `minWidth` / `minHeight` (image pixels); `maxZoom` (3); `disabled`; `controller` (from ui-sdk’s `createImageCropperController()`); `aria-label`; `sx`. |
| `ImageCropperViewport` | The well the image shows in; fills its container’s width. | `sx`. |
| `ImageCropperImage` | The `<img>`. | `alt`; `sx`. |
| `ImageCropperSelection` | The crop over the image, with the outside dimmed. A `<div role="slider">`. | `grid` (`true`: thirds while dragging); `sx`. |
| `ImageCropperHandles` | All the resize handles; nothing in frame mode. | `handles` (`'all'` default: eight; `'corners'`). |
| `ImageCropperHandle` | One resize handle, for a custom set. | `position` (`'n' \| 'ne' \| 'e' \| 'se' \| 's' \| 'sw' \| 'w' \| 'nw'`); `sx`. |
| `ImageCropperControls` | A row under the viewport. A `<div>`. | `sx`. |
| `ImageCropperZoom` | A `Slider` from 1 to `maxZoom`, with zoom-out and zoom-in buttons at its ends. | `buttons` (`true`); `aria-label` (`'Zoom'`); `sx`. |
| `ImageCropperRotate` | A ghost icon button that turns a quarter clockwise. | `size` (`'sm'`); `children` (a text label in place of the icon); `aria-label`; `sx`. |
| `ImageCropperFlip` | A ghost icon button that mirrors the image. | `direction` (`'horizontal'` default, `'vertical'`); `size`; `children`; `sx`. |

Also exported: `cropImage` and the types `ImageCrop`,
`ImageCropperHandlePosition` and the props of each part.

## Examples

A cover image in a fixed ratio:

```tsx
import {
  ImageCropper, ImageCropperHandles, ImageCropperImage, ImageCropperSelection, ImageCropperViewport,
} from 'nyctoui/image-cropper'

<ImageCropper aria-label="Cover image" src={src} aspectRatio={16 / 9} onCropCommit={setCrop}>
  <ImageCropperViewport>
    <ImageCropperImage alt="Your cover image" />
    <ImageCropperSelection />
    <ImageCropperHandles />
  </ImageCropperViewport>
</ImageCropper>
```

An avatar: a round frame over a panning image, saved as a 128px file:

```tsx
import {
  ImageCropperControls, ImageCropperRotate, ImageCropperZoom, cropImage,
} from 'nyctoui/image-cropper'
import type { ImageCrop } from 'nyctoui/image-cropper'

const [crop, setCrop] = React.useState<ImageCrop>()

<ImageCropper
  aria-label="Profile photo"
  src={photo}
  mode="frame"
  shape="circle"
  aspectRatio={1}
  onCropCommit={setCrop}
>
  <ImageCropperViewport>
    <ImageCropperImage alt="" />
    <ImageCropperSelection />
  </ImageCropperViewport>
  <ImageCropperControls>
    <ImageCropperZoom />
    <ImageCropperRotate aria-label="Rotate" />
  </ImageCropperControls>
</ImageCropper>
<Button
  variant="primary"
  onClick={async () => crop && upload(await cropImage(photo, crop, { width: 128, shape: 'circle' }))}
>
  Save avatar
</Button>
```

For a picked file, pass `URL.createObjectURL(file)` as `src` and revoke it
when it’s replaced.

## Behavior and accessibility

- The selection and handles are focusable. Arrow keys move or resize them
  (Shift for ten times as far), + and − zoom, R rotates (Shift+R back),
  Escape puts a drag back.
- In frame mode, drag the image, scroll or pinch to zoom.
- The selection is a `slider` named by the cropper’s `aria-label`.
- While the image loads, the viewport is empty; handle a failed load
  around the component (it renders nothing for a broken `src`).

## Styling

- The viewport is an inset well; outside the crop is dimmed. Thirds show
  while dragging. Handles are knob-colored with a shadow: squares at the corners, bars on the edges, each with a resize cursor.
- Controls are a `Slider` and ghost icon `Button`s, sized to sit under the
  viewport.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do set `aspectRatio` whenever the output has a fixed shape.
- Do save with `onCropCommit`, and crop on the client with `cropImage`
  before uploading.
- Do use the circle `shape` for avatars, so people see how the photo will
  look.
- Do give the image real `alt` text, and keep the zoom and rotate controls
  for people who can’t drag.
- Don't upscale: set `minWidth` / `minHeight` to the output size.
- Don't crop in the browser and throw the original away. Keep it, so people
  can crop again.
- Don't use a cropper when any shape is fine. Let people upload the image as
  it is.
