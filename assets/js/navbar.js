"use strict";

/* MCT Corporation — 5-second live logo formation (homepage only). */
(() => {
  const path = window.location.pathname.replace(/\\/+$/, "") || "/";
  if (path !== "/" && path !== "/index.html") return;
  if (!document.body || document.getElementById("mct-page-preloader")) return;

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/assets/css/preloader.css?v=20261123-logo5";
  document.head.appendChild(css);

  const overlay = document.createElement("div");
  overlay.id = "mct-page-preloader";
  overlay.className = "mct-page-preloader";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.setAttribute("aria-label", "MCT Corporation logo animation");
  overlay.innerHTML = `
    <div class="mct-preloader-content">
      <div class="mct-particle-stage" aria-hidden="true">
        <canvas class="mct-logo-canvas" width="900" height="270"></canvas>
        <span class="mct-particle-halo"></span>
      </div>
      <p class="mct-preloader-message">MCT CORPORATION</p>
      <span class="mct-preloader-track" aria-hidden="true"><span></span></span>
    </div>`;
  document.body.appendChild(overlay);

  const canvas = overlay.querySelector(".mct-logo-canvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = 5000;
  const startedAt = performance.now();
  let animationStartedAt = 0;
  let animationCompletedAt = 0;
  let animationFinished = false;
  let finishAnimation;
  const animationDone = new Promise(resolve => { finishAnimation = resolve; });

  const finish = () => {
    if (animationFinished) return;
    animationFinished = true;
    animationCompletedAt = performance.now();
    overlay.classList.add("is-formed");
    finishAnimation();
  };

  const makeTargetsFromLogo = (img) => {
    const sample = document.createElement("canvas");
    sample.width = 900;
    sample.height = 270;
    const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
    sampleCtx.clearRect(0, 0, sample.width, sample.height);
    const scale = Math.min(850 / img.naturalWidth, 230 / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    sampleCtx.drawImage(img, (sample.width - w) / 2, (sample.height - h) / 2, w, h);

    const pixels = sampleCtx.getImageData(0, 0, sample.width, sample.height).data;
    const targets = [];
    // navlog.png is a light-background wordmark; sample only the dark logo pixels,
    // excluding the near-white photographic/JPEG background.
    for (let y = 8; y < sample.height - 8; y += 2) {
      for (let x = 8; x < sample.width - 8; x += 2) {
        const i = (y * sample.width + x) * 4;
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], a = pixels[i + 3];
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const saturation = Math.max(r, g, b) - Math.min(r, g, b);
        if (a < 100 || luminance > 205 || (luminance > 178 && saturation < 18)) continue;

        const progressAcross = x / sample.width;
        const color = progressAcross < 0.34
          ? (Math.random() < 0.18 ? "#d8e8ff" : "#4d8dff")
          : progressAcross < 0.55
            ? (Math.random() < 0.2 ? "#ffd0b8" : "#ff8557")
            : (Math.random() < 0.22 ? "#ffffff" : "#c8dcff");

        targets.push({
          tx: x, ty: y, color,
          sx: Math.random() * sample.width,
          sy: Math.random() * sample.height,
          delay: Math.random() * 0.18,
          size: 1.05 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          drift: 8 + Math.random() * 22
        });
      }
    }
    if (targets.length < 80) throw new Error("Logo pixel sampling returned too few points.");
    // Keep the particle count bounded for mobile devices while retaining the wordmark shape.
    const stride = Math.max(1, Math.ceil(targets.length / 4200));
    return targets.filter((_, index) => index % stride === 0);
  };

  const drawFrame = (particles, progress, now) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      const t = Math.max(0, Math.min(1, (progress - p.delay) / (1 - p.delay)));
      if (t <= 0) continue;
      const eased = 1 - Math.pow(1 - t, 3);
      const scatter = (1 - eased) * p.drift;
      const angle = p.phase + t * Math.PI * 3;
      const x = p.sx + (p.tx - p.sx) * eased + Math.cos(angle) * scatter;
      const y = p.sy + (p.ty - p.sy) * eased + Math.sin(angle) * scatter;
      const alpha = Math.min(1, t * 5) * (0.92 + 0.08 * Math.sin(now * 0.004 + p.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, p.size * (0.7 + eased * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const startAnimation = (particles) => {
    animationStartedAt = performance.now();
    if (reducedMotion) {
      drawFrame(particles, 1, performance.now());
      finish();
      return;
    }
    const frame = (now) => {
      const progress = Math.min(1, (now - animationStartedAt) / duration);
      drawFrame(particles, progress, now);
      if (progress < 1) window.requestAnimationFrame(frame);
      else {
        drawFrame(particles, 1, now);
        finish();
      }
    };
    window.requestAnimationFrame(frame);
  };

  const logo = new Image();
  logo.decoding = "async";
  logo.onload = () => {
    try {
      startAnimation(makeTargetsFromLogo(logo));
    } catch (error) {
      console.error("MCT logo particle sampling failed:", error);
      overlay.classList.add("is-fallback");
      finish();
    }
  };
  logo.onerror = () => {
    console.error("MCT logo asset could not be loaded: /assets/icons/navlog.png");
    overlay.classList.add("is-fallback");
    finish();
  };
  logo.src = "/assets/icons/navlog.png?v=20261123-logo5";

  const pageLoaded = document.readyState === "complete"
    ? Promise.resolve()
    : new Promise(resolve => window.addEventListener("load", resolve, { once: true }));

  Promise.all([pageLoaded, animationDone]).then(() => {
    const earliestDismissAt = Math.max(startedAt + duration, animationCompletedAt);
    const remaining = Math.max(0, earliestDismissAt - performance.now());
    window.setTimeout(() => {
      overlay.classList.add("is-hidden");
      window.setTimeout(() => overlay.remove(), 500);
    }, remaining);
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
