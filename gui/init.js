"use strict";

var plugin = require("@opencode/plugin");
var ui = require("@opencode/ui");
var fmt = require("./format");

module.exports = plugin.defineWindow(function (ctx) {
  var Sessions = ctx.GetService("Sessions");
  var Models = ctx.GetService("Models");
  var Timeline = ctx.GetService("Timeline");
  var Store = ctx.GetService("Store");
  var I18n = ctx.GetService("I18n");

  /** @type {StoreValue<any>} */
  var store = Store.Value("timestamps", fmt.DEFAULT_SETTINGS);
  var changed = ctx.CreateSignal();

  function getSettings() {
    return fmt.normalizeSettings(store.Get());
  }

  /**
   * @param {Record<string, any>} patch
   */
  function updateSettings(patch) {
    store.Set(fmt.normalizeSettings(Object.assign({}, getSettings(), patch)));
    changed.Fire();
  }

  ctx.AddSlot({
    id: "header-stamp",
    at: "session.header",
    order: 20,
    render: function (view, props) {
      var s = getSettings();
      if (!s.enabled || !props.sessionId) return null;
      var sess = Sessions.Get(props.sessionId, props.server);
      if (!sess) return null;
      var modelInfo =
        sess.usageProviderId && sess.usageModelId
          ? Models.Get(sess.usageProviderId, sess.usageModelId)
          : sess.providerId && sess.modelId
            ? Models.Get(sess.providerId, sess.modelId)
            : null;

      return view.Memo(
        "st-header",
        [
          props.sessionId,
          props.compact ? "1" : "0",
          sess.version,
          store.Version(),
          changed.Version(),
        ].join(":"),
        function () {
          if (!sess) return null;
          var items = [];
          if (s.showHeaderDates && (sess.updated || sess.created)) {
            var stamp = I18n.Date(
              sess.updated || sess.created || 0,
              props.compact ? "time" : "monthDayTime"
            );
            var tipParts = [];
            if (sess.created) tipParts.push(I18n.T("header.created") + ": " + I18n.Date(sess.created, "dateTime"));
            if (sess.updated) tipParts.push(I18n.T("header.updated") + ": " + I18n.Date(sess.updated, "dateTime"));
            items.push(
              ui.text(stamp, {
                size: 11,
                color: "text-weaker",
                mono: true,
                help: tipParts.join("\n"),
              })
            );
          }

          if (s.contextRing) {
            var ctxUsage = fmt.computeContextUsage(sess, modelInfo);
            if (ctxUsage) {
              /** @type {Color} */
              var tone =
                ctxUsage.percent >= 90
                  ? "status-danger"
                  : ctxUsage.percent >= 75
                    ? "status-warning"
                    : "icon-base";
              var helpText = I18n.T("header.context", {
                used: I18n.Number(ctxUsage.used, { notation: "compact" }),
                limit: I18n.Number(ctxUsage.limit, { notation: "compact" }),
                percent: ctxUsage.percent,
              });
              items.push(
                ui.row({ gap: 4, align: "center", help: helpText }, [
                  ui.progressCircle({ percentage: ctxUsage.percent, size: 14, progress: tone }),
                  !props.compact
                    ? ui.text(ctxUsage.percent + "%", { size: 11, color: "text-weaker", mono: true })
                    : null,
                ])
              );
            }
          }

          if (items.length === 0) return null;
          return ui.row({ gap: 8, align: "center" }, items);
        }
      );
    },
  });

  ctx.AddSlot({
    id: "turn-footer",
    at: "session.message.footer",
    order: 20,
    render: function (view, props) {
      var s = getSettings();
      if (!s.enabled || !s.showTurnFooter || !props.completed) return null;
      var turns = Timeline.Turns(props.sessionId);
      var tm = fmt.findTurnTiming(turns, props.messageId);
      if (!tm) return null;

      return view.Memo(
        "st-footer",
        [props.sessionId, props.messageId, tm.timestamp, store.Version(), changed.Version()].join(":"),
        function () {
          if (!tm) return null;
          var label = I18n.Date(tm.timestamp, "time");
          if (s.showElapsed && typeof tm.elapsedMs === "number" && tm.elapsedMs >= 1000) {
            label += " · " + fmt.formatElapsed(tm.elapsedMs);
          }
          return ui.row({ gap: 4, align: "center" }, [
            ui.icon("clock", { size: 11, color: "text-weaker" }),
            ui.text(label, {
              size: 11,
              color: "text-weaker",
              mono: true,
              help: I18n.Date(tm.timestamp, "dateTime"),
            }),
          ]);
        }
      );
    },
  });

  ctx.AddSlot({
    id: "sidebar-toggle",
    at: "sidebar.header",
    order: 20,
    render: function (view) {
      var s = getSettings();
      return view.Memo("st-sidebar-toggle", [s.enabled ? "1" : "0", store.Version()].join(":"), function () {
        return ui.iconButton({
          icon: "clock",
          label: I18n.T("settings.enabled"),
          help: I18n.T("settings.enabled"),
          size: "small",
          color: s.enabled ? "icon-base" : "icon-weaker",
          onPress: view.Handler(function () {
            updateSettings({ enabled: !getSettings().enabled });
          }),
        });
      });
    },
  });

  ctx.AddSettingsPage({
    id: "session-timestamps",
    title: I18n.T("settings.title"),
    description: I18n.T("settings.description"),
    icon: "clock",
    render: function (view) {
      return view.Memo("st-settings", [store.Version(), changed.Version()].join(":"), function () {
        var s = getSettings();
        return ui.col({ w: "full", gap: 16 }, [
          ui.settingsList({}, [
            ui.settingsRow(
              { id: "st-enabled", title: I18n.T("settings.enabled") },
              ui.switch({
                checked: s.enabled,
                onChange: view.Handler(function (ev) {
                  updateSettings({ enabled: Boolean(ev.checked) });
                }),
              })
            ),
            ui.settingsRow(
              { id: "st-header", title: I18n.T("settings.headerDates") },
              ui.switch({
                checked: s.showHeaderDates,
                onChange: view.Handler(function (ev) {
                  updateSettings({ showHeaderDates: Boolean(ev.checked) });
                }),
              })
            ),
            ui.settingsRow(
              { id: "st-footer", title: I18n.T("settings.turnFooter") },
              ui.switch({
                checked: s.showTurnFooter,
                onChange: view.Handler(function (ev) {
                  updateSettings({ showTurnFooter: Boolean(ev.checked) });
                }),
              })
            ),
            ui.settingsRow(
              { id: "st-elapsed", title: I18n.T("settings.elapsed") },
              ui.switch({
                checked: s.showElapsed,
                onChange: view.Handler(function (ev) {
                  updateSettings({ showElapsed: Boolean(ev.checked) });
                }),
              })
            ),
            ui.settingsRow(
              { id: "st-ring", title: I18n.T("settings.contextRing") },
              ui.switch({
                checked: s.contextRing,
                onChange: view.Handler(function (ev) {
                  updateSettings({ contextRing: Boolean(ev.checked) });
                }),
              })
            ),
          ]),
          ui.row({ w: "full", justify: "end" }, [
            ui.button({
              text: I18n.T("settings.reset"),
              variant: "outline",
              size: "small",
              onPress: view.Handler(function () {
                store.Set(fmt.DEFAULT_SETTINGS);
                changed.Fire();
              }),
            }),
          ]),
        ]);
      });
    },
  });
});
