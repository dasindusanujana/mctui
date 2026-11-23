"use strict";

/* MCT Corporation — cinematic logo particle formation (homepage only). */
(() => {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/" && path !== "/index.html") return;
  if (!document.body || document.getElementById("mct-page-preloader")) return;

  const overlay = document.createElement("div");
  overlay.id = "mct-page-preloader";
  overlay.className = "mct-page-preloader";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.setAttribute("aria-label", "MCT Corporation intro");
  overlay.innerHTML = `
    <div class="mct-preloader-stars" aria-hidden="true"></div>
    <div class="mct-preloader-content">
      <div class="mct-particle-stage" aria-hidden="true">
        <canvas class="mct-logo-canvas" width="1200" height="360"></canvas>
        <span class="mct-particle-halo"></span>
        <span class="mct-preloader-ring mct-preloader-ring-one"></span>
        <span class="mct-preloader-ring mct-preloader-ring-two"></span>
      </div>
      <div class="mct-preloader-brand" aria-label="MCT Corporation">
        <span class="mct-preloader-brand-name">MCT CORPORATION</span>
        <span class="mct-preloader-brand-subtitle">MICRO CENTRAL TECHNOLOGY</span>
      </div>

    </div>`;
  document.body.appendChild(overlay);

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/assets/css/preloader.css?v=20261123-brand8";
  document.head.appendChild(css);

  const canvas = overlay.querySelector(".mct-logo-canvas");
  const ctx = canvas && canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = 7800;
  const startedAt = performance.now();
  let animationStartedAt = 0;
  let animationCompletedAt = 0;
  let animationFinished = false;
  let resolveAnimation;
  const animationDone = new Promise(resolve => { resolveAnimation = resolve; });

  const finish = () => {
    if (animationFinished) return;
    animationFinished = true;
    animationCompletedAt = performance.now();
    overlay.classList.add("is-formed");
    resolveAnimation();
  };

  const sampleLogo = (img) => {
    const work = document.createElement("canvas");
    work.width = canvas.width;
    work.height = canvas.height;
    const workCtx = work.getContext("2d", { willReadFrequently: true });
    const scale = Math.min((work.width * 0.86) / img.naturalWidth, (work.height * 0.76) / img.naturalHeight);
    const width = img.naturalWidth * scale;
    const height = img.naturalHeight * scale;
    const left = (work.width - width) / 2;
    const top = (work.height - height) / 2;
    workCtx.clearRect(0, 0, work.width, work.height);
    workCtx.drawImage(img, left, top, width, height);

    const image = workCtx.getImageData(0, 0, work.width, work.height);
    const data = image.data;
    const corners = [
      [0, 0], [work.width - 1, 0],
      [0, work.height - 1], [work.width - 1, work.height - 1]
    ];
    const background = [0, 0, 0];
    for (const [x, y] of corners) {
      const i = (y * work.width + x) * 4;
      background[0] += data[i] / 4;
      background[1] += data[i + 1] / 4;
      background[2] += data[i + 2] / 4;
    }
    const brightness = (r, g, b) => (r * 0.2126) + (g * 0.7152) + (b * 0.0722);
    const bgLight = brightness(...background);
    const points = [];
    const step = 2;

    for (let y = 4; y < work.height - 4; y += step) {
      for (let x = 4; x < work.width - 4; x += step) {
        const i = (y * work.width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 80) continue;
        const luma = brightness(r, g, b);
        const distance = Math.hypot(r - background[0], g - background[1], b - background[2]);
        // Ignore the JPEG paper/background while keeping the actual logo's own colour.
        const isLightBackground = bgLight > 185;
        if (isLightBackground ? (luma > 205 || distance < 34) : (distance < 38 || luma < 24)) continue;
        if (isLightBackground && luma > 185 && distance < 72) continue;

        const alpha = Math.max(0.35, Math.min(1, (distance - 18) / 115));
        const hueColor = `rgba(${r},${g},${b},${alpha})`;
        const angle = Math.random() * Math.PI * 2;
        const radius = 220 + Math.random() * 520;
        points.push({
          x, y, color: hueColor, core: `rgb(${r},${g},${b})`,
          sx: work.width / 2 + Math.cos(angle) * radius,
          sy: work.height / 2 + Math.sin(angle) * radius * 0.62,
          delay: Math.random() * 0.22,
          size: 1.1 + Math.random() * 1.35,
          phase: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.8,
          trail: 0.25 + Math.random() * 0.7
        });
      }
    }
    if (points.length < 100) throw new Error("The logo did not yield enough visible pixels.");
    const maxParticles = window.innerWidth < 600 ? 2200 : 4200;
    const stride = Math.max(1, Math.ceil(points.length / maxParticles));
    return points.filter((_, index) => index % stride === 0);
  };

  const draw = (particles, progress, time) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const gather = Math.min(1, Math.max(0, (progress - 0.08) / 0.78));
    const eased = 1 - Math.pow(1 - gather, 3);
    const reveal = Math.min(1, Math.max(0, (progress - 0.72) / 0.2));
    const pulse = progress > 0.78 ? 1 + Math.sin((progress - 0.78) * 18) * 0.035 : 1;

    // Expanding energy rings mark the moment the logo locks into place.
    const impact = Math.max(0, Math.min(1, (progress - 0.69) / 0.22));
    if (impact > 0 && impact < 1) {
      const wave = impact * impact;
      for (let ring = 0; ring < 3; ring++) {
        const radius = 34 + wave * (250 + ring * 46);
        ctx.globalAlpha = (1 - impact) * (0.3 - ring * 0.065);
        ctx.strokeStyle = ring === 1 ? "#ff956b" : "#78aaff";
        ctx.lineWidth = 1.2 + (1 - impact) * 2;
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height / 2, radius * 1.65, radius * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Orbiting sparks create depth around the forming mark.
    for (let i = 0; i < 30; i++) {
      const angle = time * (0.00035 + (i % 5) * 0.000035) + i * 2.094;
      const orbit = 190 + (i % 6) * 25;
      const ox = canvas.width / 2 + Math.cos(angle) * orbit * 1.8;
      const oy = canvas.height / 2 + Math.sin(angle * 1.12) * orbit * 0.55;
      const sparkAlpha = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(time * 0.004 + i));
      ctx.globalAlpha = sparkAlpha * (1 - gather * 0.42);
      ctx.fillStyle = i % 4 === 0 ? "#ff9b70" : "#9bc4ff";
      ctx.shadowBlur = 12;
      ctx.shadowColor = ctx.fillStyle;
      ctx.beginPath();
      ctx.arc(ox, oy, i % 4 === 0 ? 2.2 : 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    // Fine ambient glints around the forming wordmark.
    for (let i = 0; i < 46; i++) {
      const phase = i * 2.399 + time * 0.00022;
      const radius = 115 + (i % 9) * 24;
      const x = canvas.width / 2 + Math.cos(phase) * radius * 1.9;
      const y = canvas.height / 2 + Math.sin(phase * 1.13) * radius * 0.52;
      const alpha = (1 - gather) * (0.15 + (i % 4) * 0.07);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 3 === 0 ? "#ff956b" : "#83b4ff";
      ctx.beginPath();
      ctx.arc(x, y, 1 + (i % 3) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // A travelling light sweep runs across the logo as its final pixels lock in.
    if (reveal > 0 && reveal < 1) {
      const sweepX = -100 + reveal * (canvas.width + 200);
      const gradient = ctx.createLinearGradient(sweepX - 110, 0, sweepX + 110, 0);
      gradient.addColorStop(0, "rgba(80,150,255,0)");
      gradient.addColorStop(0.5, "rgba(190,220,255,.23)");
      gradient.addColorStop(1, "rgba(255,130,85,0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    for (const p of particles) {
      const local = Math.max(0, Math.min(1, (gather - p.delay) / (1 - p.delay)));
      if (local <= 0) continue;
      const e = 1 - Math.pow(1 - local, 3);
      const swirl = (1 - e) * (38 + p.trail * 50);
      const angle = p.phase + e * p.spin * Math.PI * 2;
      const x = (p.sx + (p.x - p.sx) * e + Math.cos(angle) * swirl) * pulse;
      const y = (p.sy + (p.y - p.sy) * e + Math.sin(angle) * swirl * 0.48) * pulse;
      const alpha = Math.min(1, local * 4.5) * (0.82 + 0.18 * Math.sin(time * 0.003 + p.phase));
      const size = p.size * (0.65 + e * 0.35) * (1 + reveal * 0.1);

      if (local < 0.92) {
        ctx.globalAlpha = alpha * 0.3;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(0.6, size * 0.65);
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(angle) * 7, y - Math.sin(angle) * 4);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();

      if (e > 0.96) {
        ctx.globalAlpha = alpha * 0.16;
        ctx.fillStyle = p.core;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // A final sparkle burst radiates outward as the logo completes.
    if (progress > 0.88 && progress < 1) {
      const burst = (progress - 0.88) / 0.12;
      for (let i = 0; i < 54; i++) {
        const angle = (i / 54) * Math.PI * 2;
        const distance = burst * (105 + (i % 7) * 15);
        const bx = canvas.width / 2 + Math.cos(angle) * distance * 1.6;
        const by = canvas.height / 2 + Math.sin(angle) * distance * 0.52;
        ctx.globalAlpha = (1 - burst) * 0.8;
        ctx.fillStyle = i % 5 === 0 ? "#ff9b70" : "#c5ddff";
        ctx.shadowBlur = 10;
        ctx.shadowColor = ctx.fillStyle;
        ctx.beginPath();
        ctx.arc(bx, by, 1 + (i % 3) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  };

  const run = (particles) => {
    animationStartedAt = performance.now();
    if (reducedMotion) {
      draw(particles, 1, performance.now());
      finish();
      return;
    }
    const frame = (timestamp) => {
      const progress = Math.min(1, (timestamp - animationStartedAt) / duration);
      draw(particles, progress, timestamp);
      if (progress < 1) window.requestAnimationFrame(frame);
      else {
        draw(particles, 1, timestamp);
        finish();
      }
    };
    window.requestAnimationFrame(frame);
  };

  if (!ctx) {
    overlay.classList.add("is-fallback");
    finish();
  } else {
    const logo = new Image();
    logo.decoding = "async";
    logo.onload = () => {
      try { run(sampleLogo(logo)); }
      catch (error) {
        console.error("MCT intro logo formation:", error);
        overlay.classList.add("is-fallback");
        finish();
      }
    };
    logo.onerror = () => {
      console.error("MCT intro could not load /assets/icons/navlog.png");
      overlay.classList.add("is-fallback");
      finish();
    };
    logo.src = "/assets/icons/navlog.png?v=20261123-full6";
  }

  const pageReady = document.readyState === "complete"
    ? Promise.resolve()
    : new Promise(resolve => window.addEventListener("load", resolve, { once: true }));

  Promise.all([pageReady, animationDone]).then(() => {
    const minimumEnd = Math.max(animationCompletedAt + 1900, startedAt + duration + 1900);
    window.setTimeout(() => {
      overlay.classList.add("is-hidden");
      window.setTimeout(() => overlay.remove(), 550);
    }, Math.max(0, minimumEnd - performance.now()));
  });
})();


(async function loadSharedNavbar() {
  const mount = document.querySelector("[data-site-navbar]");
  if (!mount) return;

  // Always load shared components from the domain root, including nested pages.
  const siteRoot = new URL("/", window.location.origin);
  const componentUrl = new URL("components/navbar.html", siteRoot);
  const stylesheetUrl = new URL("assets/css/navbar.css", siteRoot);
  const responsiveStylesheetUrl = new URL("assets/css/responsive.css", siteRoot);
  const scrollComponentUrl = new URL("components/scroll.html", siteRoot);
  const scrollStylesheetUrl = new URL("assets/css/scroll.css", siteRoot);
  const scrollScriptUrl = new URL("assets/js/scroll.js", siteRoot);

  const aetherStylesheetUrl = new URL("assets/css/aether.css", siteRoot);
  const aetherComponentUrl = new URL("aether.html", siteRoot);
  const aetherScriptUrl = new URL("assets/js/aether.js", siteRoot);

  // Load the same MCT Aether assistant on every page using the shared navbar.
  (async () => {
    if (!document.querySelector('link[data-mct-aether-styles]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = aetherStylesheetUrl.href;
      link.dataset.mctAetherStyles = "true";
      document.head.appendChild(link);
    }
    if (document.getElementById("mct-aether")) return;
    try {
      const response = await fetch(aetherComponentUrl.href, { credentials: "same-origin" });
      if (!response.ok) throw new Error("Unable to load MCT Aether.");
      const wrapper = document.createElement("div");
      wrapper.innerHTML = await response.text();
      const component = wrapper.firstElementChild;
      if (!component) return;
      document.body.appendChild(component);
      const script = document.createElement("script");
      script.src = aetherScriptUrl.href;
      script.defer = true;
      document.body.appendChild(script);
    } catch (error) {
      console.error("MCT Aether:", error);
    }
  })();


  if (!document.querySelector('link[data-mct-navbar-styles]')) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = stylesheetUrl.href;
    stylesheet.dataset.mctNavbarStyles = "true";
    document.head.appendChild(stylesheet);
  }

  if (!document.querySelector('link[data-mct-responsive-styles]')) {
    const responsiveStylesheet = document.createElement("link");
    responsiveStylesheet.rel = "stylesheet";
    responsiveStylesheet.href = responsiveStylesheetUrl.href;
    responsiveStylesheet.dataset.mctResponsiveStyles = "true";
    document.head.appendChild(responsiveStylesheet);
  }

  if (!document.querySelector('link[data-mct-scroll-styles]')) {
    const scrollStylesheet = document.createElement("link");
    scrollStylesheet.rel = "stylesheet";
    scrollStylesheet.href = scrollStylesheetUrl.href;
    scrollStylesheet.dataset.mctScrollStyles = "true";
    document.head.appendChild(scrollStylesheet);
  }

  try {
    const [response, scrollResponse] = await Promise.all([
      fetch(componentUrl.href, { credentials: "same-origin" }),
      fetch(scrollComponentUrl.href, { credentials: "same-origin" })
    ]);
    if (!response.ok) throw new Error("Unable to load shared navigation.");
    if (scrollResponse.ok && !document.querySelector(".mct-scroll-progress")) {
      const scrollMarkup = await scrollResponse.text();
      mount.insertAdjacentHTML("beforebegin", scrollMarkup);
      const scrollScript = document.createElement("script");
      scrollScript.src = scrollScriptUrl.href;
      scrollScript.defer = true;
      document.body.appendChild(scrollScript);
    }
    mount.innerHTML = await response.text();

    // Keep the shared account link in sync with the Firebase session.
    const accountLink = mount.querySelector(".nav-signin-link");
    if (accountLink) {
      try {
        const [{ auth }, { onAuthStateChanged }] = await Promise.all([
          import("./firebase.js"),
          import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js")
        ]);
        onAuthStateChanged(auth, (user) => {
          accountLink.textContent = user ? "My Account" : "Sign in";
          accountLink.href = "/auth/signin.html";
          accountLink.setAttribute("aria-label", user ? "Open your MCT account" : "Sign in to your MCT account");
        });
      } catch (authError) {
        console.error("MCT navbar account state:", authError);
      }
    }

    const normalizePath = (pathname) => {
      let path = decodeURI(pathname || "/");
      path = path.replace(/index\.html$/i, "").replace(/\.html$/i, "").replace(/\/$/, "");
      return path || "/";
    };
    const currentPath = normalizePath(window.location.pathname);
    if (currentPath === "/project-unit" || currentPath.startsWith("/project-unit/")) {
      mount.querySelector(".nav-project-cta")?.remove();
    }
    mount.querySelectorAll(".nav-links a[href]").forEach((link) => {
      link.removeAttribute("aria-current");
      link.classList.remove("is-active");
      const linkUrl = new URL(link.href, window.location.href);
      if (linkUrl.origin !== window.location.origin) return;
      const linkPath = normalizePath(linkUrl.pathname);
      const isCurrentPage = linkPath === currentPath ||
        (linkPath !== "/" && currentPath.startsWith(linkPath + "/"));
      if (isCurrentPage) {
        link.setAttribute("aria-current", "page");
        link.classList.add("is-active");
      }
    });

    document.documentElement.classList.add("mct-navigation-ready");

    const button = mount.querySelector(".nav-menu-toggle");
    const navigation = mount.querySelector(".nav-links");
    if (button && navigation) {
      button.addEventListener("click", () => {
        const expanded = button.getAttribute("aria-expanded") === "true";
        button.setAttribute("aria-expanded", String(!expanded));
        button.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
        navigation.classList.toggle("is-open", !expanded);
      });
      const closeNavigation = () => {
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Open navigation");
        navigation.classList.remove("is-open");
      };
      navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNavigation));
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
          closeNavigation();
          button.focus();
        }
      });
      document.addEventListener("click", (event) => {
        if (!mount.contains(event.target) && button.getAttribute("aria-expanded") === "true") closeNavigation();
      });
    }
  } catch (error) {
    console.error("MCT navigation:", error);
  }
})();

/* MCT shared Lucide icon system — supports static and dynamically-rendered cards. */
(() => {
  const source = "https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js";
  const render = () => {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ attrs: { "stroke-width": 1.8 } });
    }
  };
  const existing = document.querySelector('script[data-mct-lucide]');
  if (existing) {
    if (window.lucide) render();
    else existing.addEventListener("load", render, { once: true });
    return;
  }
  const script = document.createElement("script");
  script.src = source;
  script.async = true;
  script.dataset.mctLucide = "true";
  script.onload = render;
  script.onerror = () => console.warn("MCT icons could not be loaded.");
  document.head.appendChild(script);
  if ("MutationObserver" in window) {
    let renderScheduled = false;
    const hasLucideIcon = (node) => {
      if (!node || node.nodeType !== 1) return false;
      return node.matches("[data-lucide]") || Boolean(node.querySelector("[data-lucide]"));
    };
    const observer = new MutationObserver((mutations) => {
      const addedIcons = mutations.some((mutation) =>
        Array.from(mutation.addedNodes).some(hasLucideIcon)
      );
      if (!addedIcons || renderScheduled) return;
      renderScheduled = true;
      window.requestAnimationFrame(() => {
        renderScheduled = false;
        render();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
