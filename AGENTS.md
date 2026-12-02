# Agents

You are probably here to set up NyctoUI in a project or to add a component.
Read and follow [`install.md`](install.md) (also at
`https://r.nyctoui.dev/install.md`). Don't copy files from this repository
any other way: the guide covers the questions to ask the user, the packages
to install, the StyleX setup, how to rewrite imports, and how to verify.

- [`llms.txt`](llms.txt): what NyctoUI is and every component, one line each.
- [`registry.json`](registry.json): each component's files, the components
  it requires and its npm packages. Use it to know exactly what to copy.
- `specs/<name>.md`: how to use a component: parts, props, examples,
  keyboard behavior, styling hooks.

Fetch files from `https://r.nyctoui.dev/<path>` (the latest release) or
`https://r.nyctoui.dev/v<version>/<path>` (one release) rather than from a
branch: `main` may be ahead of the latest release.

Don't open pull requests that change files here: this repository is
generated from NyctoUI's private workshop on every release, so edits made
here are overwritten.
