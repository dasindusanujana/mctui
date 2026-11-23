"use strict";

/* MCT full-page preloader — shared across pages using the site navbar. */
(() => {
  if (document.getElementById("mct-page-preloader")) return;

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
        <div class="mct-particle-field"><span class="mct-particle is-orange" style="--dx:42px;--dy:0px;--delay:0.00s"></span>
      <span class="mct-particle is-blue" style="--dx:-44px;--dy:23px;--delay:-0.13s"></span>
      <span class="mct-particle is-blue" style="--dx:7px;--dy:-44px;--delay:-0.26s"></span>
      <span class="mct-particle is-blue" style="--dx:57px;--dy:43px;--delay:-0.39s"></span>
      <span class="mct-particle is-orange" style="--dx:-108px;--dy:-11px;--delay:-0.52s"></span>
      <span class="mct-particle is-blue" style="--dx:107px;--dy:-40px;--delay:-0.65s"></span>
      <span class="mct-particle is-blue" style="--dx:-11px;--dy:24px;--delay:-0.78s"></span>
      <span class="mct-particle is-blue" style="--dx:-27px;--dy:-30px;--delay:-0.91s"></span>
      <span class="mct-particle is-orange" style="--dx:71px;--dy:15px;--delay:-1.04s"></span>
      <span class="mct-particle is-blue" style="--dx:-86px;--dy:21px;--delay:-1.17s"></span>
      <span class="mct-particle is-blue" style="--dx:47px;--dy:-58px;--delay:0.00s"></span>
      <span class="mct-particle is-blue" style="--dx:38px;--dy:70px;--delay:-0.13s"></span>
      <span class="mct-particle is-orange" style="--dx:-36px;--dy:-12px;--delay:-0.26s"></span>
      <span class="mct-particle is-blue" style="--dx:58px;--dy:-7px;--delay:-0.39s"></span>
      <span class="mct-particle is-blue" style="--dx:-44px;--dy:36px;--delay:-0.52s"></span>
      <span class="mct-particle is-blue" style="--dx:-12px;--dy:-53px;--delay:-0.65s"></span>
      <span class="mct-particle is-orange" style="--dx:84px;--dy:41px;--delay:-0.78s"></span>
      <span class="mct-particle is-blue" style="--dx:-127px;--dy:3px;--delay:-0.91s"></span>
      <span class="mct-particle is-blue" style="--dx:30px;--dy:-17px;--delay:-1.04s"></span>
      <span class="mct-particle is-blue" style="--dx:-3px;--dy:34px;--delay:-1.17s"></span>
      <span class="mct-particle is-orange" style="--dx:-49px;--dy:-34px;--delay:0.00s"></span>
      <span class="mct-particle is-blue" style="--dx:92px;--dy:7px;--delay:-0.13s"></span>
      <span class="mct-particle is-blue" style="--dx:-90px;--dy:36px;--delay:-0.26s"></span>
      <span class="mct-particle is-blue" style="--dx:28px;--dy:-72px;--delay:-0.39s"></span>
      <span class="mct-particle is-orange" style="--dx:21px;--dy:21px;--delay:-0.52s"></span>
      <span class="mct-particle is-blue" style="--dx:-56px;--dy:-10px;--delay:-0.65s"></span>
      <span class="mct-particle is-blue" style="--dx:69px;--dy:-18px;--delay:-0.78s"></span>
      <span class="mct-particle is-blue" style="--dx:-36px;--dy:50px;--delay:-0.91s"></span>
      <span class="mct-particle is-orange" style="--dx:-37px;--dy:-60px;--delay:-1.04s"></span>
      <span class="mct-particle is-blue" style="--dx:112px;--dy:34px;--delay:-1.17s"></span></div>
        <span class="mct-particle-halo"></span>
        <img class="mct-preloader-logo" src="/assets/icons/navlog.png" alt="MCT Corporation" fetchpriority="high">
      </div>
      <p class="mct-preloader-message">Loading your experience...</p>
      <span class="mct-preloader-track" aria-hidden="true"><span></span></span>
    </div>
  `;
  document.body.appendChild(overlay);

  const preloaderStartedAt = Date.now();
  const minimumDisplayMs = 2500;

  const dismiss = () => {
    if (overlay.dataset.dismissed === "true") return;
    overlay.dataset.dismissed = "true";
    overlay.classList.add("is-hidden");
    window.setTimeout(() => overlay.remove(), 500);
  };

  const dismissAfterMinimumTime = () => {
    const remaining = Math.max(0, minimumDisplayMs - (Date.now() - preloaderStartedAt));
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
