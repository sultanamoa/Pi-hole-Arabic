/* SOC UI i18n — central EN→AR translator (text nodes + attributes), MutationObserver, DataTables defaults. */
(function () {
  "use strict";
  var SOC = window.SOC || (window.SOC = { lang: "ar", theme: "dark" });
  var dict = (window.SOC_AR && window.SOC_AR.exact) || {};
  var pats = ((window.SOC_AR && window.SOC_AR.patterns) || []).map(function (p) { return [new RegExp(p[0]), p[1]]; });
  var months = { January: "يناير", February: "فبراير", March: "مارس", April: "أبريل", May: "مايو", June: "يونيو", July: "يوليو", August: "أغسطس", September: "سبتمبر", October: "أكتوبر", November: "نوفمبر", December: "ديسمبر", Jan: "يناير", Feb: "فبراير", Mar: "مارس", Apr: "أبريل", Jun: "يونيو", Jul: "يوليو", Aug: "أغسطس", Sep: "سبتمبر", Oct: "أكتوبر", Nov: "نوفمبر", Dec: "ديسمبر" };
  pats.push([/^([A-Z][a-z]+)\s+(\d{4})$/, function (m) { return months[m[1]] ? months[m[1]] + " " + m[2] : null; }]);
  Object.keys(months).forEach(function (k) { if (!dict[k]) dict[k] = months[k]; });

  var ATTRS = ["placeholder", "title", "aria-label", "data-original-title", "data-title", "alt", "data-lookatme-text"];
  var SKIP = /^(CODE|PRE|SCRIPT|STYLE|TEXTAREA|NOSCRIPT|KBD|SAMP|SVG|CANVAS|OPTION)$/;
  var seen = { total: 0, missed: {}, ok: {} };
  var IPV4 = /^\d{1,3}(\.\d{1,3}){3}(:\d+)?(#\d+)?$/;
  var IPV6 = /^[0-9a-f:.]*:[0-9a-f:.]*(%\S+)?$/i;
  var HOST = /^[a-z0-9_*-]+(\.[a-z0-9_-]+)+\.?$/i;

  function skipEl(el) {
    for (; el && el.nodeType === 1; el = el.parentNode) {
      if (SKIP.test(el.nodeName) || el.hasAttribute("data-no-i18n") || el.isContentEditable === true && el.nodeName !== "BODY" && el.getAttribute("contenteditable") === "true") return true;
      var c = el.className;
      if (typeof c === "string" && /(^|\s)(log|no-i18n|select2-search__field)(\s|$)/.test(c)) return true;
      if (el.id === "output" || el.id === "log") return true;
    }
    return false;
  }

  function tr(str) {
    var lead = str.match(/^\s*/)[0], trail = str.match(/\s*$/)[0];
    var key = str.replace(/[\s ]+/g, " ").trim();
    if (!key || !/[A-Za-z]{2}/.test(key)) return null;
    var out = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : null;
    if (out === null) {
      for (var i = 0; i < pats.length; i++) {
        var m = pats[i][0].exec(key);
        if (m) {
          out = typeof pats[i][1] === "function" ? pats[i][1](m) : key.replace(pats[i][0], pats[i][1]);
          if (out) break;
        }
      }
    }
    seen.total++;
    if (!out) { if (/[\u0600-\u06FF]/.test(key)) return null; if (seen.missed[key] === undefined) seen.missed[key] = 1; return null; }
    if (out !== key) seen.ok[key] = 1;
    return lead + out + trail;
  }
  SOC.t = function (s) { return SOC.lang === "ar" ? (tr(s) || s) : s; };
  SOC.i18nStats = seen;

  function ltrCell(el) {
    if (el.nodeName !== "TD" && !(el.className && /breakall|break-all/.test(el.className))) return;
    if (el.dataset.socLtr) return;
    var t = el.textContent.trim();
    if (!t || t.length > 80 || /[\u0600-\u06FF]/.test(t)) return;
    if (IPV4.test(t) || IPV6.test(t) || HOST.test(t) || (/\d/.test(t) && !/[\u0600-\u06FF]/.test(t) && t.length < 60)) { el.dataset.socLtr = "1"; el.classList.add("soc-ltr"); }
  }

  function doNode(n) {
    if (n.nodeType === 3) {
      if (SOC.lang === "ar" && !skipEl(n.parentNode)) {
        var r = tr(n.nodeValue);
        if (r !== null && r !== n.nodeValue) n.nodeValue = r;
      }
      return;
    }
    if (n.nodeType !== 1 || SKIP.test(n.nodeName)) return;
    if (n.hasAttribute("data-no-i18n")) return;
    var i;
    if (SOC.lang === "ar" && !skipEl(n)) {
      for (i = 0; i < ATTRS.length; i++) {
        var v = n.getAttribute(ATTRS[i]);
        if (v) { var r2 = tr(v); if (r2 !== null && r2 !== v) n.setAttribute(ATTRS[i], r2); }
      }
      if ((n.nodeName === "BUTTON" || (n.nodeName === "INPUT" && /^(button|submit|reset)$/.test(n.type))) && n.value) {
        var r3 = tr(n.value); if (r3 !== null) n.value = r3;
      }
    }
    for (var c = n.firstChild; c; c = c.nextSibling) doNode(c);
    ltrCell(n);
  }

  var pending = new Set(), scheduled = false, obs;
  function flush() {
    scheduled = false;
    var list = Array.from(pending); pending.clear();
    for (var i = 0; i < list.length; i++) if (list[i].isConnected !== false) doNode(list[i]);
    if (obs) obs.takeRecords(); // ignore our own mutations
  }
  function queue(n) { pending.add(n); if (!scheduled) { scheduled = true; requestAnimationFrame(flush); } }

  function start() {
    doNode(document.body);
    obs = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === "childList") { for (var j = 0; j < r.addedNodes.length; j++) queue(r.addedNodes[j]); if (r.target.nodeType === 1) { /* td content replaced */ } }
        else if (r.type === "characterData") queue(r.target);
        else if (r.type === "attributes") queue(r.target);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  function dtDefaults() {
    if (!window.jQuery || !jQuery.fn.dataTable) return;
    if (SOC.lang === "ar") {
      jQuery.extend(true, jQuery.fn.dataTable.defaults, { language: {
        emptyTable: "لا توجد بيانات في الجدول", info: "عرض _START_ إلى _END_ من _TOTAL_ سجل", infoEmpty: "عرض 0 إلى 0 من 0 سجل",
        infoFiltered: "(مُصفّى من إجمالي _MAX_ سجل)", lengthMenu: "عرض _MENU_ سجل", loadingRecords: "جارٍ التحميل...", processing: "جارٍ المعالجة...",
        search: "بحث:", zeroRecords: "لم يُعثر على سجلات مطابقة",
        paginate: { first: "الأول", last: "الأخير", next: "التالي", previous: "السابق" },
        aria: { sortAscending: ": تفعيل الترتيب التصاعدي", sortDescending: ": تفعيل الترتيب التنازلي" }
      } });
    }
  }

  function chartDefaults() {
    if (!window.Chart || !Chart.defaults) return;
    try {
      var cs = getComputedStyle(document.documentElement);
      Chart.defaults.font.family = cs.getPropertyValue("--font").trim() || "sans-serif";
      Chart.defaults.color = cs.getPropertyValue("--text-muted").trim() || Chart.defaults.color;
      Chart.defaults.borderColor = cs.getPropertyValue("--border").trim() || Chart.defaults.borderColor;
    } catch (e) { /* ignore */ }
  }

  function init() {
    dtDefaults(); chartDefaults();
    if (!document.body) return;
    start();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  // Run synchronously (deferred scripts execute before DOMContentLoaded) so $(document).ready handlers see the defaults.
  dtDefaults(); chartDefaults();
})();
