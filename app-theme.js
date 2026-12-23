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

  const enhance = () => {
    applySavedTheme();

    // Upgrade dark-blue "SF" badge to app-matched SF PDF badge
    document.querySelectorAll("div, span, a").forEach((el) => {
      if (el.children.length === 0 && (el.textContent || "").trim() === "SF") {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 24 && rect.width <= 68 && rect.height >= 24 && rect.height <= 68) {
          el.classList.add("sf-up-logo");
        }
      }
    });

    // Tag original primary blue buttons vs pale secondary buttons before overriding CSS
    document.querySelectorAll('button, input[type="submit"], a.btn, a[class*="button"]').forEach((el) => {
      const cs = window.getComputedStyle(el);
      const cls = (el.className || "").toString().toLowerCase();
      if (el.matches('input[type="submit"]') || cls.includes("primary") || isBluePrimary(cs.backgroundColor)) {
        el.classList.add("sf-up-primary");
      } else if (cs.borderStyle !== "none" || cs.backgroundColor !== "rgba(0, 0, 0, 0)") {
        el.classList.add("sf-up-secondary");
      }
    });

    // Tidy cramped label + file-input rows
    document.querySelectorAll('input[type="file"]').forEach((fileInput) => {
      const parent = fileInput.parentElement;
      if (parent && window.getComputedStyle(parent).display === "flex") {
        parent.style.flexWrap = "wrap";
        parent.style.gap = "8px";
      }
    });

    // Inject lavender/violet theme CSS at the end of <head> so cascade wins cleanly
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

        [data-theme="dark"] header {
          background: rgba(20, 16, 36, 0.96) !important;
          border-bottom-color: var(--sf-line) !important;
        }

        .card, .panel, .tool-card, .tool-panel, .viewer-box, .controls-card, .section-card {
          background: var(--sf-surface) !important;
          border: 1px solid var(--sf-line) !important;
          border-radius: 20px !important;
          box-shadow: 0 6px 20px rgba(109, 40, 217, 0.06) !important;
        }

        h1, h2, h3, label, strong {
          color: var(--sf-ink) !important;
        }

        p, small, .muted, .subtitle, .hint {
          color: var(--sf-muted) !important;
        }

        a { color: var(--sf-violet-deep) !important; }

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
          border-radius: 14px !important;
          max-width: 100% !important;
          box-sizing: border-box !important;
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
          border-radius: 14px !important;
          padding: 8px 10px !important;
        }
        input[type="file"]::file-selector-button {
          background: var(--sf-violet-soft) !important;
          color: var(--sf-violet-deep) !important;
          border: 0 !important;
          border-radius: 10px !important;
          padding: 7px 12px !important;
          margin-right: 10px !important;
          font-weight: 700 !important;
          cursor: pointer !important;
        }

        button.sf-up-primary,
        input[type="submit"].sf-up-primary,
        a.sf-up-primary {
          background: linear-gradient(90deg, var(--sf-violet) 0%, var(--sf-violet-2) 100%) !important;
          color: #ffffff !important;
          border: 0 !important;
          border-radius: 14px !important;
          font-weight: 700 !important;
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
          border-radius: 12px !important;
          font-weight: 600 !important;
        }

        .sf-home-fab {
          position: fixed;
          right: 14px;
          bottom: 16px;
          z-index: 50;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--sf-violet), var(--sf-violet-2));
          color: #ffffff !important;
          text-decoration: none !important;
          font-size: 13px;
          font-weight: 700;
          box-shadow: 0 8px 20px rgba(124, 58, 237, 0.3);
        }
      `;
      document.head.appendChild(style);
    }

    // Add a Home pill only when the page has no link back to index.html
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
