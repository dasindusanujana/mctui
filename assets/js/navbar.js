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
        <div class="mct-particle-field"></div>
        <span class="mct-particle-halo"></span>
        <img class="mct-preloader-logo" src="/assets/icons/navlog.png" alt="" fetchpriority="high">
      </div>
      <p class="mct-preloader-message">Loading your experience...</p>
      <span class="mct-preloader-track" aria-hidden="true"><span></span></span>
    </div>
  `;
  document.body.appendChild(overlay);

  // Sample the real logo image and animate particles into its pixel silhouette.
  const stage = overlay.querySelector(".mct-particle-stage");
  const particleField = overlay.querySelector(".mct-particle-field");
  const logo = overlay.querySelector(".mct-preloader-logo");
  const formLogoFromParticles = () => {
    if (!stage || !particleField || !logo || particleField.dataset.built === "true") return;
    particleField.dataset.built = "true";
    try {
      const width = 220, height = 100;
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      const scale = Math.min(width / logo.naturalWidth, height / logo.naturalHeight);
      const drawWidth = logo.naturalWidth * scale, drawHeight = logo.naturalHeight * scale;
      const offsetX = (width - drawWidth) / 2, offsetY = (height - drawHeight) / 2;
      context.drawImage(logo, offsetX, offsetY, drawWidth, drawHeight);
      const pixels = context.getImageData(0, 0, width, height).data;
      const corners = [[0,0],[width-1,0],[0,height-1],[width-1,height-1]];
      const background = [0,0,0];
      corners.forEach(([x,y]) => { const i=(y*width+x)*4; background[0]+=pixels[i]; background[1]+=pixels[i+1]; background[2]+=pixels[i+2]; });
      background.forEach((value,index) => background[index] = value / corners.length);
      const candidates = [];
      for (let y=0; y<height; y+=2) for (let x=0; x<width; x+=2) {
        const i=(y*width+x)*4, alpha=pixels[i+3]/255;
        if (alpha < 0.35) continue;
        const red=pixels[i], green=pixels[i+1], blue=pixels[i+2];
        if (Math.hypot(red-background[0],green-background[1],blue-background[2]) < 48) continue;
        candidates.push({x,y,color:"rgb("+red+","+green+","+blue+")"});
      }
      const stride=Math.max(1,Math.ceil(candidates.length/520));
      const selected=candidates.filter((_,index)=>index%stride===0).slice(0,520);
      if (!selected.length) throw new Error("No visible logo pixels found.");
      selected.forEach((pixel,index) => {
        const particle=document.createElement("span");
        const angle=Math.random()*Math.PI*2, distance=100+Math.random()*145;
        particle.className="mct-logo-particle";
        particle.style.setProperty("--tx",(pixel.x-width/2)+"px");
        particle.style.setProperty("--ty",(pixel.y-height/2)+"px");
        particle.style.setProperty("--sx",(Math.cos(angle)*distance)+"px");
        particle.style.setProperty("--sy",(Math.sin(angle)*distance)+"px");
        particle.style.setProperty("--particle-color",pixel.color);
        particle.style.setProperty("--particle-delay",((index%34)*0.012)+"s");
        particleField.appendChild(particle);
      });
      stage.classList.add("is-forming");
      window.setTimeout(() => stage.classList.add("is-formed"), 2050);
    } catch (error) { console.warn("MCT particle logo formation:",error); stage.classList.add("is-formed"); }
  };
  if (logo.complete && logo.naturalWidth) formLogoFromParticles();
  else logo.addEventListener("load",formLogoFromParticles,{once:true});
  logo.addEventListener("error",() => stage.classList.add("is-formed"),{once:true});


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
