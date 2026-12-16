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
