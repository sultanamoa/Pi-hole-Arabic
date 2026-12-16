/* SOC UI dashboard panels (index page only). Real data from the Pi-hole API via the page's session; missing -> "Not available". */
(function () {
  "use strict";
  function ready() { if (document.documentElement.classList.contains("soc") && document.querySelector("#total_queries")) init(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();

  function init() {
    if (document.getElementById("soc-dash")) return;
    var SOC = window.SOC || { lang: "ar" }, ar = SOC.lang === "ar";
    var T = {
      en: { svc: "DNS service (FTL)", blk: "Blocking", running: "Running", na: "Not available", enabled: "Enabled", disabled: "Disabled", reen: "re-enables in", pid: "PID", up: "Uptime", sys: "System", cpu: "CPU", load: "Load (1/5/15 min)", ram: "RAM", temp: "Temperature", stor: "Storage", dbs: "Pi-hole database", sysup: "System uptime", grav: "Gravity last updated", ref: "Last refreshed", status: "Service status", storna: "Filesystem usage is not exposed by the API", cores: "cores", never: "Never", d: "d", h: "h", m: "m", s: "s", hot: "above limit" },
      ar: { svc: "خدمة DNS (FTL)", blk: "الحظر", running: "تعمل", na: "غير متاح", enabled: "مفعّل", disabled: "معطّل", reen: "يعاد التفعيل خلال", pid: "PID", up: "مدة التشغيل", sys: "النظام", cpu: "المعالج", load: "الحِمل (1/5/15 دقيقة)", ram: "الذاكرة", temp: "الحرارة", stor: "التخزين", dbs: "قاعدة بيانات Pi-hole", sysup: "مدة تشغيل النظام", grav: "آخر تحديث لـ Gravity", ref: "آخر تحديث للصفحة", status: "حالة الخدمات", storna: "استخدام نظام الملفات غير متاح عبر API", cores: "أنوية", never: "أبدًا", d: "ي", h: "س", m: "د", s: "ث", hot: "فوق الحد" }
    }[ar ? "ar" : "en"];
    var NA = T.na, api = document.body.dataset.apiurl || "/api";
    var csrf = (document.querySelector('meta[name="csrf-token"]') || {}).content || "";
    var loc = ar ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB";

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function get(path) {
      var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 8000);
      return fetch(api + path, { credentials: "same-origin", headers: { "X-CSRF-TOKEN": csrf, Accept: "application/json" }, signal: ctl.signal })
        .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .catch(function (e) { clearTimeout(to); return null; });
    }
    function num(v, d) { return typeof v === "number" && isFinite(v) ? v.toLocaleString("en-US", { maximumFractionDigits: d === undefined ? 1 : d, minimumFractionDigits: d === undefined ? 0 : d }) : null; }
    function dur(sec) {
      if (typeof sec !== "number" || !isFinite(sec) || sec < 0) return null;
      sec = Math.floor(sec); var dd = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), mm = Math.floor(sec % 3600 / 60);
      return dd > 0 ? dd + T.d + " " + hh + T.h + " " + mm + T.m : hh > 0 ? hh + T.h + " " + mm + T.m : mm + T.m + " " + Math.floor(sec % 60) + T.s;
    }
    function bytes(n) { if (typeof n !== "number") return null; var u = ["B", "KB", "MB", "GB"], i = 0; while (n >= 1024 && i < 3) { n /= 1024; i++; } return num(n, i ? 1 : 0) + " " + u[i]; }
    function fmtDate(epoch) { if (typeof epoch !== "number" || epoch <= 0) return null; try { return new Intl.DateTimeFormat(loc, { dateStyle: "medium", timeStyle: "short" }).format(new Date(epoch * 1000)); } catch (e) { return new Date(epoch * 1000).toLocaleString(); } }

    var root = el("section", "soc-dash"); root.id = "soc-dash"; root.setAttribute("aria-label", T.status);
    var refs = {};
    function chip(key, label) {
      var c = el("div", "soc-chip"); c.dataset.noI18n = "";
      var dot = el("span", "soc-dot soc-dot-na"); dot.setAttribute("aria-hidden", "true");
      var body = el("div", "soc-chip-body"); var l = el("div", "soc-chip-label", label); var v = el("div", "soc-chip-value", NA); var m = el("div", "soc-chip-meta", "");
      body.append(l, v, m); c.append(dot, body); refs[key] = { dot: dot, v: v, m: m, c: c }; return c;
    }
    function metric(key, label) {
      var c = el("div", "soc-metric"); var l = el("div", "soc-metric-label", label); var v = el("div", "soc-metric-value", NA); var m = el("div", "soc-metric-meta", "");
      var bar = el("div", "soc-bar"); var fill = el("span"); bar.appendChild(fill); bar.hidden = true;
      c.dataset.k = key; c.append(l, v, bar, m); refs[key] = { v: v, m: m, bar: bar, fill: fill, c: c }; return c;
    }
    var strip = el("div", "soc-panel soc-strip");
    strip.append(chip("svc", T.svc), chip("blk", T.blk), chip("grav", T.grav), chip("ref", T.ref));
    var sys = el("div", "soc-panel soc-sys");
    var head = el("div", "soc-panel-head"); head.appendChild(el("h2", "soc-panel-title", T.sys)); sys.appendChild(head);
    var grid = el("div", "soc-metrics");
    grid.append(metric("cpu", T.cpu), metric("load", T.load), metric("ram", T.ram), metric("temp", T.temp), metric("stor", T.stor), metric("sysup", T.sysup));
    sys.appendChild(grid);
    root.append(strip, sys);
    var content = document.querySelector("section.content");
    if (!content) return;
    content.insertBefore(root, content.firstChild);

    function setDot(r, cls) { r.dot.className = "soc-dot soc-dot-" + cls; }
    function setMetric(r, text, pct, meta, level) {
      r.v.textContent = text === null ? NA : text; r.m.textContent = meta || "";
      r.c.dataset.level = text === null ? "na" : (level || "ok");
      if (pct === null || pct === undefined) r.bar.hidden = true; else { r.bar.hidden = false; r.fill.style.width = Math.max(0, Math.min(100, pct)) + "%"; }
    }

    var blkState = { state: null, until: null };
    function renderBlk() {
      var r = refs.blk;
      if (blkState.state === "enabled") { setDot(r, "ok"); r.v.textContent = T.enabled; r.m.textContent = ""; }
      else if (blkState.state === "disabled") {
        setDot(r, "warn"); r.v.textContent = T.disabled;
        if (blkState.until) { var left = Math.max(0, Math.round((blkState.until - Date.now()) / 1000)); r.m.textContent = T.reen + " " + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); if (left === 0) refresh(); }
        else r.m.textContent = "";
      } else { setDot(r, "na"); r.v.textContent = NA; r.m.textContent = ""; }
    }

    var busy = false;
    function refresh() {
      if (busy) return; busy = true;
      Promise.all([get("/info/ftl"), get("/dns/blocking"), get("/info/system"), get("/info/sensors"), get("/info/database"), get("/stats/summary")]).then(function (a) {
        var ftl = a[0] && a[0].ftl, blk = a[1], sy = a[2] && a[2].system, sn = a[3] && a[3].sensors, db = a[4], sm = a[5];
        // service
        var r = refs.svc;
        if (ftl && typeof ftl.pid === "number") { setDot(r, "ok"); r.v.textContent = T.running; r.m.textContent = T.pid + " " + ftl.pid + " · " + T.up + " " + (dur(ftl.uptime) || NA); }
        else { setDot(r, "err"); r.v.textContent = NA; r.m.textContent = ""; }
        // blocking
        if (blk && (blk.blocking === "enabled" || blk.blocking === "disabled")) {
          blkState.state = blk.blocking; blkState.until = typeof blk.timer === "number" && blk.timer > 0 ? Date.now() + blk.timer * 1000 : null;
        } else { blkState.state = null; blkState.until = null; }
        renderBlk();
        // gravity
        var g = sm && sm.gravity && fmtDate(sm.gravity.last_update);
        refs.grav.v.textContent = g || (sm && sm.gravity && sm.gravity.last_update === 0 ? T.never : NA); setDot(refs.grav, g ? "ok" : "na");
        refs.grav.m.textContent = sm && sm.gravity && num(sm.gravity.domains_being_blocked, 0) ? num(sm.gravity.domains_being_blocked, 0) + " " + (ar ? "نطاق في القوائم" : "domains on lists") : "";
        // system
        var cpu = sy && sy.cpu && typeof sy.cpu["%cpu"] === "number" ? sy.cpu["%cpu"] : null;
        setMetric(refs.cpu, cpu === null ? null : num(cpu, 1) + "%", cpu, sy && sy.cpu && sy.cpu.nprocs ? sy.cpu.nprocs + " " + T.cores : "", cpu > 90 ? "err" : cpu > 75 ? "warn" : "ok");
        var ld = sy && sy.cpu && sy.cpu.load && sy.cpu.load.raw;
        setMetric(refs.load, ld && ld.length === 3 ? ld.map(function (x) { return num(x, 2); }).join(" / ") : null, ld && sy.cpu.load.percent ? sy.cpu.load.percent[0] : null, "", sy && sy.cpu && sy.cpu.load && sy.cpu.load.percent && sy.cpu.load.percent[0] > 100 ? "warn" : "ok");
        var ram = sy && sy.memory && sy.memory.ram, rp = ram && typeof ram["%used"] === "number" ? ram["%used"] : null;
        setMetric(refs.ram, rp === null ? null : num(rp, 1) + "%", rp, ram && typeof ram.total === "number" ? "\u2066" + bytes(ram.used * 1024) + " / " + bytes(ram.total * 1024) + "\u2069" : "", rp > 90 ? "err" : rp > 80 ? "warn" : "ok");
        // temperature: prefer cpu_thermal / SoC, then API cpu_temp, then first temp
        var tv = null, unit = sn && sn.unit ? sn.unit : "C", label = "";
        if (sn && Array.isArray(sn.list)) {
          var pick = sn.list.filter(function (s) { return /cpu_thermal|soc|bcm2|rp1/i.test(s.name || ""); })[0];
          if (pick && pick.temps && pick.temps[0] && typeof pick.temps[0].value === "number") { tv = pick.temps[0].value; label = pick.name; }
        }
        if (tv === null && sn && typeof sn.cpu_temp === "number") { tv = sn.cpu_temp; label = "CPU"; }
        if (tv === null && sn && Array.isArray(sn.list)) { for (var i = 0; i < sn.list.length && tv === null; i++) { var t0 = (sn.list[i].temps || []).filter(function (t) { return typeof t.value === "number"; })[0]; if (t0) { tv = t0.value; label = sn.list[i].name; } } }
        var hot = sn && typeof sn.hot_limit === "number" ? sn.hot_limit : null;
        setMetric(refs.temp, tv === null ? null : num(tv, 1) + "°" + unit, null, tv === null ? "" : label + (hot !== null && tv >= hot ? " · " + T.hot : ""), tv !== null && hot !== null && tv >= hot ? "warn" : "ok");
        // storage
        refs.stor.v.textContent = NA; refs.stor.c.dataset.level = "na"; refs.stor.bar.hidden = true;
        refs.stor.m.textContent = (db && typeof db.size === "number" ? T.dbs + ": " + bytes(db.size) + "\n" : "") + T.storna;
        setMetric(refs.sysup, sy ? dur(sy.uptime) : null, null, "", "ok");
        // refreshed
        var now = new Date(); refs.ref.v.textContent = now.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", second: "2-digit" }); setDot(refs.ref, "ok");
        refs.ref.m.textContent = ar ? "تحديث كل 10 ثوانٍ" : "refreshes every 10 s";
        busy = false;
      }).catch(function () { busy = false; });
    }

    var timer = null;
    function startTimers() { if (!timer) { timer = setInterval(refresh, 10000); } }
    function stopTimers() { if (timer) { clearInterval(timer); timer = null; } }
    document.addEventListener("visibilitychange", function () { if (document.hidden) stopTimers(); else { refresh(); startTimers(); } });
    setInterval(function () { if (!document.hidden && blkState.until) renderBlk(); }, 1000);
    refresh(); startTimers();
  }
})();

/* v2: KPI relationship (total = allowed + blocked; % = blocked / total). Reads only the values Pi-hole already rendered. */
(function () {
  "use strict";
  function run() {
    var tq = document.getElementById("dns_queries"), bq = document.getElementById("blocked_queries"), pb = document.getElementById("percent_blocked");
    if (!tq || !bq || !pb || !document.documentElement.classList.contains("soc")) return;
    var ar = (document.documentElement.lang || "").indexOf("ar") === 0;
    var L = ar ? { allowed: "مسموحة", blocked: "محظورة", of: "من أصل", q: "استعلام", na: "غير متاح" }
               : { allowed: "Allowed", blocked: "Blocked", of: "of", q: "queries", na: "Not available" };
    function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; e.setAttribute("data-no-i18n", ""); return e; }
    function inner(id) { var n = document.getElementById(id); return n && n.closest(".small-box") && n.closest(".small-box").querySelector(".inner"); }
    function num(n) { var t = (n.textContent || "").replace(/[^\d.]/g, ""); return t === "" ? NaN : Number(t); }
    function fmt(v) { return isNaN(v) ? L.na : v.toLocaleString(ar ? "ar-SA-u-nu-latn" : "en-US"); }
    function sub(cls) { var s = el("div", "soc-kpi-sub " + cls); return s; }
    function meter() { var m = el("div", "soc-meter"); m.setAttribute("role", "presentation"); m.appendChild(el("span")); return m; }
    var tIn = inner("dns_queries"), bIn = inner("blocked_queries"), pIn = inner("percent_blocked");
    var tMeter = meter(), tSub = sub("t"), bSub = sub("b"), pMeter = meter();
    tIn.appendChild(tMeter); tIn.appendChild(tSub); bIn.appendChild(bSub); pIn.appendChild(pMeter);
    function line(parent, parts) {
      parent.textContent = "";
      parts.forEach(function (p) {
        var s = el("span"); if (p.c) { var d = el("i", "dot"); d.style.background = p.c; s.appendChild(d); }
        s.appendChild(document.createTextNode(p.t + " ")); var b = el("b"); b.textContent = p.v; b.dir = "ltr"; s.appendChild(b); if (p.s) s.appendChild(document.createTextNode(" " + p.s)); parent.appendChild(s);
      });
    }
    function update() {
      var t = num(tq), b = num(bq), p = num(pb);
      var ok = !isNaN(t) && !isNaN(b) && t >= b;
      var share = ok && t > 0 ? (b / t) * 100 : 0;
      tMeter.firstChild.style.setProperty("--pct", share.toFixed(2) + "%");
      pMeter.firstChild.style.setProperty("--pct", (isNaN(p) ? 0 : Math.min(p, 100)) + "%");
      line(tSub, [{ t: L.allowed, v: ok ? fmt(t - b) : L.na, c: "var(--kpi-total)" }, { t: L.blocked, v: fmt(b), c: "var(--kpi-blocked)" }]);
      line(bSub, [{ t: L.of, v: fmt(t), s: L.q }]);
    }
    var mo = new MutationObserver(update);
    [tq, bq, pb].forEach(function (n) { mo.observe(n, { childList: true, characterData: true, subtree: true }); });
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
