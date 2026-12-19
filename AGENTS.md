# Repository Guide & OpenCode Version Matrix

- **OpenCode Desktop `>= 2.6.0` (Rune / Psychoscript)**: active implementation in `gui/` (`gui/plugin.toml`, `gui/init.js`, `gui/format.js`, `gui/locales/*.json`). `package.json` `exports["./gui-experimental"]` points to `./gui/plugin.toml`.
- **OpenCode Desktop `<= 2.5.1` (Electron / SolidJS)**: frozen legacy implementation preserved in `legacy/electron-plugin/`.
