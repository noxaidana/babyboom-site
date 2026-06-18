/* ====================================================================
   BABY BOOM — ЛОГИКА САЙТА
   Контент берётся из data.js. Этот файл обычно менять не нужно —
   для правок текста/цен редактируйте data.js.
   ==================================================================== */

(function () {
  "use strict";

  /* ---------------- STATE ---------------- */
  let lang = localStorage.getItem("bb_lang") || "ru";
  let branchId = null;
  let activeFilter = "all";
  let searchTerm = "";

  const SECTION_ORDER = ["packages", "vip", "animators", "dolls", "masterclasses", "services", "shows"];

  /* ---------------- HELPERS ---------------- */
  function t(field) {
    if (field == null) return "";
    if (typeof field === "string") return field;
    return field[lang] || field.ru || "";
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);
  }

  function fmtPrice(n) {
    return n.toLocaleString("ru-RU").replace(/,/g, " ") + " " + t(UI.tg);
  }

  function norm(str) {
    return (str || "").toLowerCase();
  }

  /* ---------------- I18N APPLY ---------------- */
  function applyI18nStatic() {
    document.documentElement.lang = lang === "kz" ? "kk" : "ru";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getByPath(UI, el.getAttribute("data-i18n"));
      if (val) el.textContent = t(val);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = getByPath(UI, el.getAttribute("data-i18n-placeholder"));
      if (val) el.setAttribute("placeholder", t(val));
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
    // hero branch cards
    document.querySelectorAll(".branch-card").forEach((cardEl) => {
      const id = cardEl.getAttribute("data-branch");
      const b = BRANCHES[id];
      if (!b) return;
      cardEl.querySelector('[data-branch-field="name"]').textContent = t(b.name);
      cardEl.querySelector('[data-branch-field="address"]').textContent = t(b.address);
    });
    if (branchId) {
      document.getElementById("catalogBranchTitle").textContent = t(BRANCHES[branchId].fullName);
      renderFooterAddress();
      renderFilterChips();
    }
  }

  /* ---------------- BRANCH SELECTION ---------------- */
  function selectBranch(id) {
    branchId = id;
    const b = BRANCHES[id];
    activeFilter = "all";
    searchTerm = "";
    const searchInput = document.getElementById("searchInput");
    if (searchInput) searchInput.value = "";

    document.getElementById("heroScreen").hidden = true;
    const catalogScreen = document.getElementById("catalogScreen");
    catalogScreen.hidden = false;
    document.getElementById("catalogNav").hidden = false;
    document.getElementById("branchSwitchBtn").hidden = false;
    document.getElementById("fabStack").hidden = false;

    document.getElementById("catalogBranchTitle").textContent = t(b.fullName);

    const wa = document.getElementById("fabWhatsapp");
    wa.href = "https://wa.me/" + b.whatsapp + "?text=" + encodeURIComponent("Здравствуйте! Хочу узнать про Baby Boom " + t(b.name));
    const route = document.getElementById("fabRoute");
    route.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(b.mapsQuery);

    renderFooterAddress();
    renderFilterChips();
    renderCatalog();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function backToHero() {
    branchId = null;
    activeFilter = "all";
    searchTerm = "";
    document.getElementById("heroScreen").hidden = false;
    document.getElementById("catalogScreen").hidden = true;
    document.getElementById("catalogNav").hidden = true;
    document.getElementById("branchSwitchBtn").hidden = true;
    document.getElementById("fabStack").hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderFooterAddress() {
    if (!branchId) { document.getElementById("footerAddress").innerHTML = ""; return; }
    const b = BRANCHES[branchId];
    document.getElementById("footerAddress").innerHTML =
      "<strong>" + t(UI.address) + ":</strong><br>" + t(b.fullName) + " — " + t(b.address);
  }

  /* ---------------- FILTER CHIPS ---------------- */
  function renderFilterChips() {
    const wrap = document.getElementById("filterChips");
    wrap.innerHTML = "";
    const allChip = document.createElement("button");
    allChip.className = "chip" + (activeFilter === "all" ? " active" : "");
    allChip.textContent = t(UI.all);
    allChip.onclick = () => { activeFilter = "all"; renderFilterChips(); applyFilters(); };
    wrap.appendChild(allChip);

    SECTION_ORDER.forEach((key) => {
      const b = BRANCHES[branchId];
      if (!b[key] || b[key].length === 0) return;
      const chip = document.createElement("button");
      chip.className = "chip" + (activeFilter === key ? " active" : "");
      chip.textContent = t(UI.sections[key]);
      chip.onclick = () => { activeFilter = key; renderFilterChips(); applyFilters(); scrollToSection(key); };
      wrap.appendChild(chip);
    });
  }

  function scrollToSection(key) {
    const el = document.getElementById("section-" + key);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- CATALOG RENDER ---------------- */
  function renderCatalog() {
    const b = BRANCHES[branchId];
    const root = document.getElementById("catalogSections");
    root.innerHTML = "";

    SECTION_ORDER.forEach((key) => {
      const data = b[key];
      if (!data || data.length === 0) return;

      const section = document.createElement("section");
      section.className = "catalog-section";
      section.id = "section-" + key;
      section.setAttribute("data-section", key);

      const head = document.createElement("div");
      head.className = "catalog-section-head";
      head.innerHTML =
        '<span class="catalog-section-icon">' + ICONS[key] + "</span>" +
        '<h2 class="catalog-section-title">' + t(UI.sections[key]) + "</h2>";
      section.appendChild(head);

      const grid = document.createElement("div");

      if (key === "packages") {
        grid.className = "pkg-grid";
        data.forEach((pkg) => grid.appendChild(renderPackageCard(pkg)));
      } else if (key === "vip") {
        grid.className = "vip-grid";
        data.forEach((room) => grid.appendChild(renderVipCard(room)));
      } else if (key === "animators" || key === "dolls") {
        grid.className = "tag-grid";
        data.forEach((name) => grid.appendChild(renderTagCard(name, key)));
      } else if (key === "masterclasses") {
        grid.className = "mc-grid";
        data.forEach((mc) => grid.appendChild(renderMcCard(mc)));
      } else if (key === "services" || key === "shows") {
        grid.className = "service-grid";
        data.forEach((s) => grid.appendChild(renderServiceCard(s)));
      }

      section.appendChild(grid);
      root.appendChild(section);
    });

    applyFilters();
  }

  function makeCardShell(className, searchText) {
    const card = document.createElement("div");
    card.className = "card " + className;
    card.setAttribute("data-search", norm(searchText));
    return card;
  }

  function renderPackageCard(pkg) {
    const searchText = pkg.title + " " + pkg.features.map((f) => t(f)).join(" ");
    const card = makeCardShell("pkg-card", searchText);

    const head = document.createElement("div");
    head.className = "pkg-head";
    head.innerHTML =
      '<h3 class="pkg-title">' + pkg.title + "</h3>" +
      '<span class="pkg-badge">' + t(pkg.badge) + "</span>";
    card.appendChild(head);

    const ul = document.createElement("ul");
    ul.className = "pkg-features";
    pkg.features.forEach((f) => {
      const li = document.createElement("li");
      const text = t(f);
      if (text.startsWith("– ") || text.startsWith("- ")) {
        li.className = "sub";
        li.textContent = text.slice(2);
      } else {
        li.textContent = text;
      }
      ul.appendChild(li);
    });
    card.appendChild(ul);

    const prices = document.createElement("div");
    prices.className = "pkg-prices";
    prices.innerHTML =
      '<div class="price-box"><div class="price-label">' + t(UI.weekday) + '</div><div class="price-value">' + fmtPrice(pkg.priceWeekday) + "</div></div>" +
      '<div class="price-box weekend"><div class="price-label">' + t(UI.weekend) + '</div><div class="price-value">' + fmtPrice(pkg.priceWeekend) + "</div></div>";
    card.appendChild(prices);

    return card;
  }

  function renderVipCard(room) {
    const card = makeCardShell("vip-card", t(room.name));
    card.innerHTML =
      '<div class="vip-media ' + room.theme + '">🏰</div>' +
      '<div class="vip-name">' + t(room.name) + "</div>";
    return card;
  }

  const TAG_EMOJI = { animators: "🦸", dolls: "🧸" };
  function renderTagCard(name, key) {
    const card = makeCardShell("tag-card", name);
    card.innerHTML = '<span class="tag-emoji">' + TAG_EMOJI[key] + '</span><span>' + name + "</span>";
    return card;
  }

  function renderMcCard(mc) {
    const card = makeCardShell("mc-card", t(mc));
    card.innerHTML = '<span class="mc-emoji">🎨</span><span class="mc-title">' + t(mc) + "</span>";
    return card;
  }

  function renderServiceCard(s) {
    const card = makeCardShell("service-card", t(s));
    card.innerHTML =
      '<span class="service-name">' + t(s) + "</span>" +
      '<span class="service-price">' + fmtPrice(s.price) + "</span>";
    return card;
  }

  /* ---------------- SEARCH + FILTER ---------------- */
  function applyFilters() {
    const sections = document.querySelectorAll(".catalog-section");
    let totalVisible = 0;

    sections.forEach((section) => {
      const key = section.getAttribute("data-section");
      const matchesFilter = activeFilter === "all" || activeFilter === key;
      let visibleInSection = 0;

      section.querySelectorAll(".card").forEach((card) => {
        const matchesSearch = !searchTerm || card.getAttribute("data-search").includes(searchTerm);
        const show = matchesFilter && matchesSearch;
        card.style.display = show ? "" : "none";
        if (show) visibleInSection++;
      });

      section.hidden = visibleInSection === 0;
      totalVisible += visibleInSection;
    });

    document.getElementById("noResults").hidden = totalVisible !== 0;
  }

  /* ---------------- EVENTS ---------------- */
  function bindEvents() {
    document.querySelectorAll(".branch-card").forEach((card) => {
      card.addEventListener("click", () => selectBranch(card.getAttribute("data-branch")));
    });

    document.getElementById("branchSwitchBtn").addEventListener("click", backToHero);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        lang = btn.getAttribute("data-lang");
        localStorage.setItem("bb_lang", lang);
        applyI18nStatic();
        if (branchId) renderCatalog();
      });
    });

    document.getElementById("searchInput").addEventListener("input", (e) => {
      searchTerm = norm(e.target.value.trim());
      applyFilters();
    });

    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.addEventListener("click", () => scrollToSection(btn.getAttribute("data-scroll")));
    });

    window.addEventListener("scroll", () => {
      const header = document.getElementById("siteHeader");
      header.style.boxShadow = window.scrollY > 8 ? "0 2px 14px rgba(139,92,246,0.10)" : "none";
    });
  }

  /* ---------------- INIT ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    applyI18nStatic();
    bindEvents();
  });
})();
