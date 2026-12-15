"use strict";
const yearElement = document.getElementById("current-year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

/* Homepage-only scroll reveals with a visible-content safety fallback */
(() => {
  if (!document.body.classList.contains("homepage")) return;

  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = new Set();

  document.querySelectorAll("main > section:not(.hero-section)").forEach((section) => targets.add(section));

  [
    ".home-stats-grid > *",
    ".values-grid > *",
    ".services-grid > *",
    ".tech-stack-grid > *",
    ".deliverables-grid > *",
    ".audience-grid > *",
    ".process-list > li",
    ".start-steps > article",
    ".faq-list > *"
  ].forEach((selector) => {
    document.querySelectorAll(selector).forEach((item) => targets.add(item));
  });

  const items = [...targets];
  const reveal = (item, index = 0) => {
    if (!item || item.classList.contains("scroll-reveal-visible")) return;
    item.style.setProperty("--reveal-delay", Math.min(Math.max(index, 0) * 95, 570) + "ms");
    item.classList.add("scroll-reveal-visible");
  };

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => reveal(item));
    return;
  }

  items.forEach((item) => item.classList.add("scroll-reveal-item"));

  let observer;
  try {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const siblings = entry.target.parentElement ? [...entry.target.parentElement.children] : [];
        reveal(entry.target, siblings.indexOf(entry.target));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px 12% 0px" });

    items.forEach((item) => observer.observe(item));
    body.classList.add("scroll-reveal-ready");

    // Keep unreached sections hidden until the visitor scrolls them into view.
    // Each item is revealed by IntersectionObserver when it enters the viewport.
  } catch (error) {
    items.forEach((item) => reveal(item));
    body.classList.remove("scroll-reveal-ready");
    console.warn("MCT homepage reveal fallback:", error);
  }
})();

/* Count up the homepage statistics once when they enter the viewport */
(() => {
  const stats = document.querySelectorAll(".home-stats-section .home-stat-number[data-count]");
  if (!stats.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const animateStat = (element) => {
    if (element.dataset.animated === "true") return;
    element.dataset.animated = "true";
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;
    const duration = 1050;
    const start = performance.now();
    const plus = element.querySelector("span");
    element.classList.add("is-counting");

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.firstChild.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else {
        element.firstChild.textContent = String(target);
        window.setTimeout(() => element.classList.remove("is-counting"), 600);
      }
    };
    if (plus) plus.textContent = "+";
    element.firstChild.textContent = "0";
    requestAnimationFrame(tick);
  };

  const section = document.querySelector(".home-stats-section");
  if (!section) return;
  if (!("IntersectionObserver" in window)) {
    stats.forEach(animateStat);
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    stats.forEach(animateStat);
    currentObserver.disconnect();
  }, { threshold: 0.35 });
  observer.observe(section);
})();


/* Interactive dots-only field — WHO WE WORK WITH */
(() => {
  const section = document.querySelector(".audience-section");
  const canvas = section?.querySelector(".audience-network");
  if (!section || !canvas) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let points = [];
  let frame = 0;
  let active = false;
  const pointer = { x: -1000, y: -1000, active: false };
  // Use a lighter dot density on all screens to reduce per-frame canvas work.
  const spacing = window.matchMedia("(max-width: 700px)").matches ? 34 : 42;
  const targetFrameInterval = 1000 / 30;
  let lastDrawTime = 0;
  const pointerRadius = 185;

  const resize = () => {
    const bounds = section.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    points = [];
    const columns = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        points.push({
          x: column * spacing + (Math.random() - .5) * 10,
          y: row * spacing + (Math.random() - .5) * 10,
          phase: Math.random() * Math.PI * 2,
          orbitRadius: 2.5 + Math.random() * 4.5,
          orbitSpeed: .00028 + Math.random() * .00042,
          size: .85 + Math.random() * .55
        });
      }
    }
  };

  const draw = (time) => {
    if (!active) return;
    if (time - lastDrawTime < targetFrameInterval) {
      frame = window.requestAnimationFrame(draw);
      return;
    }
    lastDrawTime = time;
    context.clearRect(0, 0, width, height);

    for (const point of points) {
      // A calm travelling wave moves the dot field like a gently rolling ocean.
      const waveTime = time * 0.00105;
      const primaryWave = Math.sin(point.x * 0.0105 + waveTime + point.phase * 0.22);
      const secondaryWave = Math.sin(point.x * 0.017 - waveTime * 0.78 + point.y * 0.006);
      const sideDrift = Math.cos(point.y * 0.01 + waveTime * 0.72 + point.phase) * 3.4;
      let x = point.x + sideDrift;
      let y = point.y + primaryWave * 15 + secondaryWave * 6;
      let proximity = 0;

      if (pointer.active) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < pointerRadius && distance > 0) {
          proximity = 1 - distance / pointerRadius;
          const force = proximity * proximity * 17;
          x += (dx / distance) * force;
          y += (dy / distance) * force;
        }
      }

      const pulse = (Math.sin(time * .0011 + point.phase) + 1) * .5;
      const radius = point.size + pulse * .28 + proximity * 1.25;
      const alpha = .2 + pulse * .12 + proximity * .38;

      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(39, 101, 226, ${alpha})`;
      context.fill();
    }

    frame = window.requestAnimationFrame(draw);
  };

  const start = () => {
    if (active) return;
    active = true;
    frame = window.requestAnimationFrame(draw);
  };

  const stop = () => {
    active = false;
    if (frame) window.cancelAnimationFrame(frame);
    context.clearRect(0, 0, width, height);
  };

  section.addEventListener("pointermove", (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.active = true;
  }, { passive: true });

  section.addEventListener("pointerleave", () => {
    pointer.active = false;
  }, { passive: true });

  resize();

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(section);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) start();
      else stop();
    }, { threshold: 0.02 });
    observer.observe(section);
  } else {
    start();
  }
})();

/* Homepage service cards only: pointer-following, restrained 3D tilt */
(() => {
  const cards = document.querySelectorAll("body.homepage .services-section .services-grid > .service-card");
  if (!cards.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const maxTilt = 4;
  cards.forEach((card) => {
    let bounds;

    card.addEventListener("pointerenter", () => {
      bounds = card.getBoundingClientRect();
      card.classList.add("is-tilting");
    }, { passive: true });

    card.addEventListener("pointermove", (event) => {
      // Use the bounds captured on pointerenter; avoid forcing layout on every move.
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const tiltX = (x - 0.5) * maxTilt * 2;
      const tiltY = (0.5 - y) * maxTilt * 2;

      card.style.setProperty("--service-tilt-x", tiltX.toFixed(2) + "deg");
      card.style.setProperty("--service-tilt-y", tiltY.toFixed(2) + "deg");
      card.style.setProperty("--service-pointer-x", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--service-pointer-y", (y * 100).toFixed(1) + "%");
    }, { passive: true });

    const reset = () => {
      card.classList.remove("is-tilting");
      card.style.setProperty("--service-tilt-x", "0deg");
      card.style.setProperty("--service-tilt-y", "0deg");
      card.style.setProperty("--service-pointer-x", "50%");
      card.style.setProperty("--service-pointer-y", "50%");
    };
    card.addEventListener("pointerleave", reset, { passive: true });
    card.addEventListener("pointercancel", reset, { passive: true });
  });
})();



/* Scroll-linked progress and active states for the six development steps */
(() => {
  const section = document.querySelector("body.homepage .process-section");
  const list = section?.querySelector(".process-list");
  if (!section || !list) return;

  const steps = [...list.querySelectorAll(":scope > li")];
  if (!steps.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const line = document.createElement("span");
  line.className = "process-scroll-line";
  line.setAttribute("aria-hidden", "true");
  list.prepend(line);

  let activeIndex = -1;
  const setActive = (index) => {
    if (index === activeIndex) return;
    activeIndex = index;
    steps.forEach((step, i) => {
      step.classList.toggle("process-step-active", i <= index);
    });
  };

  if ("IntersectionObserver" in window) {
    const stepObserver = new IntersectionObserver((entries) => {
      const visibleSteps = entries.filter((entry) => entry.isIntersecting);
      if (!visibleSteps.length) return;
      const viewportCenter = window.innerHeight * 0.5;
      const current = visibleSteps.reduce((closest, entry) => {
        const rect = entry.target.getBoundingClientRect();
        const distance = Math.abs((rect.top + rect.height * 0.5) - viewportCenter);
        return !closest || distance < closest.distance
          ? { entry, distance }
          : closest;
      }, null);
      if (current) setActive(steps.indexOf(current.entry.target));
    }, {
      rootMargin: window.matchMedia("(max-width: 760px)").matches
        ? "-30% 0px -45% 0px"
        : "-38% 0px -48% 0px",
      threshold: 0
    });
    steps.forEach((step) => stepObserver.observe(step));
  }

  let frame = 0;
  const updateProgress = () => {
    frame = 0;
    const rect = list.getBoundingClientRect();
    const viewportLine = window.innerHeight * 0.58;
    const progress = Math.max(0, Math.min(1, (viewportLine - rect.top) / rect.height));
    line.style.transform = "scaleY(" + progress.toFixed(3) + ")";
  };
  const requestUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(updateProgress);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  updateProgress();

  if (!("IntersectionObserver" in window)) {
    steps.forEach((step, index) => {
      step.classList.add("scroll-reveal-visible");
      step.style.setProperty("--reveal-delay", (index * 100) + "ms");
    });
    setActive(0);
  }
})();


/* Homepage FAQ accordion — keep one answer open at a time */
(() => {
  const accordion = document.querySelector("body.homepage [data-faq-accordion]");
  if (!accordion) return;
  const items = [...accordion.querySelectorAll("[data-faq-item]")];
  items.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
    });
  });
})();
