# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.4.0] - 2026-11-29

### Changed

- **One stamp-style dropdown instead of a relative-time checkbox.** **Format → Stamp style** now offers Friendly (`15:42`, `Yesterday, 09:05`), Always date + time and Relative (`49m`, `3h`, `2d`). The old `sidebarRelative` switch is gone; settings saved by 1.3.0 keep their choice — an absolute date stays absolute, and a switched-off relative stamp becomes Friendly. The header and transcript still show moments in time, not ages.
- **Relative mode now covers every session row** — Home, the sidebar and session tabs, not just the sidebar. The exact created and updated dates remain in the tooltip and tab hover preview.
- The settings preview follows the selected mode and shows the elapsed-time samples only in Relative mode.

---

## [1.3.0] - 2026-11-17

### Added

- **Relative time in the sidebar** — in the side-tabs layout a session row now reads `49m`, `3h`, `2d` (`now` under a minute) instead of the date, the way the Inbox layout already does. It has its own switch under **Format → Relative time in sidebar**, on by default; the tooltip still carries the exact created and updated times, and the settings preview gained a relative sample row.
- **Context rings in the Inbox layout** — the ring is appended to the trailing group of an Inbox row, between the status glyph and the row's own elapsed time. It follows the same **Context usage** switch and the same unique-title matching the sidebar uses, so rows sharing a title (and untitled ones) stay ringless.

---

## [1.2.3] - 2026-11-17

### Fixed

- **The window could hang while a response streamed.** The DOM observer watched `characterData` on the whole document, so every token of streamed text scheduled a full render pass, and each pass re-queried every container. Streaming is now ignored (only structure moves the stamps), passes are rate-limited to one per 250 ms instead of one per animation frame, and a session id is resolved once per pass instead of once per row.

---

## [1.2.2] - 2026-11-15

### Fixed

- **Rings missing on sessions from another server or directory.** The app syncs the provider/model catalog of the routed session's location only, so rows elsewhere read an empty `model.list` and could not resolve `limit.context`. The plugin now syncs that location's catalog on demand (once a minute per server + directory, alongside the app's own `location.provider.sync` / `location.model.sync`) and repaints when it lands. A completed sync also clears the negative usage cache, so a row that was tried before the catalog arrived gets a second chance.
- Verified against the app's built-in Context panel: `cpamp / gemini-3.8-flash-high` resolves to a 1,000,000 window there; those rows now show the ring instead of dropping it.

---

## [1.2.1] - 2026-11-15

### Fixed

- **Missing context rings on some sessions.** Those sessions remember a model that was renamed or removed from the catalog (for example `cpamp/gemini-3.8-flash-high` while the catalog now lists `google/gemini-3.8-flash`), so matching by exact `providerID` + model id found no `limit.context` and the ring was dropped. The lookup now falls back to the bare model name after dropping a provider path and a reasoning-variant suffix (`-high`, `-medium`, `-low`, `-minimal`, `-max`, `-thinking`, `-xhigh`), preferring the same provider. It also falls back to the session's own model when the last assistant message carries none.

---

## [1.2.0] - 2026-11-15

### Added

- **Context rings on Home** — Home session rows now show the same ring as the sidebar and tabs, placed next to the last-activity stamp; it follows the Context usage switch, not the Home date switch.
- **Light theme support** — every injected surface now reads the app's theme variables, with `light-dark()` fallbacks for the cases where a variable is missing: muted text and borders, hover washes, the ring track, and a darker purple accent and Plugin badge on light backgrounds.

---

## [1.1.0] - 2026-11-15

### Added

- **Context usage rings** — every sidebar row and session tab shows how much of the model's context window the session's last answer used, with the same 14px ring the session header draws. Neutral below 80%, amber from 80%, red from 95%; the tooltip names the percentage, the used tokens and the model limit.
- **Ring switch in the sidebar header** — a second ghost button beside the clock hides or shows the rings, independent of the date switch.
- **Separate Settings section** — "Context usage" with its own switch, so rings and dates can be enabled independently.
- Data comes from the last assistant message's token usage and the model catalog's `limit.context`; rows whose messages are not loaded fetch `session.context` lazily (two at a time, cached by `time.updated`, recent sessions only).

### Changed

- The sidebar and tab date now sit in a trailing cluster immediately before the status dot, leaving room for the ring between them.

---

## [1.0.0] - 2026-11-14

### Added

- **Session header timestamps** — created and last-activity times in the official `session.header` slot, with the full timestamp in the tooltip; compact mode keeps only the last activity.
- **Home and sidebar session rows** — a right-aligned last-activity stamp. Sidebar rows are matched to sessions by unique title (their DOM carries no session id), duplicate titles are skipped.
- **Session tabs** — a compact clock that reserves the app's 24px status area, so unread/attention dots and the close button never overlap it; hidden on hover and in narrow tabs.
- **Tab hover preview** — separate **Created** and **Updated** lines with localized full dates, appended to the app's portal.
- **Transcript turns** — `sent → answered` clock above each user message, derived from `message.time.created/completed`; running turns show the send time only.
- **Quick switch** — a clock button beside the sidebar toggle turns every date on and off without opening Settings (dimmed when off).
- **Settings → Session Timestamps** — master switch, per-surface toggles, friendly (`15:42`, `Yesterday, 09:05`, `12 Nov, 15:42`) or always-absolute dates, 12/24-hour clock, and a localized live preview.
- **i18n** — English and Russian catalogs with an automatic English fallback and a key-parity test.
- **Bounded index** — times for Home/sidebar rows not loaded into the synced store come from a 500-session-per-server `session.list` index, refreshed on execution/rename/archive events.
