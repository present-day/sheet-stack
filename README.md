# @present-day/sheet-stack

**Sheets and drawers that close on Back. While a sheet is open, Back, Android's back button and Safari's edge swipe close it instead of leaving the page.**

[![npm version](https://img.shields.io/npm/v/@present-day/sheet-stack?color=cb3837&logo=npm)](https://www.npmjs.com/package/@present-day/sheet-stack)
[![CI](https://github.com/present-day/sheet-stack/actions/workflows/ci.yml/badge.svg)](https://github.com/present-day/sheet-stack/actions/workflows/ci.yml)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@present-day/sheet-stack?label=gzip)](https://bundlephobia.com/package/@present-day/sheet-stack)
[![types](https://img.shields.io/npm/types/@present-day/sheet-stack)](https://www.npmjs.com/package/@present-day/sheet-stack)
[![license](https://img.shields.io/npm/l/@present-day/sheet-stack)](./LICENSE)

On a phone, Back is how people dismiss things. A web app that opens a sheet without telling history about it loses the whole page on that Back. sheet-stack gives each open sheet its own history entry, closes the top sheet when Back removes it, and cleans up after itself when the sheet closes any other way.

**[▶ Try it in Storybook](https://present-day.github.io/sheet-stack/)**

<picture>
  <source srcset="https://raw.githubusercontent.com/present-day/sheet-stack/main/docs/images/hero.webp" type="image/webp" />
  <img src="https://raw.githubusercontent.com/present-day/sheet-stack/main/docs/images/hero.gif" width="392" alt="A phone showing an inbox. A tap on a message opens it in a sheet, and a tap on View 4 photos stacks a photos sheet on top. Two taps on the browser's back arrow close the photos sheet, then the message, and the inbox stays on screen. Chips under the phone show the history entries: Inbox, Message, Photos, then Message and Inbox again." />
</picture>

## Why sheet-stack?

- ↩️ **Back closes the sheet, not the page**: one history entry per open sheet, a copy of the current URL, so the address bar never changes.
- 🗂️ **Stacks**: a sheet opened from a sheet gets its own entry, and each Back closes only the top one.
- 🧹 **No swallowed Backs**: closing a sheet with a tap, Escape or code removes its entry, so the next Back goes where people expect.
- 🧭 **Router friendly**: the router never sees the sheet's own steps, so a tap that closes a sheet and navigates is not undone.
- ✍️ **Unsaved changes**: `isDirty` keeps the sheet open on Back and hands you the moment to ask.
- 🪶 **Tiny, zero runtime dependencies**: one hook, about 1.8 KB gzipped, with `react` as the only peer. ESM, CJS and types.

## Install

```sh
bun add @present-day/sheet-stack
```

## `@present-day/sheet-stack/history`

```tsx
import { useBackClose } from '@present-day/sheet-stack/history'

function Sheet({ open, onOpenChange }) {
  useBackClose({ open, onClose: () => onOpenChange(false) })
  // …
}
```

Opening the sheet adds one history entry, a copy of the current URL. Back removes it and calls `onClose`. Closing the sheet any other way removes the entry itself, so the next Back is not swallowed. The router never sees these steps, so a tap that closes a sheet and navigates is not undone.

| Option | Type | |
|---|---|---|
| `open` | `boolean` | Whether the sheet is open |
| `onClose` | `() => void` | Called when Back closes the sheet |
| `enabled` | `boolean` | `false` leaves history alone, for sheets whose open state is already in the URL. Default `true` |
| `isDirty` | `() => boolean` | When true, Back keeps the sheet open and calls `onDirtyBack` instead |
| `onDirtyBack` | `() => void` | Show your discard prompt here |
| `suppressHistoryBackRef` | `MutableRefObject<boolean>` | Set to `true` before closing a sheet because the app is navigating, so its entry is not removed and the navigation is not undone |
| `ignoreNextPopstateRef` | `MutableRefObject<boolean>` | Set to `true` before a nested overlay drops its own entry, so this sheet stays open |

Sheets stack. Each entry records how many sheet entries sit below it (`sheetDepth(history.state)`), and Back closes the top sheet only.

Entries a sheet leaves behind, such as when a link inside a drawer navigates without closing it, are skipped on the way back and forward. After a reload with a sheet open, the first Back leaves the page rather than landing on the page's own entry.

Load one copy of the package per app. Its history listener is kept on `window` under a shared key, and a second copy would replace it.

## Development

```bash
bun run storybook   # http://localhost:6006 (toolbar: Theme)
bun run test
bun run build
```

The README animation is a frame-by-frame capture of the Storybook story, at 2x.

## Publishing (maintainers)

Bump `version`, then push a `vX.Y.Z` tag; `publish-npm.yml` runs the checks and publishes with npm trusted publishing (OIDC, no token).

## Made by Present Day

[Present Day](https://present.day) is a small New York studio that designs and builds apps that ship. See what else we've made, or hire us to build yours, at [present.day](https://present.day).

## License

[MIT](./LICENSE) © [Present Day](https://present.day)
