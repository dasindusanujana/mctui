"use strict";

/* MCT full-page preloader — shared across pages using the site navbar. */
(() => {
  const currentPath = window.location.pathname.replace(/\\/+$/, "") || "/";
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

  // Draw the MCT mark as individual particles; never reveal the source image.
  const stage = overlay.querySelector(".mct-particle-stage");
  const canvas = overlay.querySelector(".mct-logo-canvas");
  const ctx = canvas && canvas.getContext("2d");
  const logoSource = new Image();
  let formationCompleteAt = 0;
  let formationPending = true;
  let animationFrame = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const drawStaticLogo = (points) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    points.forEach((point) => { ctx.fillStyle = point.color; ctx.globalAlpha = 0.96; ctx.beginPath(); ctx.arc(point.x, point.y, point.size, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
  };
  const startParticleFormation = () => {
    if (!ctx || !logoSource.naturalWidth || stage.dataset.started === "true") return;
    stage.dataset.started = "true";
    formationPending = false;
    try {
      const sample = document.createElement("canvas");
      sample.width = 520; sample.height = 130;
      const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
      const ratio = Math.min(sample.width / logoSource.naturalWidth, sample.height / logoSource.naturalHeight);
      const drawW = logoSource.naturalWidth * ratio, drawH = logoSource.naturalHeight * ratio;
      sampleCtx.fillStyle = "#fff"; sampleCtx.fillRect(0, 0, sample.width, sample.height);
      sampleCtx.drawImage(logoSource, (sample.width-drawW)/2, (sample.height-drawH)/2, drawW, drawH);
      const pixels = sampleCtx.getImageData(0, 0, sample.width, sample.height).data;
      const candidates = [];
      for (let y=1; y<sample.height; y+=2) {
        for (let x=1; x<sample.width; x+=2) {
          const i=(y*sample.width+x)*4;
          const luminance=0.2126*pixels[i]+0.7152*pixels[i+1]+0.0722*pixels[i+2];
          if (luminance > 172) continue;
          const blueTone = x < sample.width*0.72;
          const color = blueTone
            ? (Math.random() > 0.28 ? "#65a7ff" : "#c5e2ff")
            : (Math.random() > 0.35 ? "#ff8759" : "#ffc09b");
          candidates.push({x:(x-sample.width/2)*(canvas.width/sample.width),y:(y-sample.height/2)*(canvas.height/sample.height),color});
        }
      }
      const stride=Math.max(1,Math.ceil(candidates.length/1450));
      const targets=candidates.filter((_,index)=>index%stride===0).slice(0,1450);
      if (!targets.length) throw new Error("The MCT logo silhouette could not be sampled.");
      const particles=targets.map((target,index)=>{
        const angle=Math.random()*Math.PI*2;
        const radius=145+Math.random()*205;
        return {
          ...target,
          sx:Math.cos(angle)*radius, sy:Math.sin(angle)*radius*0.62,
          delay:(Math.hypot(target.x,target.y)/390)*0.78+Math.random()*0.25,
          size:0.75+Math.random()*0.65,
          phase:Math.random()*Math.PI*2,
          drift:2+Math.random()*5
        };
      });
      const duration=1.58;
      const total=duration+1.12;
      formationCompleteAt=Date.now()+total*1000;
      if (reducedMotion) { formationCompleteAt=Date.now(); drawStaticLogo(particles); stage.classList.add("is-formed"); return; }
      const started=performance.now();
      const frame=(now)=>{
        const elapsed=(now-started)/1000;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        for (const p of particles) {
          const raw=Math.max(0,Math.min(1,(elapsed-p.delay)/duration));
          if (raw<=0) continue;
          const eased=1-Math.pow(1-raw,3);
          const swirl=(1-raw)*Math.sin(raw*Math.PI*2+p.phase)*p.drift*5;
          const x=p.sx+(p.x-p.sx)*eased+Math.cos(p.phase+raw*5)*swirl;
          const y=p.sy+(p.y-p.sy)*eased+Math.sin(p.phase+raw*5)*swirl;
          const alpha=Math.min(1,raw*7)*(0.82+0.18*Math.sin(now*0.004+p.phase));
          const radius=p.size*(0.45+0.55*eased);
          ctx.globalAlpha=alpha;
          ctx.fillStyle=p.color;
          ctx.beginPath(); ctx.arc(x,y,radius,0,Math.PI*2); ctx.fill();
        }
        ctx.globalAlpha=1;
        if (elapsed<total) animationFrame=window.requestAnimationFrame(frame);
        else { drawStaticLogo(particles); stage.classList.add("is-formed"); }
      };
      animationFrame=window.requestAnimationFrame(frame);
    } catch (error) { console.warn("MCT particle logo:",error); stage.classList.add("is-formed"); }
  };
  logoSource.decoding="async";
  logoSource.src="/assets/icons/navlog.png";
  if (logoSource.complete && logoSource.naturalWidth) startParticleFormation();
  else logoSource.addEventListener("load",startParticleFormation,{once:true});
  logoSource.addEventListener("error",()=>{ formationPending = false; formationCompleteAt = Date.now(); if(stage) stage.classList.add("is-formed"); },{once:true});
  const preloaderStartedAt = Date.now();
  const minimumDisplayMs = 2500;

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
