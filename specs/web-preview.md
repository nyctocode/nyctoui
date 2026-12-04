# Web Preview

> Shows a web page inside the app, with a loading state, a fallback for
> pages that can’t be framed, and how long the load took.

Source: `src/components/web-preview.tsx`. Requires `Button` (`button.tsx`)
and `Progress` (`progress.tsx`). npm: `@tabler/icons-react` (reload,
open). Plain parts render through `renderElement`
(`@ui-sdk/react/primitive`), so they take `render`.

## When to use

A page people should see without leaving the app: a bookmark, a deploy
preview, a link in a chat, a generated site.

Not for: content you control (render it directly), or pages you need to
script (a frame can’t reach across origins).

## Good for

- A live preview of a site in a website builder or a CMS.
- Bookmarks or links in a read-later app, opened in place.
- A deploy preview in a CI dashboard.
- A preview of an app built by an AI agent, beside the chat.

## Anatomy

```tsx
<WebPreview>
  <WebPreviewToolbar>
    <WebPreviewReload />
    <WebPreviewAddress />
    <WebPreviewOpen />
  </WebPreviewToolbar>
  <WebPreviewFrame>
    <WebPreviewLoading />
    <WebPreviewFallback />
  </WebPreviewFrame>
  <WebPreviewStats />
</WebPreview>
```

Every part but the frame is optional. Give the root a height; the frame
takes what the toolbar and stats leave.

## Parts and props

| Part | Description | Props |
|---|---|---|
| `WebPreview` | A `<div>` card holding the parts and their state; carries `data-status` and `aria-busy` while loading. | `src`; `blocked` (`false`: the page refuses to be framed; shows the fallback and loads nothing); `timeout` (10000 ms before the fallback shows); `onStatusChange(status, state)`; `render`; `sx`. |
| `WebPreviewToolbar` | A `<div>` row above the page. | `render`, `sx`. |
| `WebPreviewAddress` | The address: host in full, path dimmed. Children replace it. | `render`, `sx`. |
| `WebPreviewReload` | A ghost icon `Button` that reloads; takes `Button`’s props. | `aria-label` (`'Reload'`). |
| `WebPreviewOpen` | A ghost icon `ButtonLink` to the page in a new tab; takes `ButtonLink`’s props. | `aria-label` (`'Open in new tab'`). |
| `WebPreviewFrame` | The viewport and its `<iframe>`; props other than `children` and `sx` go to the iframe. | `title` (required: names the frame); `sandbox` (default `'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox'`); `referrerPolicy` (`'no-referrer'`); `children` (the overlays); `sx`. |
| `WebPreviewLoading` | Covers the frame during the first load and fades out when the page arrives. Children replace the label. | `render`, `sx`. |
| `WebPreviewFallback` | Covers the frame when the page is blocked or timed out; a status region with a link out. | `children` (`ReactNode \| (state) => ReactNode`); `render`, `sx`. |
| `WebPreviewStats` | A bar with the status, load time and transfer size where known. | `children` (`ReactNode \| (state) => ReactNode`); `render`, `sx`. |

Also exported:

- `useWebPreviewState()`: the state from any part inside `WebPreview`:
  `{ status, src, duration, transferred, requests, startedAt }`.
- `formatDuration(ms)`, `formatBytes(bytes)`: for custom stats.
- Types: `WebPreviewStatus` (`'idle' | 'loading' | 'loaded' | 'timeout' |
  'blocked'`), `WebPreviewState`, `WebPreviewProps`,
  `WebPreviewFrameProps`, `WebPreviewFallbackProps`,
  `WebPreviewStatsProps`.

## Examples

```tsx
import {
  WebPreview, WebPreviewAddress, WebPreviewFallback, WebPreviewFrame, WebPreviewLoading,
  WebPreviewOpen, WebPreviewReload, WebPreviewStats, WebPreviewToolbar,
} from 'nyctoui/web-preview'

<WebPreview src={bookmark.url} blocked={!probe.embeddable} sx={styles.preview}>
  <WebPreviewToolbar>
    <WebPreviewReload />
    <WebPreviewAddress />
    <WebPreviewOpen />
  </WebPreviewToolbar>
  <WebPreviewFrame title={bookmark.title}>
    <WebPreviewLoading />
    <WebPreviewFallback />
  </WebPreviewFrame>
  <WebPreviewStats />
</WebPreview>
```

Custom stats with a size your server measured:

```tsx
import { formatBytes, formatDuration } from 'nyctoui/web-preview'

<WebPreviewStats>
  {(state) =>
    state.status === 'loaded'
      ? `${formatDuration(state.duration ?? 0)} · ${formatBytes(probe.bytes)}`
      : 'Loading…'}
</WebPreviewStats>
```

A fallback worded by status:

```tsx
<WebPreviewFallback>
  {(state) =>
    state.status === 'blocked'
      ? 'This site doesn’t allow previews.'
      : 'This page is taking too long to load.'}
</WebPreviewFallback>
```

## What the browser reports

A frame tells the page around it very little. The load time is always
known: from setting `src` to the frame’s `load` event. A same-origin page
shares its timeline, so stats show every byte and request before `load`;
a cross-origin page reports its document size only when it sends
`Timing-Allow-Origin`. The browser also hides whether a site refuses to be
framed (`load` fires on its error page all the same), so check
`X-Frame-Options` and CSP `frame-ancestors` on your server and pass the
answer as `blocked`.

## Behavior and accessibility

- A reload keeps the old page on screen and sweeps a line along the top
  edge. If `load` hasn’t fired after `timeout`, the fallback appears; the
  page can still replace it if it arrives late.
- The frame needs a `title`. The root is `aria-busy` while loading, and the
  fallback is a status region, so a blocked or slow page is announced.
- The default sandbox lets a same-origin page lift its own sandbox; tighten
  `sandbox` for untrusted same-origin content.

## Styling

- A card surface with a toolbar and stats bar in 12px tertiary text; the
  loading line is a `Progress`.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do probe embeddability on the server and pass `blocked`.
- Do give every frame a `title` naming the page.
- Do give the root a height; the frame fills what the toolbar leaves.
- Do keep an Open button, so people can always see the page in a real tab.
- Do set `sandbox` to the least the page needs, especially for pages you
  don’t control.
- Don't frame pages that need the user’s login on another site; open them
  in a new tab.
- Don't hide the address. People should know which page they’re looking at.
