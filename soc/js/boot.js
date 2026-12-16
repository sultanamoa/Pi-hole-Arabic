/* SOC UI boot — runs synchronously in <head> before first paint. No inline script (CSP).
   Theme model: Pi-hole's 7 themes. Effective theme = per-browser override (soc.theme) or the Pi-hole setting
   (webserver.interface.theme, exposed by header meta). When the Pi-hole setting changes, the override is dropped,
   so Settings > Web interface and the top-bar menu stay in sync. LCARS loads the original lcars.css. */
(function () {
  "use strict";
  var d = document.documentElement;
  var THEMES = ["default-auto", "default-light", "default-dark", "default-darker", "high-contrast", "high-contrast-dark", "lcars"];
  function meta(n) { var m = document.querySelector('meta[name="' + n + '"]'); return m ? m.getAttribute("content") : ""; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } return null; }

  var lang = ls("soc.lang") || "ar"; if (lang !== "en" && lang !== "ar") lang = "ar";
  var server = meta("soc-server-theme"); if (THEMES.indexOf(server) < 0) server = "default-dark";
  var ov = ls("soc.theme");
  if (ov === "dark") ov = "default-dark"; else if (ov === "light") ov = "default-light";   // migrate v1 values
  var last = ls("soc.serverTheme");
  if (last && last !== server) ov = null;                                                 // Pi-hole setting changed → follow it
  ls("soc.serverTheme", server);
  if (THEMES.indexOf(ov) < 0) ov = null;
  ls("soc.theme", ov);
  var eff = ov || server;

  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function mode() {
    if (eff === "default-auto") return mq && !mq.matches ? "light" : "dark";
    return (eff === "default-light" || eff === "high-contrast") ? "light" : "dark";
  }
  var variant = eff === "default-darker" ? "deep" : (eff.indexOf("high-contrast") === 0 ? "hc" : "std");

  d.setAttribute("lang", lang);
  d.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
  d.setAttribute("data-pihole-theme", eff);
  if (eff === "lcars") {
    d.classList.add("soc-lcars");
    var base = (document.currentScript && document.currentScript.src) || "";
    var urls = (meta("soc-lcars") || "").split("|").filter(Boolean);
    if (base) urls.push(base.replace(/js\/boot\.js.*$/, "css/soc-lcars.css"));
    urls.forEach(function (u) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = u; document.head.appendChild(l); });
  } else {
    d.classList.add("soc");
    d.setAttribute("data-theme", mode());
    d.setAttribute("data-variant", variant);
    if (eff === "default-auto" && mq && mq.addEventListener) mq.addEventListener("change", function () { d.setAttribute("data-theme", mode()); });
  }
  window.SOC = { lang: lang, theme: eff === "lcars" ? "dark" : mode(), piTheme: eff, serverTheme: server, override: !!ov, themes: THEMES };
})();
