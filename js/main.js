/* sciencecommitter.info — gallery rendering, lightbox, scrollspy, theme & ambient field */

(function () {
  "use strict";

  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = themeBtn ? themeBtn.querySelector(".theme-label") : null;

  // 1. Theme toggle (dark-first default)
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeLabel) {
      themeLabel.textContent = theme === "dark" ? "Dark" : "Light";
    }
    try {
      localStorage.setItem("sc-theme", theme);
    } catch (_) {
      /* ignore storage restrictions */
    }
  }

  let initialTheme = "dark";
  try {
    const saved = localStorage.getItem("sc-theme");
    if (saved === "light" || saved === "dark") initialTheme = saved;
  } catch (_) {}
  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  // 1b. Brand click reliably scrolls back to top (sticky header doesn't move)
  const brandLink = document.querySelector(".brand");
  if (brandLink) {
    brandLink.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      document.querySelectorAll(".nav-link.is-active").forEach((l) => l.classList.remove("is-active"));
    });
  }

  // 2. Active nav scrollspy
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  const sections = navLinks
    .map((l) => document.getElementById(l.dataset.section))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 3. Bespoke SVG fallbacks for interactive web art items without static photos
  function renderGenerativeVisual(type) {
    if (type === "living-planets") {
      return `
        <svg viewBox="0 0 420 260" width="100%" height="100%" aria-hidden="true">
          <circle cx="210" cy="130" r="78" fill="none" stroke="#dfa15c" stroke-opacity="0.38" stroke-width="1.2" />
          <circle cx="210" cy="130" r="50" fill="none" stroke="#a78bfa" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="4 4" />
          <ellipse cx="210" cy="130" rx="126" ry="38" transform="rotate(-18 210 130)" fill="none" stroke="#efede7" stroke-opacity="0.22" stroke-width="1" />
          <circle cx="210" cy="130" r="18" fill="#dfa15c" fill-opacity="0.22" stroke="#dfa15c" stroke-width="1.4" />
          <circle cx="288" cy="108" r="5" fill="#a78bfa" />
          <circle cx="144" cy="160" r="4" fill="#dfa15c" />
          <text x="210" y="232" text-anchor="middle" fill="#9da4b4" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1.2">
            12-PROMPT INTERACTIVE DIALOGUE · FEB 2025
          </text>
        </svg>`;
    }
    if (type === "skate") {
      return `
        <svg viewBox="0 0 420 260" width="100%" height="100%" aria-hidden="true">
          <path d="M 42 188 Q 145 188 210 132 T 378 148" fill="none" stroke="#dfa15c" stroke-width="2" stroke-opacity="0.75" />
          <path d="M 76 174 Q 158 124 238 96" fill="none" stroke="#a78bfa" stroke-width="1.3" stroke-dasharray="5 4" stroke-opacity="0.7" />
          <g transform="translate(238, 96) rotate(-18)">
            <rect x="-24" y="-4" width="48" height="7" rx="3.5" fill="#efede7" fill-opacity="0.9" />
            <circle cx="-13" cy="6" r="3.5" fill="#dfa15c" />
            <circle cx="13" cy="6" r="3.5" fill="#dfa15c" />
          </g>
          <text x="210" y="232" text-anchor="middle" fill="#9da4b4" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1.2">
            BROWSER SKATEBOARDING GAME · NOV 2026
          </text>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 420 260" width="100%" height="100%" aria-hidden="true">
        <polyline
          fill="none"
          stroke="#dfa15c"
          stroke-width="1.7"
          stroke-opacity="0.82"
          points="70,152 94,136 112,164 138,142 154,108 184,126 202,94 234,116 250,82 282,118 308,104 334,140 356,122"
        />
        <polyline
          fill="none"
          stroke="#a78bfa"
          stroke-width="1.3"
          stroke-opacity="0.65"
          points="84,180 116,158 142,174 176,144 210,162 246,134 278,158 318,124 344,152"
        />
        <circle cx="250" cy="82" r="4.5" fill="#dfa15c" />
        <circle cx="344" cy="152" r="4" fill="#a78bfa" />
        <text x="210" y="232" text-anchor="middle" fill="#9da4b4" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1.2">
          STOCHASTIC TRAJECTORY · INTERACTIVE SKETCH
        </text>
      </svg>`;
  }

  // 4. Render Art Projects Gallery + Filtering
  const artGrid = document.getElementById("art-grid");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
  const works = Array.isArray(window.SC_ART_GALLERY) ? window.SC_ART_GALLERY : [];

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderGallery(filter) {
    if (!artGrid) return;
    const filtered =
      filter === "all" ? works : works.filter((item) => item.category === filter);

    if (!filtered.length) {
      artGrid.innerHTML =
        '<div class="card" style="padding:1.5rem;grid-column:1/-1;color:var(--ink-muted)">No published pieces in this category yet — new sculptures and sketches are being added to the studio archive.</div>';
      return;
    }

    artGrid.innerHTML = filtered
      .map((item) => {
        let mediaHtml = "";
        const matClass = item.paperMat ? " is-paper" : "";
        if (item.video && item.image) {
          mediaHtml = `
            <button type="button" class="art-media${matClass}" data-art-id="${escapeHtml(item.id)}" aria-label="Watch video: ${escapeHtml(item.title)}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageAlt || item.title)}" loading="lazy" />
              <span class="media-badge is-video">&#9654; Play video</span>
            </button>`;
        } else if (item.video) {
          const startFrag = item.videoStart ? `#t=${item.videoStart}` : "#t=0.5";
          mediaHtml = `
            <button type="button" class="art-media${matClass}" data-art-id="${escapeHtml(item.id)}" aria-label="Watch video: ${escapeHtml(item.title)}">
              <video src="${escapeHtml(item.video)}${startFrag}" muted playsinline preload="metadata" aria-hidden="true"></video>
              <span class="media-badge is-video">&#9654; Play video</span>
            </button>`;
        } else if (item.image) {
          mediaHtml = `
            <button type="button" class="art-media${matClass}" data-art-id="${escapeHtml(item.id)}" aria-label="Inspect ${escapeHtml(item.title)}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageAlt || item.title)}" loading="lazy" />
              <span class="media-badge">Inspect ↗</span>
            </button>`;
        } else {
          mediaHtml = `
            <div class="art-media" style="cursor:default">
              <div class="art-generative">${renderGenerativeVisual(item.visualType)}</div>
            </div>`;
        }

        const linksHtml = (item.links || [])
          .map(
            (l) =>
              `<a class="link-pill ${l.primary ? "primary" : ""}" href="${escapeHtml(l.href)}" target="_blank" rel="noopener">${escapeHtml(l.label)}</a>`
          )
          .join("");

        const featuredClass = filter === "all" && item.featured ? " is-featured" : "";

        return `
          <article class="card art-card${featuredClass}" data-category="${escapeHtml(item.category)}">
            ${mediaHtml}
            <div class="art-body">
              <div class="meta-row">
                <span class="mono-tag">${escapeHtml(item.year)}</span>
                <span class="mono-tag accent-amber">${escapeHtml(item.categoryLabel)}</span>
              </div>
              <h3>${escapeHtml(item.title)}</h3>
              <p class="art-medium">${escapeHtml(item.medium)}</p>
              <p class="art-summary">${escapeHtml(item.summary)}</p>
              ${linksHtml ? `<div class="link-row">${linksHtml}</div>` : ""}
            </div>
          </article>`;
      })
      .join("");
  }

  renderGallery("all");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderGallery(filter);
    });
  });

  // 5. Lightbox modal (works for both Research figures and Art plates)
  const lightbox = document.getElementById("lightbox");
  const lbMedia = document.getElementById("lightbox-media");
  const lbTag = document.getElementById("lightbox-tag");
  const lbTitle = document.getElementById("lightbox-title");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbLinks = document.getElementById("lightbox-links");

  function openLightbox({ src, video, poster, alt, tag, title, caption, links, paperMat }) {
    if (!lightbox || !lbMedia) return;
    lbMedia.classList.toggle("is-paper", Boolean(paperMat && !video));
    if (video) {
      const posterAttr = poster ? ` poster="${escapeHtml(poster)}"` : "";
      lbMedia.innerHTML = `<video src="${escapeHtml(video)}"${posterAttr} controls autoplay playsinline loop></video>`;
    } else {
      lbMedia.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt || title)}" />`;
    }
    if (lbTag) {
      lbTag.textContent = tag || "";
      lbTag.style.display = tag ? "inline-flex" : "none";
    }
    if (lbTitle) lbTitle.textContent = title || "";
    if (lbCaption) lbCaption.textContent = caption || "";
    if (lbLinks) {
      lbLinks.innerHTML = (links || [])
        .map(
          (l) =>
            `<a class="link-pill ${l.primary ? "primary" : ""}" href="${escapeHtml(l.href)}" target="_blank" rel="noopener">${escapeHtml(l.label)}</a>`
        )
        .join("");
    }
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    const vid = lbMedia ? lbMedia.querySelector("video") : null;
    if (vid) vid.pause();
    if (lbMedia) lbMedia.innerHTML = "";
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (ev) => {
    const closeEl = ev.target.closest("[data-close-lightbox]");
    if (closeEl) {
      closeLightbox();
      return;
    }

    const artTrigger = ev.target.closest("[data-art-id]");
    if (artTrigger) {
      const item = works.find((w) => w.id === artTrigger.dataset.artId);
      if (item && (item.video || item.image)) {
        openLightbox({
          src: item.image,
          video: item.video,
          poster: item.image,
          alt: item.imageAlt || item.title,
          tag: `${item.categoryLabel} · ${item.year}`,
          title: item.title,
          caption: `${item.medium}. ${item.summary}`,
          links: item.links,
          paperMat: item.paperMat,
        });
      }
      return;
    }

    const figTrigger = ev.target.closest("[data-lightbox-src]");
    if (figTrigger) {
      openLightbox({
        src: figTrigger.dataset.lightboxSrc,
        alt: figTrigger.dataset.lightboxTitle,
        tag: "Research Figure",
        title: figTrigger.dataset.lightboxTitle,
        caption: figTrigger.dataset.lightboxCaption,
        links: [],
      });
    }
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // 6. Quiet ambient hero particle/orbit canvas (respects prefers-reduced-motion)
  const canvas = document.getElementById("ambient-canvas");
  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    const pointer = { x: -999, y: -999 };
    let width = 0;
    let height = 0;
    const nodes = [];
    const COUNT = 44;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initNodes() {
      nodes.length = 0;
      for (let i = 0; i < COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
          r: 1.2 + Math.random() * 1.8,
          warm: i % 3 !== 0,
        });
      }
    }

    resize();
    initNodes();
    window.addEventListener("resize", () => {
      resize();
      initNodes();
    });

    window.addEventListener(
      "pointermove",
      (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
      },
      { passive: true }
    );

    function frame() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute("data-theme") === "light";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        const dxp = pointer.x - n.x;
        const dyp = pointer.y - n.y;
        const dp = Math.hypot(dxp, dyp);
        if (dp < 150 && dp > 1) {
          n.x -= (dxp / dp) * 0.16;
          n.y -= (dyp / dp) * 0.16;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 135) {
            const alpha = (1 - d / 135) * (isLight ? 0.18 : 0.14);
            ctx.strokeStyle = n.warm
              ? `rgba(223, 161, 92, ${alpha.toFixed(3)})`
              : `rgba(167, 139, 250, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = n.warm
          ? isLight
            ? "rgba(179, 107, 30, 0.55)"
            : "rgba(223, 161, 92, 0.65)"
          : isLight
            ? "rgba(109, 76, 217, 0.45)"
            : "rgba(167, 139, 250, 0.6)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }
})();
