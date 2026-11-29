/**
 * UI Rendering, Toast, Transitions, Clipboard & Mobile Slide-over Drawer
 */

export const $ = (id) => document.getElementById(id);

export const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const toFa = (n) => Number(n).toLocaleString("fa-IR");

export function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

/**
 * Run a UI update with View Transitions API when supported and motion is allowed.
 */
export function runWithTransition(updateFn) {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && typeof document.startViewTransition === "function") {
    document.startViewTransition(() => {
      updateFn();
    });
  } else {
    updateFn();
  }
}

let toastTimer = null;
export function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

export function copyText(text, successMsg) {
  const msg = successMsg || "در حافظه کپی شد.";
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(msg),
      () => fallbackCopy(text, msg)
    );
  } else {
    fallbackCopy(text, msg);
  }
}

function fallbackCopy(text, successMsg) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(successMsg || "در حافظه کپی شد.");
  } catch (_) {
    showToast("امکان کپی خودکار وجود نداشت.");
  }
  document.body.removeChild(ta);
}

/* Mobile Slide-over Glass Drawer Controller */
export function openDrawer() {
  const drawer = $("treeDrawer");
  const backdrop = $("drawerBackdrop");
  const trigger = $("openDrawerBtn");
  if (!drawer || !backdrop) return;
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    drawer.classList.add("drawer-open");
    backdrop.classList.add("open");
  });
  document.body.classList.add("drawer-open");
  if (trigger) trigger.setAttribute("aria-expanded", "true");
}

export function closeDrawer() {
  const drawer = $("treeDrawer");
  const backdrop = $("drawerBackdrop");
  const trigger = $("openDrawerBtn");
  if (!drawer || !backdrop) return;
  drawer.classList.remove("drawer-open");
  backdrop.classList.remove("open");
  document.body.classList.remove("drawer-open");
  if (trigger) trigger.setAttribute("aria-expanded", "false");
  setTimeout(() => {
    if (!drawer.classList.contains("drawer-open")) {
      backdrop.hidden = true;
    }
  }, 240);
}

export function bindDrawerEvents() {
  const openBtn = $("openDrawerBtn");
  const closeBtn = $("closeDrawerBtn");
  const backdrop = $("drawerBackdrop");

  if (openBtn) openBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeDrawer();
  });
}

/* View Renderers */
export function renderHomeView(ctx) {
  const { items, macros, MACRO_THEMES, onSelectMacro } = ctx;
  const grid = $("homeMacroGrid");
  grid.innerHTML = macros
    .map((m) => {
      const t = MACRO_THEMES[m];
      const list = items.filter((x) => x.macro === m);
      const domCount = new Set(list.map((x) => x.domain)).size;
      return `<button type="button" class="home-macro-card" data-home-macro="${esc(m)}" style="--cat-color:${t.color};--cat-rgb:${t.rgb};--cat-soft:${t.soft};--cat-border:${t.border};--cat-ink:${t.ink}">
        <span class="home-macro-icon" aria-hidden="true"><i data-lucide="${t.icon}"></i></span>
        <span class="home-macro-body">
          <span class="home-macro-title">${esc(m)}</span>
          <span class="home-macro-meta">
            <span>${toFa(list.length)} ریزمحور · ${toFa(domCount)} حوزه</span>
            <span class="home-macro-arrow" aria-hidden="true"><i data-lucide="chevron-left"></i></span>
          </span>
        </span>
      </button>`;
    })
    .join("");

  grid.querySelectorAll("[data-home-macro]").forEach((btn) => {
    btn.addEventListener("click", () => onSelectMacro(btn.dataset.homeMacro));
  });
}

export function renderCategoryStrip(ctx) {
  const { state, items, macros, domains, MACRO_THEMES, DOMAIN_THEMES, onToggleMacro, onToggleDomain } = ctx;
  const strip = $("categoryStrip");
  const hasFilter = Boolean(state.selectedMacro || state.selectedDomain || state.query);
  $("resetFilterBtn").hidden = !hasFilter;

  if (state.mode === "macro") {
    $("stripTitleText").textContent = "کلان‌محورهای دانشمند";
    $("stripBadgeText").textContent = `${toFa(macros.length)} کلان‌محور`;
    strip.className = "macro-grid";
    strip.innerHTML = macros
      .map((m) => {
        const t = MACRO_THEMES[m];
        const list = items.filter((x) => x.macro === m);
        const domCount = new Set(list.map((x) => x.domain)).size;
        const active = state.selectedMacro === m;
        return `<button type="button" class="macro-card ${active ? "active" : ""}" data-macro="${esc(m)}" title="${esc(m)}" style="--cat-color:${t.color};--cat-rgb:${t.rgb};--cat-soft:${t.soft};--cat-border:${t.border};--cat-ink:${t.ink}">
          <span class="cat-icon" aria-hidden="true"><i data-lucide="${t.icon}"></i></span>
          <span class="macro-body">
            <span class="macro-name">${esc(m)}</span>
            <span class="macro-meta">
              <span>${toFa(list.length)} ریزمحور</span>
              <span class="meta-dot" aria-hidden="true"></span>
              <span>${toFa(domCount)} حوزه</span>
            </span>
          </span>
        </button>`;
      })
      .join("");

    strip.querySelectorAll("[data-macro]").forEach((btn) => {
      btn.addEventListener("click", () => onToggleMacro(btn.dataset.macro));
    });
  } else {
    $("stripTitleText").textContent = "حوزه‌های تخصصی";
    $("stripBadgeText").textContent = `${toFa(domains.length)} حوزه`;
    strip.className = "domain-strip";
    strip.innerHTML = domains
      .map((d) => {
        const t = DOMAIN_THEMES[d];
        const count = items.filter((x) => x.domain === d).length;
        const active = state.selectedDomain === d;
        return `<button type="button" class="domain-pill ${active ? "active" : ""}" data-domain="${esc(d)}" style="--cat-color:${t.color};--cat-rgb:${t.rgb};--cat-soft:${t.soft};--cat-border:${t.border};--cat-ink:${t.ink}">
          <span class="cat-icon" aria-hidden="true"><i data-lucide="${t.icon}"></i></span>
          <span class="domain-name">${esc(d)}</span>
          <span class="domain-count">${toFa(count)}</span>
        </button>`;
      })
      .join("");

    strip.querySelectorAll("[data-domain]").forEach((btn) => {
      btn.addEventListener("click", () => onToggleDomain(btn.dataset.domain));
    });
  }
}

export function renderSubfilterBar(ctx) {
  const { state, items, macros, domains, MACRO_THEMES, DOMAIN_THEMES, onFilterDomain, onFilterMacro } = ctx;
  const bar = $("subfilterBar");

  if (state.mode === "macro") {
    const base = state.selectedMacro ? items.filter((x) => x.macro === state.selectedMacro) : items;
    const availableDomains = domains.filter((d) => base.some((x) => x.domain === d));
    bar.innerHTML = `
      <span class="subfilter-label">فیلتر حوزه تخصصی:</span>
      <button type="button" class="sf-chip ${state.selectedDomain === "" ? "active" : ""}" data-sf-domain="">
        <span>همه حوزه‌ها</span>
        <span class="sf-count">(${toFa(base.length)})</span>
      </button>
      ${availableDomains
        .map((d) => {
          const t = DOMAIN_THEMES[d];
          const cnt = base.filter((x) => x.domain === d).length;
          const active = state.selectedDomain === d;
          return `<button type="button" class="sf-chip ${active ? "active" : ""}" data-sf-domain="${esc(d)}" style="--sf-color:${t.color};--sf-soft:${t.soft};--sf-ink:${t.ink}">
            <span class="sf-dot" aria-hidden="true"></span>
            <span>${esc(d)}</span>
            <span class="sf-count">(${toFa(cnt)})</span>
          </button>`;
        })
        .join("")}
    `;
    bar.querySelectorAll("[data-sf-domain]").forEach((btn) => {
      btn.addEventListener("click", () => onFilterDomain(btn.dataset.sfDomain));
    });
  } else {
    const base = state.selectedDomain ? items.filter((x) => x.domain === state.selectedDomain) : items;
    const availableMacros = macros.filter((m) => base.some((x) => x.macro === m));
    bar.innerHTML = `
      <span class="subfilter-label">فیلتر کلان‌محور دانشمند:</span>
      <button type="button" class="sf-chip ${state.selectedMacro === "" ? "active" : ""}" data-sf-macro="">
        <span>همه کلان‌محورها</span>
        <span class="sf-count">(${toFa(base.length)})</span>
      </button>
      ${availableMacros
        .map((m) => {
          const t = MACRO_THEMES[m];
          const cnt = base.filter((x) => x.macro === m).length;
          const active = state.selectedMacro === m;
          return `<button type="button" class="sf-chip ${active ? "active" : ""}" data-sf-macro="${esc(m)}" style="--sf-color:${t.color};--sf-soft:${t.soft};--sf-ink:${t.ink}">
            <span class="sf-dot" aria-hidden="true"></span>
            <span>${esc(m)}</span>
            <span class="sf-count">(${toFa(cnt)})</span>
          </button>`;
        })
        .join("")}
    `;
    bar.querySelectorAll("[data-sf-macro]").forEach((btn) => {
      btn.addEventListener("click", () => onFilterMacro(btn.dataset.sfMacro));
    });
  }
}

export function renderTreeList(ctx) {
  const { state, items, visible, macros, domains, MACRO_THEMES, DOMAIN_THEMES, onTogglePrimary, onToggleSecondary, onSelectItem } = ctx;
  const countText = `${toFa(visible.length)} از ${toFa(items.length)} ریزمحور`;
  $("countLabel").textContent = countText;
  const mobileBadge = $("mobileCountBadge");
  if (mobileBadge) mobileBadge.textContent = `${toFa(visible.length)} ریزمحور`;
  $("expandToggleBtn").textContent = state.expandAll ? "بستن همه" : "باز کردن همه";
  const container = $("treeContainer");

  if (!visible.length) {
    container.innerHTML = '<div class="tree-empty">موردی مطابق فیلتر یا جست‌وجوی شما پیدا نشد.</div>';
    return;
  }

  const forceOpen = Boolean(state.query) || state.expandAll;
  const primaryKeys = state.mode === "macro" ? macros : domains;
  const groups = primaryKeys
    .map((k) => ({
      key: k,
      list: visible.filter((x) => (state.mode === "macro" ? x.macro === k : x.domain === k))
    }))
    .filter((g) => g.list.length > 0);

  container.innerHTML = groups
    .map(({ key, list }) => {
      const theme = state.mode === "macro" ? MACRO_THEMES[key] : DOMAIN_THEMES[key];
      const isOpen = forceOpen || groups.length === 1 || key === state.openPrimary;

      const secondaryKeys = state.mode === "macro"
        ? domains.filter((d) => list.some((x) => x.domain === d))
        : [...new Set(list.map((x) => x.axis))];

      const subHtml = isOpen
        ? `<div class="t-subgroups">
            ${secondaryKeys
              .map((sec) => {
                const leaves = list.filter((x) => (state.mode === "macro" ? x.domain === sec : x.axis === sec));
                const secOpen = forceOpen || secondaryKeys.length === 1 || (key === state.openPrimary && sec === state.openSecondary);
                const secDot = state.mode === "macro"
                  ? `<span class="t-sub-dot" style="background:${DOMAIN_THEMES[sec].color}" aria-hidden="true"></span>`
                  : "";

                return `<div class="t-subgroup">
                  <button type="button" class="t-subgroup-btn ${secOpen ? "open" : ""}" data-sec="${esc(key)}||${esc(sec)}" aria-expanded="${secOpen}">
                    ${secDot}
                    <span class="t-subgroup-title">${esc(sec)}</span>
                    <span class="t-subgroup-count">${toFa(leaves.length)}</span>
                  </button>
                  ${
                    secOpen
                      ? `<div class="t-leaves">
                          ${leaves
                            .map((x) => {
                              const sel = state.currentId === x.id;
                              const subMeta = state.mode === "macro" ? x.axis : x.macro;
                              return `<button type="button" class="t-leaf ${sel ? "selected" : ""}" data-item="${esc(x.id)}">
                                <span class="t-leaf-bullet" aria-hidden="true"></span>
                                <span class="t-leaf-content">
                                  <span>${esc(x.subaxis)}</span>
                                  <span class="t-leaf-sub">${esc(subMeta)}</span>
                                </span>
                              </button>`;
                            })
                            .join("")}
                        </div>`
                      : ""
                  }
                </div>`;
              })
              .join("")}
          </div>`
        : "";

      return `<div class="t-group" style="--grp-color:${theme.color};--grp-rgb:${theme.rgb};--grp-soft:${theme.soft};--grp-border:${theme.border};--grp-ink:${theme.ink}">
        <button type="button" class="t-group-btn ${isOpen ? "open" : ""}" data-pri="${esc(key)}" aria-expanded="${isOpen}">
          <span class="t-dot" aria-hidden="true"></span>
          <span class="t-group-title">${esc(key)}</span>
          <span class="t-badge">${toFa(list.length)}</span>
          <span class="t-chev" aria-hidden="true"><i data-lucide="chevron-left"></i></span>
        </button>
        ${subHtml}
      </div>`;
    })
    .join("");

  container.querySelectorAll("[data-pri]").forEach((btn) => {
    btn.addEventListener("click", () => onTogglePrimary(btn.dataset.pri));
  });
  container.querySelectorAll("[data-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [p, s] = btn.dataset.sec.split("||");
      onToggleSecondary(p, s);
    });
  });
  container.querySelectorAll("[data-item]").forEach((btn) => {
    btn.addEventListener("click", () => {
      onSelectItem(btn.dataset.item);
      if (window.innerWidth <= 900) closeDrawer();
    });
  });
}

export function renderDetailCard(ctx) {
  const { current, visible, macros, domains, MACRO_THEMES, DOMAIN_THEMES, buildDirectLink, onJumpMacro, onSelectItem } = ctx;
  const card = $("detailCard");
  if (!current) {
    card.innerHTML = '<div class="empty-detail">ریزمحوری مطابق فیلتر فعلی برای نمایش وجود ندارد.</div>';
    return;
  }

  const mt = MACRO_THEMES[current.macro] || MACRO_THEMES[macros[0]];
  const dt = DOMAIN_THEMES[current.domain] || DOMAIN_THEMES[domains[0]];
  const products = String(current.products || "")
    .split("؛")
    .map((s) => s.trim())
    .filter(Boolean);

  const idx = visible.findIndex((x) => x.id === current.id);
  const prevItem = idx > 0 ? visible[idx - 1] : null;
  const nextItem = idx >= 0 && idx < visible.length - 1 ? visible[idx + 1] : null;

  card.innerHTML = `
    <div class="detail-head">
      <div class="detail-top-row">
        <button type="button" class="macro-pill-btn" id="jumpMacroBtn" title="فیلتر بر اساس این کلان‌محور دانشمند" style="--m-color:${mt.color};--m-rgb:${mt.rgb};--m-soft:${mt.soft};--m-border:${mt.border};--m-ink:${mt.ink}">
          <span class="macro-pill-dot" aria-hidden="true"></span>
          <span>کلان‌محور دانشمند: ${esc(current.macro)}</span>
        </button>
        <div class="head-actions">
          <span class="code-pill">${esc(current.id)}</span>
          <button type="button" class="action-btn" id="copyLinkBtn" title="کپی لینک مستقیم این ریزمحور">
            <i data-lucide="link" aria-hidden="true"></i>
            کپی لینک مستقیم
          </button>
          <button type="button" class="action-btn" id="copyRefBtn" title="کپی کد و مشخصات کامل این محور">
            <i data-lucide="copy" aria-hidden="true"></i>
            کپی مشخصات محور
          </button>
          <button type="button" class="action-btn" id="printBtn" title="چاپ یا ذخیره PDF کارت جزئیات">
            <i data-lucide="printer" aria-hidden="true"></i>
            چاپ
          </button>
        </div>
      </div>

      <div class="crumbs">
        <span class="crumb-domain" style="--d-color:${dt.color};--d-ink:${dt.ink}">
          <span class="crumb-dot" aria-hidden="true"></span>
          ${esc(current.domain)}
        </span>
        <span class="crumb-sep">‹</span>
        <span>${esc(current.axis)}</span>
      </div>

      <h2 class="detail-title">${esc(current.subaxis)}</h2>
    </div>

    <div class="detail-body">
      <section class="section-block">
        <h3 class="section-label"><span class="section-bar" aria-hidden="true"></span>شرح مسئله، دامنه و حدود ایده‌پردازی</h3>
        <p class="desc-text">${esc(current.description)}</p>
      </section>

      <section class="section-block">
        <h3 class="section-label"><span class="section-bar" aria-hidden="true"></span>نمونه محصولات قابل تعریف</h3>
        <div class="chips">
          ${products.map((p) => `<span class="chip">${esc(p)}</span>`).join("")}
        </div>
        <p class="chip-note">مثال‌ها صرفاً برای ایده‌پردازی هستند و تیم می‌تواند محصول یا خدمت متفاوتی در همین دامنه پیشنهاد دهد.</p>
      </section>

      <section class="section-block info-grid">
        <div class="info-box">
          <h3 class="info-box-title">
            <span class="info-box-icon" aria-hidden="true"><i data-lucide="factory"></i></span>
            صنایع و مشتریان بالقوه
          </h3>
          <p>${esc(current.industry)}</p>
        </div>
        <div class="info-box">
          <h3 class="info-box-title">
            <span class="info-box-icon" aria-hidden="true"><i data-lucide="check-circle-2"></i></span>
            خروجی قابل سنجش در دوره رشد
          </h3>
          <p>${esc(current.outcome)}</p>
        </div>
      </section>

      <section class="section-block">
        <div class="align-box">
          <div>
            <div class="align-item-label">کلان‌محور دانشمند</div>
            <div class="align-item-val">${esc(current.macro)}</div>
          </div>
          <div>
            <div class="align-item-label">حوزه تخصصی</div>
            <div class="align-item-val">${esc(current.domain)}</div>
          </div>
          <div>
            <div class="align-item-label">محور اصلی</div>
            <div class="align-item-val">${esc(current.axis)}</div>
          </div>
        </div>
      </section>

      <div class="detail-footer">
        <div class="detail-note">
          صنایع نام‌برده صرفاً بازارهای بالقوه هستند و به معنای سفارش یا تعهد خرید قطعی نیستند. ارزیابی فنی، سطح بلوغ و حمایت متناسب در کمیته تخصصی انجام می‌شود.
        </div>
        <div class="pager">
          <button type="button" class="pager-btn" id="prevBtn" ${prevItem ? "" : "disabled"}>
            <i data-lucide="chevron-right" aria-hidden="true"></i>
            قبلی
          </button>
          <button type="button" class="pager-btn" id="nextBtn" ${nextItem ? "" : "disabled"}>
            بعدی
            <i data-lucide="chevron-left" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  $("jumpMacroBtn").addEventListener("click", () => onJumpMacro(current));
  $("copyLinkBtn").addEventListener("click", () => {
    copyText(buildDirectLink(current.id), "لینک مستقیم این ریزمحور در حافظه کپی شد.");
  });
  $("copyRefBtn").addEventListener("click", () => {
    const refText = [
      `کد ریزمحور: ${current.id}`,
      `کلان‌محور دانشمند: ${current.macro}`,
      `حوزه تخصصی: ${current.domain}`,
      `محور اصلی: ${current.axis}`,
      `ریزمحور دقیق: ${current.subaxis}`
    ].join("\n");
    copyText(refText, "مشخصات دقیق محور در حافظه کپی شد.");
  });
  $("printBtn").addEventListener("click", () => window.print());

  if (prevItem) $("prevBtn").addEventListener("click", () => onSelectItem(prevItem.id));
  if (nextItem) $("nextBtn").addEventListener("click", () => onSelectItem(nextItem.id));
}

export function renderMatrixView(ctx) {
  const { items, macros, domains, MACRO_THEMES, onJumpMacro, onJumpCell } = ctx;
  const total = items.length;
  const maxCount = Math.max(...macros.map((m) => items.filter((x) => x.macro === m).length), 1);

  const barsGrid = $("macroBarsGrid");
  barsGrid.innerHTML = macros
    .map((m) => {
      const t = MACRO_THEMES[m];
      const cnt = items.filter((x) => x.macro === m).length;
      const pct = Math.round((cnt / total) * 100);
      const widthPct = Math.round((cnt / maxCount) * 100);
      return `<button type="button" class="bar-row" data-jump-macro="${esc(m)}" style="--cat-color:${t.color};--cat-soft:${t.soft};--cat-border:${t.border};--cat-ink:${t.ink}">
        <div class="bar-top">
          <span class="bar-name">
            <span class="t-dot" style="background:${t.color}" aria-hidden="true"></span>
            <span>${esc(m)}</span>
          </span>
          <span class="bar-nums">${toFa(cnt)} ریزمحور (${toFa(pct)}٪)</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${widthPct}%"></div></div>
      </button>`;
    })
    .join("");

  barsGrid.querySelectorAll("[data-jump-macro]").forEach((btn) => {
    btn.addEventListener("click", () => onJumpMacro(btn.dataset.jumpMacro));
  });

  const wrap = $("matrixTableWrap");
  const colTotals = domains.map((d) => items.filter((x) => x.domain === d).length);

  wrap.innerHTML = `
    <table class="matrix-table">
      <thead>
        <tr>
          <th class="col-macro">کلان‌محور دانشمند</th>
          ${domains.map((d) => `<th>${esc(d)}</th>`).join("")}
          <th>جمع</th>
        </tr>
      </thead>
      <tbody>
        ${macros
          .map((m) => {
            const t = MACRO_THEMES[m];
            const rowList = items.filter((x) => x.macro === m);
            const cells = domains
              .map((d) => {
                const cnt = rowList.filter((x) => x.domain === d).length;
                if (!cnt) return '<td><span class="matrix-zero">—</span></td>';
                return `<td>
                  <button type="button" class="matrix-cell-btn" data-cell-macro="${esc(m)}" data-cell-domain="${esc(d)}" style="--cat-color:${t.color};--cat-soft:${t.soft};--cat-border:${t.border};--cat-ink:${t.ink}">
                    ${toFa(cnt)}
                  </button>
                </td>`;
              })
              .join("");
            return `<tr>
              <td class="col-macro">
                <span class="matrix-macro-label">
                  <span class="t-dot" style="background:${t.color}" aria-hidden="true"></span>
                  <span>${esc(m)}</span>
                </span>
              </td>
              ${cells}
              <td class="matrix-total">${toFa(rowList.length)}</td>
            </tr>`;
          })
          .join("")}
      </tbody>
      <tfoot>
        <tr>
          <td class="col-macro">جمع کل</td>
          ${colTotals.map((c) => `<td>${toFa(c)}</td>`).join("")}
          <td>${toFa(total)}</td>
        </tr>
      </tfoot>
    </table>
  `;

  wrap.querySelectorAll("[data-cell-macro]").forEach((btn) => {
    btn.addEventListener("click", () => onJumpCell(btn.dataset.cellMacro, btn.dataset.cellDomain));
  });
}
