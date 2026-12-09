/* LionCode — Shared PSA / Peugeot Sport Theme Slider Controller
 * Controls <html data-theme="pse|fusion|heritage"> across all site pages and syncs 3D viewer iframe.
 */
(function () {
  var THEMES = ["pse", "fusion", "heritage"];
  var META_COLORS = { pse: "#0b0d10", fusion: "#0b0e13", heritage: "#080d17" };
  var LABELS = {
    es: { pse: "PSE · 9X8", fusion: "Fusión PSA Sport", heritage: "Heritage · PTS" },
    fr: { pse: "PSE · 9X8", fusion: "Fusion PSA Sport", heritage: "Héritage · PTS" },
    en: { pse: "PSE · 9X8", fusion: "PSA Sport Fusion", heritage: "Heritage · PTS" },
    de: { pse: "PSE · 9X8", fusion: "PSA Sport Fusion", heritage: "Heritage · PTS" }
  };

  function getLang() {
    return (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
  }

  function resolveInitialTheme() {
    try {
      var qp = new URLSearchParams(window.location.search).get("theme");
      if (qp && THEMES.indexOf(qp) !== -1) return qp;
      var saved = localStorage.getItem("lioncode_theme");
      if (saved && THEMES.indexOf(saved) !== -1) return saved;
    } catch (_) {}
    var attr = document.documentElement.dataset.theme;
    return THEMES.indexOf(attr) !== -1 ? attr : "fusion";
  }

  var current = resolveInitialTheme();

  function syncIframe(theme) {
    var iframe = document.getElementById("viewer-iframe");
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage({ type: "lioncode-theme", theme: theme }, "*");
      } catch (_) {}
    }
  }

  function applyTheme(theme, persist) {
    if (THEMES.indexOf(theme) === -1) theme = "fusion";
    current = theme;
    var idx = THEMES.indexOf(theme);
    document.documentElement.dataset.theme = theme;

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", META_COLORS[theme] || "#0b0e13");

    if (persist) {
      try { localStorage.setItem("lioncode_theme", theme); } catch (_) {}
    }

    var langLabels = LABELS[getLang()] || LABELS.es;
    var text = langLabels[theme] || langLabels.fusion;

    document.querySelectorAll("[data-psa-range]").forEach(function (el) {
      el.value = String(idx);
    });
    document.querySelectorAll("[data-theme-pick]").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.dataset.themePick) === idx);
    });
    document.querySelectorAll("[data-theme-label]").forEach(function (el) {
      el.textContent = text;
    });

    syncIframe(theme);
  }

  function bindControls() {
    document.querySelectorAll("[data-psa-range]").forEach(function (range) {
      if (range.dataset.psaBound) return;
      range.dataset.psaBound = "1";
      range.addEventListener("input", function () {
        applyTheme(THEMES[Number(range.value)] || "fusion", true);
      });
      range.addEventListener("change", function () {
        applyTheme(THEMES[Number(range.value)] || "fusion", true);
      });
    });

    document.querySelectorAll("[data-theme-pick]").forEach(function (btn) {
      if (btn.dataset.psaBound) return;
      btn.dataset.psaBound = "1";
      btn.addEventListener("click", function () {
        applyTheme(THEMES[Number(btn.dataset.themePick)] || "fusion", true);
      });
    });

    var iframe = document.getElementById("viewer-iframe");
    if (iframe && !iframe.dataset.psaBound) {
      iframe.dataset.psaBound = "1";
      iframe.addEventListener("load", function () {
        syncIframe(current);
      });
    }

    applyTheme(current, false);
  }

  // Apply immediately to avoid flash of wrong palette
  document.documentElement.dataset.theme = current;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindControls);
  } else {
    bindControls();
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === "lioncode_theme" && ev.newValue && THEMES.indexOf(ev.newValue) !== -1) {
      applyTheme(ev.newValue, false);
    }
  });

  window.addEventListener("message", function (ev) {
    if (ev.data && ev.data.type === "lioncode-theme" && THEMES.indexOf(ev.data.theme) !== -1) {
      applyTheme(ev.data.theme, false);
    }
  });
})();
