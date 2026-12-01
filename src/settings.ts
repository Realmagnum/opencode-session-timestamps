import { Schema } from "effect"

/** `auto` is the legacy friendly value kept so old stored settings still decode. */
export const FormatSchema = Schema.Union([
  Schema.Literal("auto"),
  Schema.Literal("friendly"),
  Schema.Literal("absolute"),
  Schema.Literal("relative"),
])
export type TimestampFormat = typeof FormatSchema.Type

export const StampModeSchema = Schema.Union([
  Schema.Literal("friendly"),
  Schema.Literal("absolute"),
  Schema.Literal("relative"),
])
export type StampMode = typeof StampModeSchema.Type

export const ClockSchema = Schema.Union([Schema.Literal("auto"), Schema.Literal("24h"), Schema.Literal("12h")])
export type TimestampClock = typeof ClockSchema.Type

export const TimestampSettingsSchema = Schema.Struct({
  /** Master switch: the sidebar toggle button in the window turns every date on and off. */
  enabled: Schema.optional(Schema.Boolean),
  /** Created and last-activity times in the session header. */
  header: Schema.Boolean,
  /** Last-activity time on every Home session row. */
  home: Schema.Boolean,
  /** Last-activity time on every sidebar session row. */
  sidebar: Schema.optional(Schema.Boolean),
  /** Send and answer times inside the transcript. */
  messages: Schema.Boolean,
  /** Context-usage rings in sidebar rows and tabs. */
  contextRing: Schema.optional(Schema.Boolean),
  /** Stamp mode for the session rows; `auto` is the old friendly value. */
  format: FormatSchema,
  /** Legacy sidebar switch, kept only so old settings keep their choice. */
  sidebarRelative: Schema.optional(Schema.Boolean),
  clock: ClockSchema,
})

export type StoredSettings = typeof TimestampSettingsSchema.Type

/** The master switch; optional so settings stored before it existed still show dates. */
export const datesEnabled = (settings: StoredSettings) => settings.enabled !== false

/** Context rings have their own switch, independent of the date switch. */
export const contextEnabled = (settings: StoredSettings) => settings.contextRing !== false

/**
 * One mode drives Home, sidebar and tab rows. Old settings stored `auto` plus
 * the sidebar-only boolean, so they are migrated here instead of being lost.
 */
export const stampMode = (settings: StoredSettings): StampMode => {
  switch (settings.format) {
    case "friendly":
    case "absolute":
    case "relative":
      return settings.format
    case "auto":
      return settings.sidebarRelative === false ? "friendly" : "relative"
  }
}

/** The style for stamps that name a moment: the header and the transcript. */
export const stampStyle = (settings: StoredSettings): "auto" | "absolute" =>
  stampMode(settings) === "absolute" ? "absolute" : "auto"

/** Session rows print elapsed time instead of a stamp only in relative mode. */
export const relativeRows = (settings: StoredSettings) => stampMode(settings) === "relative"

export const DEFAULT_SETTINGS: StoredSettings = {
  enabled: true,
  header: true,
  home: true,
  sidebar: true,
  messages: true,
  contextRing: true,
  format: "relative",
  sidebarRelative: true,
  clock: "auto",
}
