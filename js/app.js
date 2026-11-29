/**
 * Core Application Logic: State, Fetch Loader, Deep Linking, Themes & Native Persian Search
 */
import {
  $,
  toFa,
  refreshIcons,
  runWithTransition,
  showToast,
  closeDrawer,
  bindDrawerEvents,
  renderHomeView,
  renderCategoryStrip,
  renderSubfilterBar,
  renderTreeList,
  renderDetailCard,
  renderMatrixView
} from "./ui.js";

const STYLE_STORAGE_KEY = "atlas_ui_style_v1";
const VALID_STYLES = new Set(["liquid", "glass", "spatial"]);
const DATA_URL = "./data/atlas-data.json";

const MACRO_THEMES = {
  "امنیت غذایی": {
    color: "#2E6F40", rgb: "46, 111, 64", soft: "#EDF6F0", border: "#BFE0C8", ink: "#1E4F2C",
    icon: "sprout"
  },
  "اقتصاد دیجیتال و هوش مصنوعی": {
    color: "#8A2B4C", rgb: "138, 43, 76", soft: "#FAEEF2", border: "#E3BDCB", ink: "#611B34",
    icon: "cpu"
  },
  "معدن": {
    color: "#7C522F", rgb: "124, 82, 47", soft: "#F7F1EB", border: "#DEC9B6", ink: "#59391F",
    icon: "pickaxe"
  },
  "صنعتی‌سازی ساختمان و فناوری‌های پیشرفته مرتبط": {
    color: "#1B6378", rgb: "27, 99, 120", soft: "#ECF5F8", border: "#BBD9E2", ink: "#124656",
    icon: "building-2"
  },
  "صنایع بالادستی نفت و گاز و پتروشیمی": {
    color: "#284B7A", rgb: "40, 75, 122", soft: "#EEF3FA", border: "#C2D3EA", ink: "#1B3559",
    icon: "droplets"
  },
  "حمل‌ونقل ترکیبی": {
    color: "#B45309", rgb: "180, 83, 9", soft: "#FDF4EB", border: "#ECCCA8", ink: "#823A06",
    icon: "truck"
  },
  "زنجیره فولاد": {
    color: "#9F3E24", rgb: "159, 62, 36", soft: "#FAF0EC", border: "#E5C3B6", ink: "#732A17",
    icon: "flame"
  },
  "سایر زمینه‌های فناوری": {
    color: "#5C437A", rgb: "92, 67, 122", soft: "#F4F0F9", border: "#D5C6E5", ink: "#412D58",
    icon: "settings"
  }
};

const DOMAIN_THEMES = {
  "شیمی و مواد": {
    color: "#2B4C7E", rgb: "43, 76, 126", soft: "#EEF3FA", border: "#C4D4EA", ink: "#1E375C",
    icon: "flask-conical"
  },
  "زیست و سلامت": {
    color: "#1B6B58", rgb: "27, 107, 88", soft: "#EAF5F1", border: "#BBE0D5", ink: "#124D3F",
    icon: "dna"
  },
  "کشاورزی و امنیت غذایی": {
    color: "#4F6D2A", rgb: "79, 109, 42", soft: "#F1F6EA", border: "#CDDDBB", ink: "#384E1D",
    icon: "leaf"
  },
  "مکانیک": {
    color: "#A84A28", rgb: "168, 74, 40", soft: "#FAF0EB", border: "#E8C6B7", ink: "#7D341A",
    icon: "cog"
  },
  "برق و الکترونیک": {
    color: "#B36B00", rgb: "179, 107, 0", soft: "#FDF6E8", border: "#EBD2A0", ink: "#804C00",
    icon: "zap"
  },
  "فیزیک": {
    color: "#6B3A6E", rgb: "107, 58, 110", soft: "#F6EFF7", border: "#D9C2DB", ink: "#4E2850",
    icon: "atom"
  },
  "معدن و صنایع معدنی": {
    color: "#7D5332", rgb: "125, 83, 50", soft: "#F7F1EB", border: "#DECBB9", ink: "#5B3B22",
    icon: "mountain"
  },
  "عمران و مسکن": {
    color: "#1E6075", rgb: "30, 96, 117", soft: "#ECF5F8", border: "#BDD9E2", ink: "#144555",
    icon: "hard-hat"
  },
  "هوش مصنوعی و فناوری اطلاعات و ارتباطات": {
    color: "#8E2C49", rgb: "142, 44, 73", soft: "#F9EEF2", border: "#E3BECA", ink: "#681E34",
    icon: "circuit-board"
  }
};

const macros = Object.keys(MACRO_THEMES);
const domains = Object.keys(DOMAIN_THEMES);

let items = [];
let byId = {};

const state = {
  ready: false,
  view: "home",        // "home" | "tree" | "matrix"
  mode: "macro",       // "macro" | "domain"
  style: "liquid",     // "liquid" | "glass" | "spatial"
  selectedMacro: "",
  selectedDomain: "",
  query: "",
  expandAll: false,
  openPrimary: "",
  openSecondary: "",
  currentId: ""
};

/* Native Persian Search Normalization (ي/ی, ك/ک, zero-width spaces) */
function norm(s) {
  return String(s ?? "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[‌‎‏]/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}

/* Style Persistence */
function loadSavedStyle() {
  try {
    const saved = window.localStorage.getItem(STYLE_STORAGE_KEY);
    if (saved && VALID_STYLES.has(saved)) return saved;
  } catch (_) {}
  return "liquid";
}

function applyStyle(styleName, persist) {
  const next = VALID_STYLES.has(styleName) ? styleName : "liquid";
  state.style = next;
  document.documentElement.setAttribute("data-style", next);
  document.querySelectorAll("[data-style-choice]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.styleChoice === next);
  });
  if (persist) {
    try {
      window.localStorage.setItem(STYLE_STORAGE_KEY, next);
    } catch (_) {}
  }
}

/* Accent Theme Sync */
function applyAccentTheme(item) {
  const t = state.mode === "macro"
    ? (MACRO_THEMES[item ? item.macro : macros[0]] || MACRO_THEMES[macros[0]])
    : (DOMAIN_THEMES[item ? item.domain : domains[0]] || DOMAIN_THEMES[domains[0]]);
  const r = document.documentElement.style;
  r.setProperty("--accent", t.color);
  r.setProperty("--accent-rgb", t.rgb);
  r.setProperty("--accent-soft", t.soft);
  r.setProperty("--accent-border", t.border);
  r.setProperty("--accent-ink", t.ink);
}

/* Deep Linking & Browser History */
function readIdFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const qId = params.get("id");
    if (qId) {
      const clean = qId.trim().toUpperCase();
      if (byId[clean]) return clean;
    }
    const hash = window.location.hash || "";
    const hashMatch = hash.match(/(?:^#id=|^#)([A-Za-z]{2}-\d{2})/i);
    if (hashMatch) {
      const clean = hashMatch[1].toUpperCase();
      if (byId[clean]) return clean;
    }
  } catch (_) {}
  return "";
}

function buildDirectLink(id) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("id", id);
    url.hash = "";
    return url.toString();
  } catch (_) {
    const base = window.location.href.split("?")[0].split("#")[0];
    return `${base}?id=${encodeURIComponent(id)}`;
  }
}

function syncUrlWithState(replace) {
  try {
    const url = new URL(window.location.href);
    if (state.view === "tree" && state.currentId && byId[state.currentId]) {
      const currentUrlId = readIdFromUrl();
      if (!replace && currentUrlId === state.currentId) return;
      url.searchParams.set("id", state.currentId);
      url.hash = "";
      const payload = { view: "tree", id: state.currentId };
      if (replace) window.history.replaceState(payload, "", url.toString());
      else window.history.pushState(payload, "", url.toString());
    } else if (state.view === "home" || state.view === "matrix") {
      if (!replace && !url.searchParams.has("id") && (!window.history.state || window.history.state.view === state.view)) {
        return;
      }
      url.searchParams.delete("id");
      url.hash = "";
      const payload = { view: state.view, id: "" };
      if (replace) window.history.replaceState(payload, "", url.toString());
      else window.history.pushState(payload, "", url.toString());
    }
  } catch (_) {}
}

/* Filtering */
function getFilteredItems() {
  const q = norm(state.query);
  return items.filter((x) => {
    if (state.selectedMacro && x.macro !== state.selectedMacro) return false;
    if (state.selectedDomain && x.domain !== state.selectedDomain) return false;
    if (q) {
      const hay = norm([x.id, x.macro, x.domain, x.axis, x.subaxis, x.description, x.products, x.industry, x.outcome].join(" "));
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function syncCurrentWithVisible(visible) {
  if (!visible.length) {
    state.currentId = "";
    return;
  }
  if (!visible.some((x) => x.id === state.currentId)) {
    const first = visible[0];
    state.currentId = first.id;
    if (state.mode === "macro") {
      state.openPrimary = first.macro;
      state.openSecondary = first.domain;
    } else {
      state.openPrimary = first.domain;
      state.openSecondary = first.axis;
    }
  }
}

/* Core Render */
function render(opts = {}) {
  if (!state.ready) return;

  const doRender = () => {
    const isHome = state.view === "home";
    const isTree = state.view === "tree";
    const isMatrix = state.view === "matrix";

    $("loadingView").hidden = true;
    $("errorView").hidden = true;

    $("viewHomeBtn").classList.toggle("active", isHome);
    $("viewHomeBtn").setAttribute("aria-selected", String(isHome));
    $("viewTreeBtn").classList.toggle("active", isTree);
    $("viewTreeBtn").setAttribute("aria-selected", String(isTree));
    $("viewMatrixBtn").classList.toggle("active", isMatrix);
    $("viewMatrixBtn").setAttribute("aria-selected", String(isMatrix));

    $("homeView").hidden = !isHome;
    $("layerControl").hidden = !isTree;
    $("stripSection").hidden = !isTree;
    $("subfilterSection").hidden = !isTree;
    $("mobileDrawerBar").hidden = !isTree;
    $("explorerView").hidden = !isTree;
    $("matrixView").hidden = !isMatrix;

    $("modeMacroBtn").classList.toggle("active", state.mode === "macro");
    $("modeDomainBtn").classList.toggle("active", state.mode === "domain");

    if (isHome) {
      closeDrawer();
      applyAccentTheme(byId[state.currentId] || items[0]);
      renderHomeView({
        items,
        macros,
        MACRO_THEMES,
        onSelectMacro: (m) => {
          state.view = "tree";
          state.mode = "macro";
          state.selectedMacro = m;
          state.selectedDomain = "";
          state.query = "";
          $("searchInput").value = "";
          const first = items.find((x) => x.macro === m);
          if (first) {
            state.currentId = first.id;
            state.openPrimary = first.macro;
            state.openSecondary = first.domain;
          }
          render({ animate: true });
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
      if (!opts.skipHistory) syncUrlWithState(Boolean(opts.replaceHistory));
    } else if (isTree) {
      const visible = getFilteredItems();
      syncCurrentWithVisible(visible);
      $("clearBtn").hidden = !state.query;

      renderCategoryStrip({
        state,
        items,
        macros,
        domains,
        MACRO_THEMES,
        DOMAIN_THEMES,
        onToggleMacro: (m) => {
          state.selectedMacro = state.selectedMacro === m ? "" : m;
          state.selectedDomain = "";
          if (state.selectedMacro) {
            const first = items.find((x) => x.macro === state.selectedMacro);
            if (first) {
              state.currentId = first.id;
              state.openPrimary = first.macro;
              state.openSecondary = first.domain;
            }
          }
          render();
        },
        onToggleDomain: (d) => {
          state.selectedDomain = state.selectedDomain === d ? "" : d;
          state.selectedMacro = "";
          if (state.selectedDomain) {
            const first = items.find((x) => x.domain === state.selectedDomain);
            if (first) {
              state.currentId = first.id;
              state.openPrimary = first.domain;
              state.openSecondary = first.axis;
            }
          }
          render();
        }
      });

      renderSubfilterBar({
        state,
        items,
        macros,
        domains,
        MACRO_THEMES,
        DOMAIN_THEMES,
        onFilterDomain: (d) => {
          state.selectedDomain = d;
          render();
        },
        onFilterMacro: (m) => {
          state.selectedMacro = m;
          render();
        }
      });

      renderTreeOnly(visible);

      const current = byId[state.currentId];
      if (current) applyAccentTheme(current);
      renderDetailCard({
        current,
        visible,
        macros,
        domains,
        MACRO_THEMES,
        DOMAIN_THEMES,
        buildDirectLink,
        onJumpMacro: (cur) => {
          state.mode = "macro";
          state.selectedMacro = cur.macro;
          state.selectedDomain = "";
          state.openPrimary = cur.macro;
          state.openSecondary = cur.domain;
          render();
        },
        onSelectItem: (id) => selectItem(id)
      });

      if (!opts.skipHistory) syncUrlWithState(Boolean(opts.replaceHistory));
    } else if (isMatrix) {
      closeDrawer();
      renderMatrixView({
        items,
        macros,
        domains,
        MACRO_THEMES,
        onJumpMacro: (m) => {
          state.view = "tree";
          state.mode = "macro";
          state.selectedMacro = m;
          state.selectedDomain = "";
          state.query = "";
          $("searchInput").value = "";
          const first = items.find((x) => x.macro === m);
          if (first) {
            state.currentId = first.id;
            state.openPrimary = first.macro;
            state.openSecondary = first.domain;
          }
          render({ animate: true });
        },
        onJumpCell: (m, d) => {
          state.view = "tree";
          state.mode = "macro";
          state.selectedMacro = m;
          state.selectedDomain = d;
          state.query = "";
          $("searchInput").value = "";
          const first = items.find((x) => x.macro === m && x.domain === d);
          if (first) {
            state.currentId = first.id;
            state.openPrimary = first.macro;
            state.openSecondary = first.domain;
          }
          render({ animate: true });
        }
      });
      if (!opts.skipHistory) syncUrlWithState(Boolean(opts.replaceHistory));
    }

    refreshIcons();
  };

  if (opts.animate) {
    runWithTransition(doRender);
  } else {
    doRender();
  }
}

function renderTreeOnly(visible) {
  renderTreeList({
    state,
    items,
    visible,
    macros,
    domains,
    MACRO_THEMES,
    DOMAIN_THEMES,
    onTogglePrimary: (k) => {
      state.expandAll = false;
      if (state.openPrimary === k) {
        state.openPrimary = "";
      } else {
        state.openPrimary = k;
        const first = visible.find((x) => (state.mode === "macro" ? x.macro === k : x.domain === k));
        if (first) state.openSecondary = state.mode === "macro" ? first.domain : first.axis;
      }
      renderTreeOnly(visible);
      refreshIcons();
    },
    onToggleSecondary: (p, s) => {
      state.expandAll = false;
      state.openPrimary = p;
      state.openSecondary = state.openSecondary === s ? "" : s;
      renderTreeOnly(visible);
      refreshIcons();
    },
    onSelectItem: (id) => selectItem(id)
  });
}

function selectItem(id, opts) {
  const item = byId[id];
  if (!item) return;
  state.currentId = item.id;
  if (state.mode === "macro") {
    state.openPrimary = item.macro;
    state.openSecondary = item.domain;
  } else {
    state.openPrimary = item.domain;
    state.openSecondary = item.axis;
  }
  render(opts);
}

function applyItemFromHistory(id) {
  const item = byId[id];
  if (!item) return;
  state.view = "tree";
  state.currentId = item.id;
  if (state.selectedMacro && state.selectedMacro !== item.macro) {
    state.selectedMacro = item.macro;
  }
  if (state.selectedDomain && state.selectedDomain !== item.domain) {
    state.selectedDomain = "";
  }
  if (state.query) {
    const q = norm(state.query);
    const hay = norm([item.id, item.macro, item.domain, item.axis, item.subaxis, item.description, item.products, item.industry, item.outcome].join(" "));
    if (!hay.includes(q)) {
      state.query = "";
      $("searchInput").value = "";
    }
  }
  if (state.mode === "macro") {
    state.openPrimary = item.macro;
    state.openSecondary = item.domain;
  } else {
    state.openPrimary = item.domain;
    state.openSecondary = item.axis;
  }
  render({ skipHistory: true });
}

/* Wire Static Controls */
function bindGlobalControls() {
  bindDrawerEvents();

  const goHome = () => {
    if (!state.ready) return;
    state.view = "home";
    render({ animate: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const enterTree = () => {
    if (!state.ready) return;
    state.view = "tree";
    if (!state.currentId) {
      const first = items.find((x) => x.macro === macros[0]) || items[0];
      if (first) {
        state.selectedMacro = first.macro;
        state.currentId = first.id;
        state.openPrimary = first.macro;
        state.openSecondary = first.domain;
      }
    }
    render({ animate: true });
  };

  const enterMatrix = () => {
    if (!state.ready) return;
    state.view = "matrix";
    render({ animate: true });
  };

  $("brandHomeBtn").addEventListener("click", goHome);
  $("viewHomeBtn").addEventListener("click", goHome);
  $("viewTreeBtn").addEventListener("click", enterTree);
  $("viewMatrixBtn").addEventListener("click", enterMatrix);
  $("homeEnterTreeBtn").addEventListener("click", enterTree);
  $("homeEnterMatrixBtn").addEventListener("click", enterMatrix);

  $("homeSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.ready) return;
    const q = $("homeSearchInput").value.trim();
    state.view = "tree";
    state.selectedMacro = "";
    state.selectedDomain = "";
    state.query = q;
    $("searchInput").value = q;
    render({ animate: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelectorAll("[data-style-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const choice = btn.dataset.styleChoice;
      runWithTransition(() => applyStyle(choice, true));
      const labels = {
        liquid: "سبک Liquid Glass فعال شد.",
        glass: "سبک Glassmorphism فعال شد.",
        spatial: "سبک Spatial فعال شد."
      };
      showToast(labels[choice] || "سبک ظاهری تغییر کرد.");
    });
  });

  $("modeMacroBtn").addEventListener("click", () => {
    if (!state.ready || state.mode === "macro") return;
    state.mode = "macro";
    const cur = byId[state.currentId];
    if (cur) {
      state.openPrimary = cur.macro;
      state.openSecondary = cur.domain;
    }
    render({ replaceHistory: true });
  });

  $("modeDomainBtn").addEventListener("click", () => {
    if (!state.ready || state.mode === "domain") return;
    state.mode = "domain";
    const cur = byId[state.currentId];
    if (cur) {
      state.openPrimary = cur.domain;
      state.openSecondary = cur.axis;
    }
    render({ replaceHistory: true });
  });

  $("resetFilterBtn").addEventListener("click", () => {
    state.selectedMacro = "";
    state.selectedDomain = "";
    state.query = "";
    $("searchInput").value = "";
    render({ replaceHistory: true });
  });

  $("searchInput").addEventListener("input", (e) => {
    state.query = e.target.value.trim();
    render({ replaceHistory: true });
  });

  $("clearBtn").addEventListener("click", () => {
    state.query = "";
    $("searchInput").value = "";
    render({ replaceHistory: true });
  });

  $("expandToggleBtn").addEventListener("click", () => {
    state.expandAll = !state.expandAll;
    renderTreeOnly(getFilteredItems());
    refreshIcons();
  });

  $("retryLoadBtn").addEventListener("click", () => loadAtlasData());

  window.addEventListener("popstate", (e) => {
    if (!state.ready) return;
    const st = e.state || {};
    const urlId = readIdFromUrl();
    if (st.id && byId[st.id]) {
      applyItemFromHistory(st.id);
    } else if (urlId) {
      applyItemFromHistory(urlId);
    } else if (st.view === "matrix") {
      state.view = "matrix";
      render({ skipHistory: true });
    } else {
      state.view = "home";
      render({ skipHistory: true });
    }
  });

  window.addEventListener("hashchange", () => {
    if (!state.ready) return;
    const id = readIdFromUrl();
    if (id && (state.view !== "tree" || id !== state.currentId)) {
      applyItemFromHistory(id);
    }
  });
}

/* Async Data Loader with Skeleton & Offline Error Handling */
async function loadAtlasData() {
  $("loadingView").hidden = false;
  $("errorView").hidden = true;
  $("homeView").hidden = true;
  $("explorerView").hidden = true;
  $("matrixView").hidden = true;
  refreshIcons();

  try {
    const res = await fetch(DATA_URL, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || !data.length) {
      throw new Error("Empty or invalid JSON data");
    }

    items = data;
    byId = Object.fromEntries(items.map((x) => [x.id, x]));
    state.ready = true;

    $("statMacros").textContent = toFa(macros.length);
    $("statDomains").textContent = toFa(domains.length);
    $("statAxes").textContent = toFa(new Set(items.map((x) => `${x.domain}||${x.axis}`)).size);
    $("statLeaves").textContent = toFa(items.length);

    const initialUrlId = readIdFromUrl();
    if (initialUrlId && byId[initialUrlId]) {
      const target = byId[initialUrlId];
      state.view = "tree";
      state.selectedMacro = target.macro;
      state.currentId = target.id;
      state.openPrimary = target.macro;
      state.openSecondary = target.domain;
    } else {
      const defaultItem = items.find((x) => x.macro === macros[0]) || items[0];
      state.view = "home";
      if (defaultItem) {
        state.selectedMacro = defaultItem.macro;
        state.currentId = defaultItem.id;
        state.openPrimary = defaultItem.macro;
        state.openSecondary = defaultItem.domain;
      }
    }

    render({ replaceHistory: true });
  } catch (err) {
    state.ready = false;
    $("loadingView").hidden = true;
    $("errorView").hidden = false;
    refreshIcons();
    console.error("Failed to load atlas-data.json:", err);
  }
}

/* Bootstrap */
applyStyle(loadSavedStyle(), false);
bindGlobalControls();
loadAtlasData();
window.addEventListener("load", refreshIcons);
