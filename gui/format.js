"use strict";

var DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  showHeaderDates: true,
  showTurnFooter: true,
  contextRing: true,
  showElapsed: true,
});

/**
 * @param {Record<string, any> | null | undefined} raw
 */
function normalizeSettings(raw) {
  var s = raw && typeof raw === "object" ? raw : {};
  return {
    enabled: s.enabled !== false,
    showHeaderDates: s.showHeaderDates !== false,
    showTurnFooter: s.showTurnFooter !== false,
    contextRing: s.contextRing !== false,
    showElapsed: s.showElapsed !== false,
  };
}

/**
 * @param {number} ms
 * @returns {string}
 */
function formatElapsed(ms) {
  if (typeof ms !== "number" || !isFinite(ms) || ms < 0) return "";
  var sec = Math.round(ms / 1000);
  if (sec < 60) return sec + "s";
  var min = Math.floor(sec / 60);
  var rem = sec % 60;
  if (min < 60) return rem > 0 ? min + "m " + rem + "s" : min + "m";
  var hr = Math.floor(min / 60);
  return hr + "h " + (min % 60) + "m";
}

/**
 * @param {any} session
 * @param {any} modelInfo
 * @returns {{ used: number, limit: number, percent: number } | null}
 */
function computeContextUsage(session, modelInfo) {
  if (!session || !session.usage || !modelInfo || typeof modelInfo.contextLimit !== "number" || modelInfo.contextLimit <= 0) {
    return null;
  }
  var u = session.usage;
  var used =
    (Number(u.input) || 0) +
    (Number(u.output) || 0) +
    (Number(u.reasoning) || 0) +
    (Number(u.cacheRead) || 0) +
    (Number(u.cacheWrite) || 0);
  if (used <= 0) return null;
  var limit = modelInfo.contextLimit;
  var percent = Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
  return { used: used, limit: limit, percent: percent };
}

/**
 * @param {readonly any[]} turns
 * @param {string} messageId
 * @returns {{ timestamp: number, elapsedMs?: number } | null}
 */
function findTurnTiming(turns, messageId) {
  if (!Array.isArray(turns) || !messageId) return null;
  for (var i = 0; i < turns.length; i++) {
    var t = turns[i];
    if (t && t.messageId === messageId && typeof t.timestamp === "number" && t.timestamp > 0) {
      var prev = i > 0 ? turns[i - 1] : null;
      var elapsedMs =
        prev && prev.role === "user" && typeof prev.timestamp === "number" && prev.timestamp > 0 && t.timestamp >= prev.timestamp
          ? t.timestamp - prev.timestamp
          : undefined;
      return { timestamp: t.timestamp, elapsedMs: elapsedMs };
    }
  }
  return null;
}

module.exports = {
  DEFAULT_SETTINGS: DEFAULT_SETTINGS,
  normalizeSettings: normalizeSettings,
  formatElapsed: formatElapsed,
  computeContextUsage: computeContextUsage,
  findTurnTiming: findTurnTiming,
};
