/* ---------------------------------------------------------------
   EcoCool — language switcher (EN / 繁中)
   - Dual-language markup: <span lang="en">…</span><span lang="zh">…</span>
   - CSS handles which one is visible based on <html lang>
   - JS swaps attribute, persists, updates placeholders/aria via data-*
   --------------------------------------------------------------- */

(function () {
  const STORAGE_KEY = "ecocool.lang";
  const DEFAULT = "en";

  function detect() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "zh") return stored;
    const nav = (navigator.language || "").toLowerCase();
    if (nav.startsWith("zh")) return "zh";
    return DEFAULT;
  }

  function apply(lang) {
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-Hant" : "en");
    document.documentElement.setAttribute("data-lang", lang);
    localStorage.setItem(STORAGE_KEY, lang);

    // Translate attributes via data-en-<attr> / data-zh-<attr>
    const attrs = ["placeholder", "aria-label", "title", "alt"];
    document.querySelectorAll("[data-en-placeholder],[data-zh-placeholder],[data-en-aria-label],[data-zh-aria-label],[data-en-title],[data-zh-title],[data-en-alt],[data-zh-alt]").forEach(el => {
      attrs.forEach(a => {
        const key = `${lang}-${a}`;
        const v = el.dataset[`${lang}${a.replace(/-/g, "")}`];
        if (v != null) el.setAttribute(a, v);
      });
    });

    // toggle indicator
    document.querySelectorAll(".lang-toggle").forEach(t => {
      t.setAttribute("data-active", lang);
      t.setAttribute("aria-label", lang === "zh" ? "切換為英文" : "Switch to Chinese");
    });

    // notify (used by horizontal carousel, etc.)
    window.dispatchEvent(new CustomEvent("ecocool:lang", { detail: lang }));
  }

  function bindToggles() {
    document.querySelectorAll(".lang-toggle").forEach(t => {
      t.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-lang") === "zh" ? "en" : "zh";
        apply(next);
      });
    });
  }

  // boot
  apply(detect());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindToggles);
  } else {
    bindToggles();
  }

  window.EcoCool = window.EcoCool || {};
  window.EcoCool.lang = () => document.documentElement.getAttribute("data-lang") || DEFAULT;
})();
