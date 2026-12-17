/* SOC UI shell — language toggle + theme menu (Pi-hole's 7 themes), persisted in localStorage; reload applies. */
(function () {
  "use strict";
  var SOC = window.SOC || { lang: "ar", piTheme: "default-dark", serverTheme: "default-dark", themes: [] };
  var ar = SOC.lang === "ar";
  var NAMES = {
    "default-auto": ["Pi-hole auto", "Pi-hole تلقائي"],
    "default-light": ["Pi-hole day", "Pi-hole نهاري"],
    "default-dark": ["Pi-hole midnight", "Pi-hole منتصف الليل"],
    "default-darker": ["Pi-hole deep-midnight", "Pi-hole منتصف الليل العميق"],
    "high-contrast": ["High-contrast light", "تباين عالٍ فاتح"],
    "high-contrast-dark": ["High-contrast dark", "تباين عالٍ داكن"],
    "lcars": ["Star Trek LCARS", "ستار تريك LCARS"]
  };
  var ICON = { "default-auto": "fa-circle-half-stroke", "default-light": "fa-sun", "default-dark": "fa-moon", "default-darker": "fa-moon",
    "high-contrast": "fa-eye", "high-contrast-dark": "fa-eye", "lcars": "fa-rocket" };
  function name(t) { return (NAMES[t] || [t, t])[ar ? 1 : 0]; }
  function save(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function icon(cls) { var i = document.createElement("i"); i.className = "fa-solid fa-fw " + cls; i.setAttribute("aria-hidden", "true"); return i; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; e.setAttribute("data-no-i18n", ""); return e; }

  // language button
  var langBtn = el("button", "soc-tool soc-lang");
  langBtn.type = "button"; langBtn.id = "soc-lang-toggle";
  langBtn.setAttribute("aria-label", ar ? "Switch to English" : "التبديل إلى العربية"); langBtn.title = langBtn.getAttribute("aria-label");
  var ls = el("span", "", ar ? "EN" : "العربية"); ls.setAttribute("aria-hidden", "true"); langBtn.appendChild(ls);
  langBtn.addEventListener("click", function () { save("soc.lang", ar ? "en" : "ar"); location.reload(); });

  // theme menu (Bootstrap dropdown)
  var themeLi = el("li", "dropdown soc-tool-item soc-theme-menu");
  var tBtn = el("a", "dropdown-toggle soc-tool soc-theme");
  tBtn.href = "#"; tBtn.id = "soc-theme-toggle"; tBtn.setAttribute("data-toggle", "dropdown"); tBtn.setAttribute("role", "button");
  tBtn.setAttribute("aria-haspopup", "true"); tBtn.setAttribute("aria-expanded", "false");
  var tLabel = (ar ? "المظهر: " : "Theme: ") + name(SOC.piTheme);
  tBtn.setAttribute("aria-label", tLabel); tBtn.title = tLabel;
  tBtn.appendChild(icon(ICON[SOC.piTheme] || "fa-palette"));
  var menu = el("ul", "dropdown-menu soc-theme-list"); menu.setAttribute("role", "menu");
  var head = el("li", "dropdown-header", ar ? "المظهر" : "Theme"); menu.appendChild(head);
  (SOC.themes.length ? SOC.themes : Object.keys(NAMES)).forEach(function (t) {
    var li = el("li"), a = el("a"); a.href = "#"; a.setAttribute("role", "menuitemradio");
    var on = t === SOC.piTheme; a.setAttribute("aria-checked", on ? "true" : "false"); if (on) li.className = "active";
    a.appendChild(icon(ICON[t])); a.appendChild(el("span", "soc-theme-name", name(t)));
    if (t === SOC.serverTheme) a.appendChild(el("small", "soc-theme-default", ar ? "إعداد Pi-hole" : "Pi-hole setting"));
    a.addEventListener("click", function (e) { e.preventDefault(); save("soc.theme", t === SOC.serverTheme ? null : t); location.reload(); });
    li.appendChild(a); menu.appendChild(li);
  });
  themeLi.appendChild(tBtn); themeLi.appendChild(menu);

  function mount() {
    var nav = document.querySelector(".navbar-custom-menu > ul.nav");
    if (nav) {
      var li = el("li", "soc-tool-item"); li.appendChild(langBtn);
      var ref = nav.querySelector(".user-menu");
      nav.insertBefore(li, ref); nav.insertBefore(themeLi, ref);
    } else {
      var box = el("div", "soc-floating-tools"); var ul = el("ul", "nav soc-floating-nav");
      var li2 = el("li", "soc-tool-item"); li2.appendChild(langBtn); ul.appendChild(li2); ul.appendChild(themeLi);
      box.appendChild(ul); document.body.appendChild(box);
      themeLi.classList.add("dropup-auto");
    }
    document.body.classList.add("soc-ready");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();

/* v9: Live log viewer (taillog): auto-scroll pause/resume, jump to latest, bounded DOM. */
(function () {
  "use strict";
  var MAX_LINES = 2000;               // keep the browser light (upstream keeps up to 5000)
  function start() {
    if (!document.body.classList.contains("page-taillog")) return;
    var out = document.getElementById("output");
    var bar = document.querySelector(".box-header .pull-right");
    if (!out || !bar) return;
    var ar = (document.documentElement.lang || "").indexOf("ar") === 0;
    var T = ar ? { pause: "إيقاف التمرير التلقائي", resume: "استئناف التمرير التلقائي", latest: "الانتقال إلى أحدث سجل" }
               : { pause: "Pause auto-scroll", resume: "Resume auto-scroll", latest: "Jump to latest" };
    var paused = false;
    function setAuto(v) { try { gAutoScrolling = v; } catch (e) { /* upstream global missing */ } }  // eslint-disable-line no-undef
    function atBottom() { return out.scrollHeight - out.clientHeight - out.scrollTop <= 8; }
    function btn(cls, icon) {
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn-default soc-log-btn " + cls; b.setAttribute("data-no-i18n", "");
      var i = document.createElement("i"); i.className = "fa-solid fa-fw " + icon; i.setAttribute("aria-hidden", "true");
      var s = document.createElement("span"); b.appendChild(i); b.appendChild(s); return b;
    }
    var pb = btn("soc-log-pause", "fa-pause"), jb = btn("soc-log-latest", "fa-angles-down");
    jb.lastChild.textContent = T.latest; jb.setAttribute("aria-label", T.latest);
    function render() {
      pb.firstChild.className = "fa-solid fa-fw " + (paused ? "fa-play" : "fa-pause");
      pb.lastChild.textContent = paused ? T.resume : T.pause;
      pb.setAttribute("aria-pressed", paused ? "true" : "false"); pb.setAttribute("aria-label", pb.lastChild.textContent);
      jb.classList.toggle("soc-log-has-new", !atBottom());
    }
    function toBottom() { out.scrollTop = out.scrollHeight; }
    pb.addEventListener("click", function () {
      paused = !paused; setAuto(!paused && atBottom());
      if (!paused) { toBottom(); setAuto(true); }
      render();
    });
    jb.addEventListener("click", function () { paused = false; toBottom(); setAuto(true); render(); });
    // runs after upstream's scroll handler: scrolling up pauses following, reaching the bottom resumes (unless paused by the button)
    out.addEventListener("scroll", function () { setAuto(!paused && atBottom()); render(); }, { passive: true });
    // bound the number of rendered lines and keep the indicator fresh
    new MutationObserver(function () {
      var extra = out.children.length - MAX_LINES;
      if (extra > 0) { var keepBottom = atBottom(); while (extra-- > 0) out.removeChild(out.firstElementChild); if (keepBottom && !paused) toBottom(); }
      if (paused) setAuto(false);
      render();
    }).observe(out, { childList: true });
    var wrap = document.createElement("span"); wrap.className = "soc-log-tools"; wrap.appendChild(pb); wrap.appendChild(jb);
    bar.insertBefore(wrap, bar.firstChild);
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* v9.1: size the live log viewer to the remaining viewport height (down to the footer); refit on resize / sidebar toggle. */
(function () {
  "use strict";
  function start() {
    if (!document.body.classList.contains("page-taillog")) return;
    var out = document.getElementById("output"); if (!out) return;
    var queued = false;
    function fit() {
      queued = false;
      var top = out.getBoundingClientRect().top + window.scrollY;
      var footer = document.querySelector(".main-footer");
      var fh = footer ? footer.offsetHeight : 0;
      var h = Math.max(240, Math.floor(window.innerHeight - top - fh - 12));
      out.style.height = h + "px";
    }
    function refit() { if (!queued) { queued = true; requestAnimationFrame(fit); } }
    window.addEventListener("resize", refit, { passive: true });
    document.addEventListener("transitionend", function (e) { if (e.target && (e.target.classList.contains("content-wrapper") || e.target.classList.contains("main-sidebar"))) refit(); });
    if (window.ResizeObserver) { var hdr = document.querySelector(".page-taillog .box-header"); var ro = new ResizeObserver(refit); if (hdr) ro.observe(hdr); var ft = document.querySelector(".main-footer"); if (ft) ro.observe(ft); var cw = document.querySelector(".content-wrapper"); if (cw) ro.observe(cw); }
    if (window.jQuery) window.jQuery(document).on("expanded.pushMenu collapsed.pushMenu", function () { setTimeout(refit, 320); });
    fit(); window.addEventListener("load", refit); setTimeout(refit, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* v9.2: live logs — adjustable font size (persisted) and severity highlighting (ERROR / WARNING / INFO). */
(function () {
  "use strict";
  var MIN = 11, MAX = 22, DEF = 15;
  var RX_ERR = /\b(ERROR|ERR|CRIT(ICAL)?|EMERG|ALERT|FATAL|FAILED)\b/, RX_WARN = /\bWARN(ING)?\b/, RX_INFO = /\bINFO\b/;
  function start() {
    if (!document.body.classList.contains("page-taillog")) return;
    var out = document.getElementById("output"), tools = document.querySelector(".soc-log-tools");
    if (!out) return;
    var ar = (document.documentElement.lang || "").indexOf("ar") === 0;
    var size = DEF; try { size = parseInt(localStorage.getItem("soc.logFont"), 10) || DEF; } catch (e) { /* default */ }
    function apply() { size = Math.min(MAX, Math.max(MIN, size)); out.style.setProperty("--log-font", size + "px"); try { localStorage.setItem("soc.logFont", String(size)); } catch (e) { /* ignore */ } }
    function mk(label, txt, d) {
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn-default soc-log-btn soc-log-zoom"; b.setAttribute("data-no-i18n", "");
      b.setAttribute("aria-label", label); b.title = label; b.textContent = txt;
      b.addEventListener("click", function () { var keep = out.scrollHeight - out.clientHeight - out.scrollTop <= 8; size += d; apply(); if (keep) out.scrollTop = out.scrollHeight; });
      return b;
    }
    if (tools) {
      tools.insertBefore(mk(ar ? "تكبير خط السجل" : "Increase log font size", "A+", 1), tools.firstChild);
      tools.insertBefore(mk(ar ? "تصغير خط السجل" : "Decrease log font size", "A−", -1), tools.firstChild);
    }
    apply();
    function classify(el) {
      if (el.nodeType !== 1 || el.tagName === "HR" || el.dataset.sev) return;
      var t = el.textContent || "", s = "";
      if (el.querySelector(".text-danger, .text-red") || RX_ERR.test(t)) s = "error";
      else if (el.querySelector(".text-warning, .text-yellow, .text-orange") || RX_WARN.test(t)) s = "warn";
      else if (RX_INFO.test(t)) s = "info";
      el.dataset.sev = s || "none";
      if (s) el.classList.add("soc-sev-" + s);
    }
    Array.prototype.forEach.call(out.children, classify);
    new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, classify); }); }).observe(out, { childList: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
