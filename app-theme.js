(() => {
  const applySavedTheme = () => {
    let mode = "light";
    try { mode = localStorage.getItem("sf-theme") || "light"; } catch (_) {}
    const resolved = mode === "system"
      ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : mode;
    document.documentElement.setAttribute("data-theme", resolved);
  };

  const isBluePrimary = (bg) => {
    const m = (bg || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return false;
    const r = Number(m[1]), b = Number(m[3]);
    const a = m[4] === undefined ? 1 : Number(m[4]);
    if (a < 0.25) return false;
    return b - r >= 22 && r < 185;
  };

  const cleanLabel = (raw) => {
    let text = (raw || "")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .split("(")[0]
      .trim();
    text = text.replace(/^PDF\s+/i, "").trim() || text;
    if (text.length <= 18) return text;
    const words = text.split(" ");
    if (words[1] === "&" && words[2]) return `${words[0]} & ${words[2]}`;
    return words.slice(0, 2).join(" ").replace(/[\s&/,-]+$/, "");
  };

  const buildCompactTabs = () => {
    if (document.querySelector(".sf-tool-tabs")) return;

    const candidates = Array.from(document.querySelectorAll("section, article, div")).filter((el) => {
      if (el.closest("header, footer, nav")) return false;
      const heading = el.querySelector(":scope > h2, :scope > h3, :scope > div:first-child > h2, :scope > div:first-child > h3");
      const hasControl = el.querySelector("input, select, textarea, button");
      return Boolean(heading && hasControl);
    });

    const leafCards = candidates.filter(
      (el) => !candidates.some((other) => other !== el && el.contains(other))
    );

    const groups = new Map();
    leafCards.forEach((card) => {
      const parent = card.parentElement;
      if (!parent) return;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(card);
    });

    let bestGroup = [];
    for (const [, list] of groups.entries()) {
      if (list.length >= 2 && list.length > bestGroup.length) bestGroup = list;
    }

    if (bestGroup.length < 2) return;

    const bar = document.createElement("div");
    bar.className = "sf-tool-tabs";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", "Switch tool");

    const activate = (idx, shouldScroll = false) => {
      bestGroup.forEach((card, i) => {
        const show = idx === "all" || i === idx;
        card.classList.toggle("sf-tab-hidden", !show);
      });
      bar.querySelectorAll(".sf-tab-pill").forEach((btn) => {
        const match = btn.dataset.tabIdx === String(idx);
        btn.classList.toggle("is-active", match);
        btn.setAttribute("aria-selected", match ? "true" : "false");
      });
      if (shouldScroll) window.scrollTo({ top: 0, behavior: "smooth" });
    };

    bestGroup.forEach((card, i) => {
      const heading = card.querySelector(":scope > h2, :scope > h3, :scope > div:first-child > h2, :scope > div:first-child > h3");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sf-tab-pill";
      btn.dataset.tabIdx = String(i);
      btn.setAttribute("role", "tab");
      btn.textContent = cleanLabel(heading ? heading.textContent : `Tool ${i + 1}`) || `Tool ${i + 1}`;
      btn.addEventListener("click", () => activate(i, true));
      bar.appendChild(btn);
    });

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "sf-tab-pill";
    allBtn.dataset.tabIdx = "all";
    allBtn.setAttribute("role", "tab");
    allBtn.textContent = "All";
    allBtn.addEventListener("click", () => activate("all", true));
    bar.appendChild(allBtn);

    bestGroup[0].parentElement.insertBefore(bar, bestGroup[0]);
    activate(0, false);
  };

  const enhance = () => {
    applySavedTheme();

    // Dark-blue "SF" badge ko lavender app badge mein badlo
    document.querySelectorAll("div, span, a").forEach((el) => {
      if (el.children.length === 0 && (el.textContent || "").trim() === "SF") {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 24 && rect.width <= 68 && rect.height >= 24 && rect.height <= 68) {
          el.classList.add("sf-up-logo");
        }
      }
    });

    // Primary blue buttons vs secondary buttons identify karo
    document.querySelectorAll('button, input[type="submit"], a.btn, a[class*="button"]').forEach((el) => {
      if (el.classList.contains("sf-tab-pill")) return;
      const cs = window.getComputedStyle(el);
      const cls = (el.className || "").toString().toLowerCase();
      if (el.matches('input[type="submit"]') || cls.includes("primary") || isBluePrimary(cs.backgroundColor)) {
        el.classList.add("sf-up-primary");
      } else if (cs.borderStyle !== "none" || cs.backgroundColor !== "rgba(0, 0, 0, 0)") {
        el.classList.add("sf-up-secondary");
      }
    });

    // File input rows ko mobile par wrap karne do
    document.querySelectorAll('input[type="file"]').forEach((fileInput) => {
      const parent = fileInput.parentElement;
      if (parent && window.getComputedStyle(parent).display === "flex") {
        parent.style.flexWrap = "wrap";
        parent.style.gap = "8px";
      }
    });

    // Lavender app theme + compact mobile spacing CSS
    if (!document.getElementById("sf-app-theme-override")) {
      const style = document.createElement("style");
      style.id = "sf-app-theme-override";
      style.textContent = `
        :root {
          --sf-bg: #f8f6fe;
          --sf-surface: #ffffff;
          --sf-soft: #f5f2fd;
          --sf-ink: #111827;
          --sf-muted: #64748b;
          --sf-line: #eae4fa;
          --sf-violet: #7c3aed;
          --sf-violet-2: #9333ea;
          --sf-violet-deep: #6d28d9;
          --sf-violet-soft: #ede9fe;
        }
        [data-theme="dark"] {
          --sf-bg: #0f0c1d;
          --sf-surface: #18142b;
          --sf-soft: #221c3a;
          --sf-ink: #f8fafc;
          --sf-muted: #a1a7c4;
          --sf-line: #2d264b;
          --sf-violet: #8b5cf6;
          --sf-violet-2: #a855f7;
          --sf-violet-deep: #c4b5fd;
          --sf-violet-soft: #2e2455;
        }

        body {
          background: var(--sf-bg) !important;
          color: var(--sf-ink) !important;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Arial, sans-serif !important;
          padding-bottom: 72px !important;
        }

        header {
          margin-bottom: 8px !important;
          padding-top: 8px !important;
          padding-bottom: 8px !important;
        }
        [data-theme="dark"] header {
          background: rgba(20, 16, 36, 0.96) !important;
          border-bottom-color: var(--sf-line) !important;
        }

        main { padding-top: 6px !important; padding-bottom: 14px !important; }

        h1 {
          font-size: clamp(21px, 5vw, 28px) !important;
          line-height: 1.2 !important;
          margin: 4px 0 6px !important;
          color: var(--sf-ink) !important;
        }
        h2, h3 {
          font-size: 16.5px !important;
          margin: 0 0 10px !important;
          color: var(--sf-ink) !important;
        }
        label, strong { color: var(--sf-ink) !important; }
        label {
          font-size: 13px !important;
          margin-top: 7px !important;
          margin-bottom: 3px !important;
        }
        p, small, .muted, .subtitle, .hint {
          color: var(--sf-muted) !important;
          font-size: 13px !important;
          line-height: 1.42 !important;
        }
        a { color: var(--sf-violet-deep) !important; }

        .card, .panel, .tool-card, .tool-panel, .viewer-box, .controls-card, .section-card, main > section {
          background: var(--sf-surface) !important;
          border: 1px solid var(--sf-line) !important;
          border-radius: 18px !important;
          padding: 14px 13px !important;
          margin-bottom: 12px !important;
          box-shadow: 0 6px 18px rgba(109, 40, 217, 0.06) !important;
        }

        .sf-tab-hidden { display: none !important; }

        .sf-tool-tabs {
          display: flex;
          gap: 7px;
          overflow-x: auto;
          scrollbar-width: none;
          padding: 4px 2px 10px;
          margin: 6px 0 10px;
          position: sticky;
          top: 0;
          z-index: 30;
          background: var(--sf-bg);
        }
        .sf-tool-tabs::-webkit-scrollbar { display: none; }

        .sf-tab-pill {
          border: 1.5px solid var(--sf-line) !important;
          background: var(--sf-surface) !important;
          color: var(--sf-muted) !important;
          padding: 7px 12px !important;
          border-radius: 999px !important;
          font-size: 12.5px !important;
          font-weight: 700 !important;
          white-space: nowrap !important;
          cursor: pointer !important;
          box-shadow: none !important;
          flex-shrink: 0 !important;
        }
        .sf-tab-pill.is-active {
          background: linear-gradient(90deg, var(--sf-violet), var(--sf-violet-2)) !important;
          border-color: transparent !important;
          color: #ffffff !important;
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25) !important;
        }

        .sf-up-logo {
          position: relative !important;
          background: #ffffff !important;
          color: #4f46e5 !important;
          border: 1.5px solid #c4b5fd !important;
          border-radius: 12px !important;
          font-weight: 900 !important;
          box-shadow: 0 3px 10px rgba(124, 58, 237, 0.16) !important;
        }
        .sf-up-logo::after {
          content: "PDF";
          position: absolute;
          bottom: 2px;
          right: 2px;
          font-size: 6px;
          font-weight: 800;
          line-height: 1;
          padding: 1px 2.5px;
          border-radius: 3px;
          background: #dc2626;
          color: #ffffff;
        }

        input[type="text"],
        input[type="number"],
        input[type="search"],
        input[type="password"],
        input[type="email"],
        input[type="url"],
        select,
        textarea {
          background: var(--sf-soft) !important;
          color: var(--sf-ink) !important;
          border: 1.5px solid var(--sf-line) !important;
          border-radius: 12px !important;
          padding: 8px 11px !important;
          margin-bottom: 7px !important;
          max-width: 100% !important;
          box-sizing: border-box !important;
          font-size: 14px !important;
        }

        input[type="text"]:focus,
        input[type="number"]:focus,
        input[type="search"]:focus,
        input[type="password"]:focus,
        select:focus,
        textarea:focus {
          border-color: #a78bfa !important;
          outline: none !important;
          box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.14) !important;
        }

        input[type="file"] {
          width: 100% !important;
          max-width: 100% !important;
          box-sizing: border-box !important;
          background: var(--sf-soft) !important;
          color: var(--sf-muted) !important;
          border: 1.5px dashed #c4b5fd !important;
          border-radius: 12px !important;
          padding: 6px 8px !important;
          margin-bottom: 7px !important;
          font-size: 13px !important;
        }
        input[type="file"]::file-selector-button {
          background: var(--sf-violet-soft) !important;
          color: var(--sf-violet-deep) !important;
          border: 0 !important;
          border-radius: 9px !important;
          padding: 6px 11px !important;
          margin-right: 8px !important;
          font-weight: 700 !important;
          cursor: pointer !important;
        }

        button.sf-up-primary,
        input[type="submit"].sf-up-primary,
        a.sf-up-primary {
          background: linear-gradient(90deg, var(--sf-violet) 0%, var(--sf-violet-2) 100%) !important;
          color: #ffffff !important;
          border: 0 !important;
          border-radius: 12px !important;
          padding: 10px 16px !important;
          font-weight: 700 !important;
          font-size: 14px !important;
          box-shadow: 0 6px 16px rgba(124, 58, 237, 0.24) !important;
        }
        button.sf-up-primary:disabled {
          background: var(--sf-violet-soft) !important;
          color: var(--sf-violet-deep) !important;
          opacity: 0.78 !important;
          box-shadow: none !important;
        }

        button.sf-up-secondary,
        a.sf-up-secondary {
          background: var(--sf-soft) !important;
          color: var(--sf-violet-deep) !important;
          border: 1px solid var(--sf-line) !important;
          border-radius: 11px !important;
          font-weight: 600 !important;
        }

        .sf-home-fab {
          position: fixed;
          right: 14px;
          bottom: 14px;
          z-index: 50;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 9px 14px;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--sf-violet), var(--sf-violet-2));
          color: #ffffff !important;
          text-decoration: none !important;
          font-size: 12.5px;
          font-weight: 700;
          box-shadow: 0 8px 20px rgba(124, 58, 237, 0.3);
        }
      `;
      document.head.appendChild(style);
    }

    // Multi-tool pages par sticky pill tabs banao (scrolling kam karne ke liye)
    buildCompactTabs();

    // Agar page par index.html ka link na ho to floating Home pill jodo
    const hasHomeLink = Array.from(document.querySelectorAll("a[href]")).some((a) => {
      const href = a.getAttribute("href") || "";
      return href === "./index.html" || href === "index.html" || href === "/" || href === "./";
    });
    if (!hasHomeLink && !document.querySelector(".sf-home-fab")) {
      const fab = document.createElement("a");
      fab.className = "sf-home-fab";
      fab.href = "./index.html";
      fab.textContent = "← Home";
      document.body.appendChild(fab);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhance);
  } else {
    enhance();
  }
})();
