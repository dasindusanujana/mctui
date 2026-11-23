"use strict";

/* MCT full-page preloader — shared across pages using the site navbar. */
(() => {
  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  const isHomePage = currentPath === "/" || currentPath === "/index.html";
  if (!isHomePage || document.getElementById("mct-page-preloader")) return;

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "/assets/css/preloader.css";
  stylesheet.dataset.mctPreloaderStyles = "true";
  document.head.appendChild(stylesheet);

  const overlay = document.createElement("div");
  overlay.id = "mct-page-preloader";
  overlay.className = "mct-page-preloader";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.setAttribute("aria-label", "Loading MCT Corporation website");
  overlay.innerHTML = `
    <div class="mct-preloader-content">
      <div class="mct-particle-stage" aria-hidden="true">
        <canvas class="mct-logo-canvas" width="720" height="180"></canvas>
        <span class="mct-particle-halo"></span>
      </div>
      <p class="mct-preloader-message">Loading your experience...</p>
      <span class="mct-preloader-track" aria-hidden="true"><span></span></span>
    </div>
  `;
  document.body.appendChild(overlay);

  // Create the MCT CORPORATION wordmark directly as a 5-second particle animation.
  const stage = overlay.querySelector(".mct-particle-stage");
  const canvas = overlay.querySelector(".mct-logo-canvas");
  const ctx = canvas && canvas.getContext("2d");
  let formationCompleteAt = Date.now() + 5000;
  let formationPending = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const drawParticles = (particles, progress) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      const raw = Math.max(0, Math.min(1, (progress - p.delay) / p.duration));
      if (raw <= 0) continue;
      const eased = 1 - Math.pow(1 - raw, 3);
      const swirl = (1 - raw) * Math.sin(raw * Math.PI * 3 + p.phase) * p.drift;
      const x = p.sx + (p.x - p.sx) * eased + Math.cos(p.phase + raw * 5) * swirl;
      const y = p.sy + (p.y - p.sy) * eased + Math.sin(p.phase + raw * 5) * swirl;
      ctx.globalAlpha = Math.min(1, raw * 5) * (0.86 + 0.14 * Math.sin(performance.now() * 0.004 + p.phase));
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(x, y, p.size * (0.65 + eased * 0.35), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  const buildMctWordmark = () => {
    if (!ctx || !stage || stage.dataset.started === "true") return;
    stage.dataset.started = "true";
    try {
      const sample = document.createElement("canvas");
      sample.width = 720; sample.height = 180;
      const sctx = sample.getContext("2d", { willReadFrequently: true });
      sctx.clearRect(0, 0, sample.width, sample.height);
      sctx.textAlign = "center"; sctx.textBaseline = "middle";
      sctx.font = "900 116px Arial, sans-serif";
      sctx.fillStyle = "#ffffff"; sctx.fillText("MCT", 360, 72);
      sctx.font = "700 31px Arial, sans-serif";
      sctx.fillText("C O R P O R A T I O N", 360, 151);
      const pixels = sctx.getImageData(0, 0, sample.width, sample.height).data;
      const candidates = [];
      for (let y = 12; y < sample.height - 8; y += 2) {
        for (let x = 18; x < sample.width - 18; x += 2) {
          const i = (y * sample.width + x) * 4;
          if (pixels[i + 3] < 100) continue;
          const isMain = y < 112;
          const color = isMain
            ? (x < 360 ? (Math.random() > 0.22 ? "#4388ff" : "#a9d0ff") : (Math.random() > 0.22 ? "#ff7547" : "#ffc09b"))
            : "#d8e7ff";
          candidates.push({
            x: x - 360, y: y - 90, color,
            sx: (Math.random() - 0.5) * 920,
            sy: (Math.random() - 0.5) * 440,
            delay: Math.random() * 0.82,
            duration: 3.72,
            size: 1.05 + Math.random() * 0.85,
            phase: Math.random() * Math.PI * 2,
            drift: 3 + Math.random() * 8
          });
        }
      }
      const stride = Math.max(1, Math.ceil(candidates.length / 1900));
      const particles = candidates.filter((_, i) => i % stride === 0).slice(0, 1900);
      if (!particles.length) throw new Error("MCT wordmark particle mask is empty.");
      const totalSeconds = 5;
      formationCompleteAt = Date.now() + totalSeconds * 1000;
      if (reducedMotion) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of particles) { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
        stage.classList.add("is-formed");
        formationCompleteAt = Date.now();
        return;
      }
      const started = performance.now();
      const animate = (now) => {
        const elapsed = Math.min(totalSeconds, (now - started) / 1000);
        drawParticles(particles, elapsed);
        if (elapsed < totalSeconds) {
          window.requestAnimationFrame(animate);
        } else {
          drawParticles(particles, totalSeconds);
          stage.classList.add("is-formed");
        }
      };
      window.requestAnimationFrame(animate);
    } catch (error) {
      console.error("MCT Corporation loader animation:", error);
      stage.classList.add("is-formed");
      formationCompleteAt = Date.now();
    }
  };
  buildMctWordmark();
  const preloaderStartedAt = Date.now();
  const minimumDisplayMs = 5000;

  const dismiss = () => {
    if (overlay.dataset.dismissed === "true") return;
    overlay.dataset.dismissed = "true";
    overlay.classList.add("is-hidden");
    window.setTimeout(() => overlay.remove(), 500);
  };

  const dismissAfterMinimumTime = () => {
    if (formationPending) {
      logoSource.addEventListener("load", dismissAfterMinimumTime, { once: true });
      logoSource.addEventListener("error", dismissAfterMinimumTime, { once: true });
      return;
    }
    const remaining = Math.max(0, minimumDisplayMs - (Date.now() - preloaderStartedAt), formationCompleteAt - Date.now());
    window.setTimeout(dismiss, remaining);
  };

  if (document.readyState === "complete") {
    dismissAfterMinimumTime();
  } else {
    window.addEventListener("load", dismissAfterMinimumTime, { once: true });
  }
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
