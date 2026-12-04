# NyctoUI

React components for dense, quiet product interfaces: the screens people keep
open all day. [ui-sdk](https://www.npmjs.com/package/@ui-sdk/react) does the
behavior and [StyleX](https://stylexjs.com) does the styling.

**NyctoUI is installed by your coding agent, not from npm.** Paste this into
Claude Code, Cursor or any agent that can read a URL and edit files:

```
Set up NyctoUI in this project. Follow https://r.nyctoui.dev/install.md
```

It asks where your components and styles should go, which tint your
neutrals should take (or all of them, to switch at runtime), and whether you
want a small demo, every component, or only the ones you name. Then it copies the
source into your project, ready to edit. After that, ask for components by
name or by what they do: "add a dropdown menu".

> NyctoUI is in beta (`0.1.0-beta.N`). Components may change between betas.

## What's here

| Path | What |
|---|---|
| [`install.md`](install.md) | The installation guide agents follow. |
| [`llms.txt`](llms.txt) | The index for LLMs: what NyctoUI is and every component. |
| [`registry.json`](registry.json) | Each component's files, the components it needs, and its npm packages. |
| [`specs/`](specs) | One spec per component: parts, props, examples, keyboard behavior. |
| [`src/components/`](src/components) | The component source. |
| [`src/styles/`](src/styles) | Design tokens, StyleX markers and the CSS reset. |

Everything is also served at [r.nyctoui.dev](https://r.nyctoui.dev), by
release: `r.nyctoui.dev/<path>` is the latest, `r.nyctoui.dev/v<version>/<path>`
a specific release, and `r.nyctoui.dev/versions.json` lists them.

## Without an agent

Follow [`install.md`](install.md) yourself. It is written for agents, but
every step is ordinary: install a few packages, add the StyleX plugin, copy
the files, and adjust two kinds of import.

## Contributing

This repository is published from NyctoUI's own workshop, and every file in
it is overwritten on each release. Issues are welcome; pull requests can't be
merged here, but a good one will be carried over by hand.

## License

[MIT](LICENSE)
