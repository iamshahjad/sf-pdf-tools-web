(() => {
  const LOGO_URL = "./ExamPhoto_512x512.png?v=3";

  const swapLogos = () => {
    document.querySelectorAll('link[rel*="icon" i], link[rel="apple-touch-icon" i]').forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (/favicon\.svg/i.test(href)) {
        link.setAttribute("href", LOGO_URL);
        const rel = link.getAttribute("rel") || "";
        if (!/apple-touch-icon/i.test(rel)) {
          link.setAttribute("type", "image/png");
        }
      }
    });

    document.querySelectorAll("img[src]").forEach((img) => {
      const src = img.getAttribute("src") || "";
      if (/favicon\.svg/i.test(src)) {
        img.setAttribute("src", LOGO_URL);
        img.style.objectFit = "contain";
        img.style.background = "#ffffff";
      }
    });
  };

  swapLogos();

  if (document.body && document.body.dataset.sfNative === "true") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", swapLogos);
    }
    return;
  }

  const pageName = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  const HUB_PAGES = new Set([
    "image-tools.html",
    "pdf-pro-tools.html",
    "advanced-pdf-tools.html",
    "scanner-ocr-qr.html",
    "conversion-tools.html",
    "pdf-security-management.html",
    "security-repair.html"
  ]);

  const applySavedTheme = () => {
    let mode = "light";
    try { mode = localStorage.getItem("sf-theme") || "light"; } catch (_) {}
    const resolved = mode === "system"
      ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : mode;
    document.documentElement.setAttribute("data-theme", resolved);
  };

  const isBluePrimary = (bg) => {
    const m = (bg || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return false;
    const r = Number(m[1]), b = Number(m[3]);
    const a = m[4] === undefined ? 1 : Number(m[4]);
    return a >= 0.25 && b - r >= 22 && r < 185;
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
    if (!HUB_PAGES.has(pageName)) return;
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

    const activate = (idx, shouldScroll = false) => {
      bestGroup.forEach((card, i) => {
        card.classList.toggle("sf-tab-hidden", idx !== "all" && i !== idx);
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
    swapLogos();
    if (document.body && document.body.dataset.sfNative === "true") return;

    // Keep the homepage untouched; unify only inner tool and category pages.
    if (pageName !== "index.html") document.body.classList.add("sf-inner-ui");

    applySavedTheme();

    // Old blue "SF" badge ko official PNG logo se replace karein aur brand title bada/bold karein
    document.querySelectorAll("div, span, a").forEach((el) => {
      if (el.children.length === 0 && (el.textContent || "").trim() === "SF") {
        const r = el.getBoundingClientRect();
        if (r.width >= 24 && r.width <= 68 && r.height >= 24 && r.height <= 68) {
          el.classList.add("sf-up-logo");
          el.setAttribute("aria-label", "SF PDF Tools");
          const p = el.parentElement;
          if (p && p.tagName !== "HEADER" && p.tagName !== "BODY" && p.tagName !== "MAIN") {
            const txt = (p.textContent || "").replace(/\s+/g, " ").trim();
            if (/pdf\s*tools/i.test(txt) && txt.length <= 24) {
              p.classList.add("sf-up-brand");
            }
          }
        }
      }
    });

    // Fallback: agar kisi page ke header mein pehle se <img> logo laga ho
    document.querySelectorAll("header a, header span, header div, header strong, header h1").forEach((node) => {
      if (node.closest(".sf-up-brand")) return;
      const ownText = Array.from(node.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent || "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      const fullText = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (fullText === "SF PDF Tools" && (ownText.includes("SF") || ownText.includes("PDF Tools"))) {
        node.classList.add("sf-up-brand");
      }
    });

    document.querySelectorAll('button, input[type="submit"], a.btn, a[class*="button"]').forEach((el) => {
      if (el.classList.contains("sf-tab-pill")) return;
      const cs = window.getComputedStyle(el);
      const cls = String(el.className || "").toLowerCase();
      if (el.matches('input[type="submit"]') || cls.includes("primary") || isBluePrimary(cs.backgroundColor)) {
        el.classList.add("sf-up-primary");
      } else if (cs.borderStyle !== "none" || cs.backgroundColor !== "rgba(0, 0, 0, 0)") {
        el.classList.add("sf-up-secondary");
      }
    });

    document.querySelectorAll('input[type="file"]').forEach((fileInput) => {
      const parent = fileInput.parentElement;
      if (parent && window.getComputedStyle(parent).display === "flex") {
        parent.style.flexWrap = "wrap";
        parent.style.gap = "8px";
      }
    });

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
        }
        body.sf-has-fab {
          padding-bottom: 72px !important;
        }
        [data-theme="dark"] header {
          background: rgba(20, 16, 36, 0.96) !important;
          border-bottom-color: var(--sf-line) !important;
        }
        h1, h2, h3, label, strong { color: var(--sf-ink) !important; }
        p, small, .muted, .subtitle, .hint { color: var(--sf-muted) !important; }
        a { color: var(--sf-violet-deep) !important; text-decoration: none; }
        a:hover { color: #5b21b6 !important; }
        .card, .panel, .tool-card, .tool-panel, .viewer-box, .controls-card, .section-card {
          background: var(--sf-surface) !important;
          border-color: var(--sf-line) !important;
          border-radius: 18px !important;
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
          flex-shrink: 0 !important;
        }
        .sf-tab-pill.is-active {
          background: linear-gradient(90deg, var(--sf-violet), var(--sf-violet-2)) !important;
          border-color: transparent !important;
          color: #fff !important;
        }
        .sf-up-logo {
          background: #ffffff url("${LOGO_URL}") center/contain no-repeat !important;
          color: transparent !important;
          font-size: 0 !important;
          text-indent: -9999px !important;
          border: 0 !important;
          box-shadow: none !important;
          border-radius: 10px !important;
          width: 40px !important;
          height: 40px !important;
          min-width: 40px !important;
          display: inline-block !important;
          overflow: hidden !important;
          flex-shrink: 0 !important;
        }
        .sf-up-brand,
        .sf-up-brand span:not(.sf-up-logo),
        .sf-up-brand strong,
        .sf-up-brand a {
          font-size: clamp(19px, 5vw, 22px) !important;
          font-weight: 900 !important;
          letter-spacing: -0.025em !important;
          line-height: 1.15 !important;
        }
        .sf-up-brand .sf-up-logo {
          font-size: 0 !important;
        }
        input[type="text"], input[type="number"], input[type="search"],
        input[type="password"], input[type="email"], input[type="url"],
        select, textarea {
          background: var(--sf-soft) !important;
          color: var(--sf-ink) !important;
          border: 1.5px solid var(--sf-line) !important;
          border-radius: 12px !important;
          max-width: 100% !important;
          box-sizing: border-box !important;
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
        button.sf-up-primary, input[type="submit"].sf-up-primary, a.sf-up-primary {
          background: linear-gradient(90deg, var(--sf-violet) 0%, var(--sf-violet-2) 100%) !important;
          color: #fff !important;
          border: 0 !important;
          border-radius: 12px !important;
          font-weight: 700 !important;
        }
        button.sf-up-primary:disabled {
          background: var(--sf-violet-soft) !important;
          color: var(--sf-violet-deep) !important;
          opacity: 0.78 !important;
        }
        button.sf-up-secondary, a.sf-up-secondary {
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
          padding: 9px 14px;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--sf-violet), var(--sf-violet-2));
          color: #fff !important;
          text-decoration: none !important;
          font-size: 12.5px;
          font-weight: 700;
          box-shadow: 0 8px 20px rgba(124, 58, 237, 0.3);
        }

        /* Shared inner-page design system: visual-only, scoped away from homepage. */
        body.sf-inner-ui {
          min-height: 100vh !important;
          background: var(--sf-bg) !important;
          color: var(--sf-ink) !important;
          line-height: 1.55 !important;
          padding: 0 0 82px !important;
        }
        body.sf-inner-ui > main,
        body.sf-inner-ui main.wrap,
        body.sf-inner-ui .wrap,
        body.sf-inner-ui .sf-tool-shell {
          width: min(100% - 28px, 900px) !important;
          max-width: 900px !important;
          margin: 0 auto !important;
          padding: 18px 0 24px !important;
        }
        body.sf-inner-ui h1 {
          margin: 12px 0 8px !important;
          font-size: clamp(25px, 5vw, 32px) !important;
          line-height: 1.18 !important;
          letter-spacing: -0.035em !important;
          font-weight: 850 !important;
        }
        body.sf-inner-ui h2 {
          margin: 0 0 10px !important;
          font-size: clamp(17px, 3.5vw, 20px) !important;
          line-height: 1.3 !important;
          font-weight: 780 !important;
        }
        body.sf-inner-ui h3 { font-size: 16px !important; line-height: 1.35 !important; }
        body.sf-inner-ui p {
          line-height: 1.65 !important;
          font-size: 14px !important;
        }
        body.sf-inner-ui .box,
        body.sf-inner-ui .card,
        body.sf-inner-ui section.box,
        body.sf-inner-ui .tool-card,
        body.sf-inner-ui .tool-panel,
        body.sf-inner-ui .panel,
        body.sf-inner-ui .field,
        body.sf-inner-ui .sf-tool-shell {
          background: var(--sf-surface) !important;
          color: var(--sf-ink) !important;
          border: 1px solid var(--sf-line) !important;
          border-radius: 18px !important;
          box-shadow: 0 7px 22px rgba(109, 40, 217, 0.055) !important;
        }
        body.sf-inner-ui .box,
        body.sf-inner-ui section.box,
        body.sf-inner-ui .card,
        body.sf-inner-ui .panel,
        body.sf-inner-ui .tool-panel {
          padding: clamp(14px, 3vw, 22px) !important;
          margin: 12px 0 !important;
        }
        body.sf-inner-ui input:not([type="checkbox"]):not([type="radio"]),
        body.sf-inner-ui select,
        body.sf-inner-ui textarea {
          min-height: 44px !important;
          padding: 10px 12px !important;
          font: inherit !important;
          font-size: 14px !important;
          border-radius: 11px !important;
        }
        body.sf-inner-ui input[type="file"] {
          min-height: 48px !important;
          padding: 7px !important;
          border-style: dashed !important;
        }
        body.sf-inner-ui button,
        body.sf-inner-ui input[type="submit"],
        body.sf-inner-ui .btn {
          min-height: 42px !important;
          padding: 10px 15px !important;
          border-radius: 11px !important;
          font: inherit !important;
          font-size: 13px !important;
          font-weight: 750 !important;
          line-height: 1.25 !important;
          transition: filter .15s ease, transform .15s ease !important;
        }
        body.sf-inner-ui button:active,
        body.sf-inner-ui .btn:active { transform: translateY(1px) !important; }
        body.sf-inner-ui button:focus-visible,
        body.sf-inner-ui a:focus-visible,
        body.sf-inner-ui input:focus-visible,
        body.sf-inner-ui select:focus-visible,
        body.sf-inner-ui textarea:focus-visible {
          outline: 3px solid rgba(124, 58, 237, .35) !important;
          outline-offset: 2px !important;
        }
        body.sf-inner-ui .row,
        body.sf-inner-ui .actions {
          row-gap: 9px !important;
        }
        body.sf-inner-ui .stage,
        body.sf-inner-ui .preview,
        body.sf-inner-ui canvas {
          max-width: 100% !important;
        }
        body.sf-inner-ui .status,
        body.sf-inner-ui [role="status"],
        body.sf-inner-ui .hint,
        body.sf-inner-ui .warn {
          overflow-wrap: anywhere !important;
        }
        /* Make category-card actions look and behave like consistent app buttons. */
        body.sf-inner-ui .card > a[href],
        body.sf-inner-ui article.card > a[href],
        body.sf-inner-ui .tool-card > a[href] {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 7px !important;
          width: 100% !important;
          min-height: 44px !important;
          margin-top: 12px !important;
          padding: 11px 14px !important;
          border: 1px solid transparent !important;
          border-radius: 12px !important;
          background: linear-gradient(100deg, var(--sf-violet), var(--sf-violet-2)) !important;
          color: #fff !important;
          font-size: 13px !important;
          font-weight: 750 !important;
          line-height: 1.25 !important;
          text-align: center !important;
          text-decoration: none !important;
          box-shadow: 0 5px 13px rgba(124, 58, 237, .16) !important;
          transition: transform .15s ease, box-shadow .15s ease, filter .15s ease !important;
        }
        body.sf-inner-ui .card > a[href]:hover,
        body.sf-inner-ui article.card > a[href]:hover,
        body.sf-inner-ui .tool-card > a[href]:hover {
          color: #fff !important;
          filter: brightness(1.05) !important;
          transform: translateY(-1px) !important;
          box-shadow: 0 8px 17px rgba(124, 58, 237, .22) !important;
        }
        body.sf-inner-ui .card > a[href]:focus-visible,
        body.sf-inner-ui article.card > a[href]:focus-visible,
        body.sf-inner-ui .tool-card > a[href]:focus-visible {
          outline: 3px solid rgba(124, 58, 237, .35) !important;
          outline-offset: 3px !important;
        }
        [data-theme="dark"] body.sf-inner-ui .card > a[href],
        [data-theme="dark"] body.sf-inner-ui article.card > a[href] {
          color: #fff !important;
        }
        body.sf-inner-ui .sf-shared-footer {
          width: min(100% - 28px, 900px) !important;
          margin: 28px auto 24px !important;
          padding: 20px 0 14px !important;
          border-top: 1px solid var(--sf-line) !important;
          color: var(--sf-muted) !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 12px !important;
          font-size: 13px !important;
        }
        body.sf-inner-ui .sf-shared-footer-brand { display:flex; align-items:center; gap:10px; color:var(--sf-ink); }
        body.sf-inner-ui .sf-shared-footer-brand img { width:30px; height:30px; object-fit:contain; border-radius:7px; }
        body.sf-inner-ui .sf-shared-footer-brand strong { font-size:15px; font-weight:800; }
        body.sf-inner-ui .sf-shared-footer-note,
        body.sf-inner-ui .sf-shared-footer-copy { margin:0 !important; color:var(--sf-muted) !important; font-size:12px !important; }
        body.sf-inner-ui .sf-shared-footer nav { display:flex; flex-wrap:wrap; gap:4px 16px; }
        body.sf-inner-ui .sf-shared-footer a { color:var(--sf-violet-deep) !important; text-decoration:none !important; font-weight:650; }
        body.sf-inner-ui .sf-shared-footer a:hover { text-decoration:underline !important; }
        body.sf-inner-ui .site-footer {
          width: min(100% - 28px, 900px) !important;
          margin: 20px auto 28px !important;
          padding: 16px 0 !important;
          border-top: 1px solid var(--sf-line) !important;
          color: var(--sf-muted) !important;
        }
        body.sf-inner-ui .site-footer a {
          min-height: 42px !important;
          color: var(--sf-violet-deep) !important;
        }
        @media (max-width: 560px) {
          body.sf-inner-ui > main,
          body.sf-inner-ui main.wrap,
          body.sf-inner-ui .wrap,
          body.sf-inner-ui .sf-tool-shell {
            width: min(100% - 24px, 900px) !important;
            padding-top: 14px !important;
          }
          body.sf-inner-ui .box,
          body.sf-inner-ui section.box,
          body.sf-inner-ui .card,
          body.sf-inner-ui .panel {
            border-radius: 15px !important;
          }
          body.sf-inner-ui button,
          body.sf-inner-ui input[type="submit"] { max-width: 100% !important; }
        }
      `;
      document.head.appendChild(style);
    }

    buildCompactTabs();

    // Restore a consistent footer on inner pages where page-specific markup is missing.
    if (pageName !== "index.html" && !document.querySelector("body > footer, main + footer, .site-footer, .sf-footer, .footer")) {
      const footer = document.createElement("footer");
      footer.className = "site-footer sf-shared-footer";
      footer.setAttribute("aria-label", "SF PDF Tools footer");
      footer.innerHTML = `
        <div class="sf-shared-footer-brand">
          <img src="${LOGO_URL}" alt="" width="30" height="30" loading="lazy">
          <strong>SF PDF Tools</strong>
        </div>
        <p class="sf-shared-footer-note">Privacy-focused PDF and image tools. Files are processed in your browser wherever supported; review each tool's privacy note before use.</p>
        <nav aria-label="Footer links">
          <a href="./index.html">Home</a>
          <a href="./about.html">About Us</a>
          <a href="./contact.html">Contact</a>
          <a href="./privacy-policy.html">Privacy Policy</a>
          <a href="./terms.html">Terms &amp; Conditions</a>
        </nav>
        <p class="sf-shared-footer-copy">© <span data-sf-footer-year></span> SF PDF Tools. All rights reserved.</p>
      `;
      const year = footer.querySelector("[data-sf-footer-year]");
      if (year) year.textContent = String(new Date().getFullYear());
      document.body.appendChild(footer);
    }

    const hasHomeLink = Array.from(document.querySelectorAll("a[href]")).some((a) => {
      const h = a.getAttribute("href") || "";
      return h === "./index.html" || h === "index.html" || h === "/" || h === "./";
    });
    if (!hasHomeLink && !document.querySelector(".sf-home-fab")) {
      const fab = document.createElement("a");
      fab.className = "sf-home-fab";
      fab.href = "./index.html";
      fab.textContent = "← Home";
      document.body.appendChild(fab);
      document.body.classList.add("sf-has-fab");
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhance);
  } else {
    enhance();
  }
})();
