import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

function loadCjs(relPath) {
  const code = fs.readFileSync(path.resolve(relPath), "utf8");
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports });
  return mod.exports;
}

const fmt = loadCjs("gui/format.js");

test("gui/format.js computes context usage and turn timings", () => {
  const usage = fmt.computeContextUsage(
    { usage: { input: 1000, output: 500, reasoning: 0, cacheRead: 500, cacheWrite: 0 } },
    { contextLimit: 10000 }
  );
  assert.deepEqual(JSON.parse(JSON.stringify(usage)), { used: 2000, limit: 10000, percent: 20 });

  const timing = fmt.findTurnTiming(
    [
      { messageId: "u1", role: "user", timestamp: 10000 },
      { messageId: "a1", role: "assistant", timestamp: 15500 },
    ],
    "a1"
  );
  assert.deepEqual(JSON.parse(JSON.stringify(timing)), { timestamp: 15500, elapsedMs: 5500 });
  assert.equal(fmt.formatElapsed(5500), "6s");
});

test("gui/plugin.toml and locales satisfy Psychoscript contract", () => {
  const toml = fs.readFileSync(path.resolve("gui/plugin.toml"), "utf8");
  assert.match(toml, /contract\s*=\s*"1\.22"/);

  const en = JSON.parse(fs.readFileSync(path.resolve("gui/locales/en.json"), "utf8"));
  const ru = JSON.parse(fs.readFileSync(path.resolve("gui/locales/ru.json"), "utf8"));
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ru).sort());

  for (const file of ["gui/init.js", "gui/format.js"]) {
    const src = fs.readFileSync(path.resolve(file), "utf8");
    assert.ok(Buffer.byteLength(src, "utf8") < 2 * 1024 * 1024);
    assert.doesNotMatch(src, /@opencode\/plugin\/gui|MutationObserver|document\.|export default|import\s+/);
  }
});
