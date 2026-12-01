import test from "node:test"
import assert from "node:assert/strict"
import {
  DEFAULT_SETTINGS,
  relativeRows,
  stampMode,
  stampStyle,
  type StoredSettings,
} from "../src/settings.ts"

const settings = (patch: Partial<StoredSettings> = {}): StoredSettings => ({ ...DEFAULT_SETTINGS, ...patch })

test("the default mode is relative on rows and friendly in the header", () => {
  assert.equal(stampMode(settings()), "relative")
  assert.equal(relativeRows(settings()), true)
  assert.equal(stampStyle(settings()), "auto")
})

test("each explicit mode wins over the legacy sidebar switch", () => {
  for (const mode of ["friendly", "absolute", "relative"] as const) {
    assert.equal(stampMode(settings({ format: mode, sidebarRelative: false })), mode)
    assert.equal(stampMode(settings({ format: mode, sidebarRelative: true })), mode)
  }
})

test("old settings keep their choice: absolute stays absolute, disabled relative becomes friendly", () => {
  assert.equal(stampMode(settings({ format: "auto", sidebarRelative: false })), "friendly")
  assert.equal(stampMode(settings({ format: "auto", sidebarRelative: true })), "relative")
  assert.equal(stampMode(settings({ format: "absolute", sidebarRelative: false })), "absolute")
  assert.equal(stampStyle(settings({ format: "absolute", sidebarRelative: false })), "absolute")
})

test("only relative mode prints elapsed time on Home, sidebar and tab rows", () => {
  assert.equal(relativeRows(settings({ format: "friendly" })), false)
  assert.equal(relativeRows(settings({ format: "absolute" })), false)
  assert.equal(relativeRows(settings({ format: "relative" })), true)
})
