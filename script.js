/* ---------------------------------------------------------------
   EcoCool — shared behaviours (bilingual)
   --------------------------------------------------------------- */

(function () {
  // year stamps (both EN + ZH)
  const y = new Date().getFullYear();
  ["year", "year-zh"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = y;
  });

  // sticky header
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // mobile menu sheet
  const toggle = document.querySelector(".nav-toggle");
  const sheet = document.querySelector(".menu-sheet");
  if (toggle && sheet) {
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      sheet.setAttribute("aria-hidden", open ? "false" : "true");
      sheet.inert = !open; // keep closed-menu links out of the tab order
    });
    sheet.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        document.body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
        sheet.setAttribute("aria-hidden", "true");
        sheet.inert = true;
      });
    });
  }

  // mobile floating CTA — appear after first scroll past hero
  const cta = document.querySelector(".mobile-cta");
  if (cta) {
    const ctaToggle = () => cta.classList.toggle("show", window.scrollY > 480);
    ctaToggle();
    window.addEventListener("scroll", ctaToggle, { passive: true });
  }

  // scroll-reveal
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "-40px 0px", threshold: 0.06 });
    document.querySelectorAll(".reveal, .manifesto-row, .card, .index-row").forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = (Math.min(i, 8) * 50) + "ms";
      io.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
  }
})();

function formatPrice(p) {
  if (p && typeof p === "number") return "HK$" + p.toLocaleString();
  return null;
}

/* ---------- bilingual card renderer (grid view) ---------- */
window.renderProductCard = function (p) {
  if (!p) return "";
  const priceStr = formatPrice(p.price);
  const priceEN = priceStr
    ? `<span class="from">From</span>${priceStr}`
    : (p.priceNote && p.priceNote.en) || "Enquire";
  const priceZH = priceStr
    ? `<span class="from">由</span>${priceStr}`
    : (p.priceNote && p.priceNote.zh) || "查詢";

  return `
    <a class="card" href="/products/${p.slug}.html" aria-label="${p.name.en}">
      <div class="card-img">
        <span class="card-tag">
          <span lang="en">${p.series.en}</span><span lang="zh-Hant">${p.series.zh}</span>
        </span>
        <img src="${p.image}" alt="${p.name.en}" loading="lazy" referrerpolicy="no-referrer">
      </div>
      <div class="card-body">
        <span class="card-meta">
          <span lang="en">${p.categoryLabel.en} · ${p.coverage.en}</span>
          <span lang="zh-Hant">${p.categoryLabel.zh} · ${p.coverage.zh}</span>
        </span>
        <span class="card-title">
          <span lang="en">${p.name.en}</span><span lang="zh-Hant">${p.name.zh}</span>
        </span>
        <span class="card-tagline">
          <span lang="en">${p.tagline.en}</span><span lang="zh-Hant">${p.tagline.zh}</span>
        </span>
        <div class="card-foot">
          <span class="card-price">
            <span lang="en">${priceEN}</span><span lang="zh-Hant">${priceZH}</span>
          </span>
          <span class="card-arrow" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
          </span>
        </div>
      </div>
    </a>
  `;
};

/* ---------- bilingual row renderer (list view) ---------- */
window.renderProductRow = function (p, idx, total) {
  if (!p) return "";
  const num = String(idx + 1).padStart(2, "0");
  const tot = String(total).padStart(2, "0");
  const priceStr = formatPrice(p.price);
  const priceEN = priceStr || (p.priceNote && p.priceNote.en) || "Enquire";
  const priceZH = priceStr || (p.priceNote && p.priceNote.zh) || "查詢";

  return `
    <a class="index-row" href="/products/${p.slug}.html" data-img="${p.image}" aria-label="${p.name.en}">
      <span class="no">${num} / ${tot}</span>
      <span class="name">
        <span lang="en">${p.name.en} <span class="tag">${p.series.en.toLowerCase()}</span></span>
        <span lang="zh-Hant">${p.name.zh} <span class="tag">${p.series.zh}</span></span>
      </span>
      <span class="spec">${p.airflow}</span>
      <span class="spec">
        <span lang="en">${p.coverage.en}</span><span lang="zh-Hant">${p.coverage.zh}</span>
      </span>
      <span class="spec price">
        <span lang="en">${priceEN}</span><span lang="zh-Hant">${priceZH}</span>
      </span>
      <span class="arr" aria-hidden="true">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
      </span>
    </a>
  `;
};

/* ---------- shop page (filter + view toggle) ---------- */
window.initShop = function () {
  const products = window.ECOCOOL_PRODUCTS || [];
  const categories = window.ECOCOOL_CATEGORIES || [];
  const chipRow = document.getElementById("chip-row");
  const grid = document.getElementById("shop-grid");
  const search = document.getElementById("shop-search");
  const empty = document.getElementById("shop-empty");
  const btnList = document.getElementById("view-list");
  const btnGrid = document.getElementById("view-grid");
  if (!grid) return;

  const parseAirflow = (s) => {
    const m = String(s).match(/([\d,]+)/);
    return m ? parseInt(m[1].replace(/,/g, ""), 10) : 0;
  };

  const state = { cat: "all", q: "", view: "list" };

  const params = new URLSearchParams(location.search);
  if (params.get("cat")) state.cat = params.get("cat");
  if (params.get("view") === "grid") state.view = "grid";

  if (chipRow) {
    chipRow.innerHTML = categories.map(c => {
      const n = c.key === "all" ? products.length : products.filter(p => p.category === c.key).length;
      return `<button class="chip ${state.cat === c.key ? "active" : ""}" data-cat="${c.key}">
        <span lang="en">${c.label.en}</span><span lang="zh-Hant">${c.label.zh}</span>
        <span class="count">${n}</span>
      </button>`;
    }).join("");
    chipRow.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.cat = btn.dataset.cat;
      chipRow.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.cat === state.cat));
      const u = new URL(location.href);
      if (state.cat === "all") u.searchParams.delete("cat"); else u.searchParams.set("cat", state.cat);
      history.replaceState(null, "", u);
      render();
    });
  }

  if (search) search.addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });

  function setView(v) {
    state.view = v;
    grid.classList.toggle("list-view", v === "list");
    grid.classList.toggle("grid-view", v === "grid");
    if (btnList) { btnList.classList.toggle("active", v === "list"); btnList.setAttribute("aria-selected", v === "list"); }
    if (btnGrid) { btnGrid.classList.toggle("active", v === "grid"); btnGrid.setAttribute("aria-selected", v === "grid"); }
    const u = new URL(location.href);
    if (v === "list") u.searchParams.delete("view"); else u.searchParams.set("view", "grid");
    history.replaceState(null, "", u);
    render();
  }
  if (btnList) btnList.addEventListener("click", () => setView("list"));
  if (btnGrid) btnGrid.addEventListener("click", () => setView("grid"));
  setView(state.view);

  function render() {
    const filtered = products.filter(p => {
      if (state.cat !== "all" && p.category !== state.cat) return false;
      if (state.q) {
        const hay = (p.name.en + " " + p.name.zh + " " + p.tagline.en + " " + p.tagline.zh + " " + p.series.en + " " + p.series.zh + " " + p.coverage.en + " " + p.airflow).toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    }).sort((a, b) => parseAirflow(a.airflow) - parseAirflow(b.airflow));

    if (state.view === "list") {
      grid.innerHTML = '<div class="index-list">' +
        filtered.map((p, i) => window.renderProductRow(p, i, filtered.length)).join("") +
        '</div>';
      attachListHover(grid);
    } else {
      grid.innerHTML = filtered.map(window.renderProductCard).join("");
    }
    if (empty) empty.style.display = filtered.length === 0 ? "block" : "none";
  }

  function attachListHover(container) {
    let preview = document.getElementById("index-preview");
    if (!preview) {
      preview = document.createElement("div");
      preview.id = "index-preview";
      preview.className = "index-preview";
      preview.setAttribute("aria-hidden", "true");
      preview.innerHTML = '<img alt="">';
      document.body.appendChild(preview);
    }
    const img = preview.querySelector("img");
    container.querySelectorAll(".index-row").forEach(row => {
      row.addEventListener("mouseenter", () => {
        img.src = row.dataset.img;
        img.referrerPolicy = "no-referrer";
        preview.classList.add("show");
      });
      row.addEventListener("mouseleave", () => preview.classList.remove("show"));
      row.addEventListener("mousemove", (e) => {
        const x = e.clientX + 28, y = e.clientY + 28;
        const w = preview.offsetWidth, h = preview.offsetHeight;
        preview.style.left = Math.min(x, window.innerWidth - w - 16) + "px";
        preview.style.top  = Math.min(y, window.innerHeight - h - 16) + "px";
      });
    });
  }

  render();
};
