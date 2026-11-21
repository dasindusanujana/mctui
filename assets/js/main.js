"use strict";
const yearElement = document.getElementById("current-year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

/* Lightweight homepage entrance and scroll-reveal animations */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heroItems = document.querySelectorAll(".hero-copy > *");
  heroItems.forEach((item) => item.classList.add("hero-reveal"));

  if (reduceMotion) return;

  const revealSelectors = [
    ".home-stats-section .home-stat",
    ".intro-strip-inner",
    ".about-section .section-heading",
    ".about-section .section-copy",
    ".value-card",
    ".services-section .section-topline",
    ".deliverables-section .section-topline",
    ".deliverable-card",
    ".audience-heading",
    ".audience-card",
    ".start-project-intro",
    ".start-steps article",
    ".service-card",
    ".process-section .section-heading",
    ".process-list li",
    ".why-layout > *",
    ".benefit-list article",
    ".projects-section .section-topline",
    ".portfolio-empty",
    ".faq-layout > *",
    ".closing-inner > *"
  ];

  const revealItems = [...new Set(revealSelectors.flatMap((selector) =>
    Array.from(document.querySelectorAll(selector))
  ))];

  revealItems.forEach((item, index) => {
    item.classList.add("reveal-item");
    const siblings = item.parentElement ? [...item.parentElement.children].filter((el) => el.classList.contains("reveal-item")) : [];
    item.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(item), 5) * 90}ms`);
  });

  document.body.classList.add("motion-ready");

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });

  revealItems.forEach((item) => observer.observe(item));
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


/* Interactive dotted network — WHO WE WORK WITH */
(() => {
  const section = document.querySelector(".audience-section");
  const canvas = section?.querySelector(".audience-network");
  if (!section || !canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let points = [];
  let frame = 0;
  let active = false;
  let pointer = { x: -1000, y: -1000, active: false };
  const spacing = 43;
  const linkDistance = 118;
  const pointerRadius = 175;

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
          x: column * spacing + (Math.random() - .5) * 13,
          y: row * spacing + (Math.random() - .5) * 13,
          phase: Math.random() * Math.PI * 2,
          drift: 2 + Math.random() * 5
        });
      }
    }
  };

  const draw = (time) => {
    if (!active) return;
    context.clearRect(0, 0, width, height);
    const positions = points.map((point) => {
      let x = point.x + Math.sin(time * .00045 + point.phase) * point.drift;
      let y = point.y + Math.cos(time * .00038 + point.phase) * point.drift;
      if (pointer.active) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < pointerRadius && distance > 0) {
          const force = Math.pow(1 - distance / pointerRadius, 2) * 15;
          x += (dx / distance) * force;
          y += (dy / distance) * force;
        }
      }
      return { x, y };
    });

    for (let i = 0; i < positions.length; i++) {
      const a = positions[i];
      for (let k = i + 1; k < positions.length; k++) {
        const b = positions[k];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.hypot(dx, dy);
        if (distance > linkDistance) continue;
        let alpha = (1 - distance / linkDistance) * .22;
        if (pointer.active) {
          const nearPointer = Math.hypot((a.x + b.x) / 2 - pointer.x, (a.y + b.y) / 2 - pointer.y);
          if (nearPointer < pointerRadius * 1.25) alpha += (1 - nearPointer / (pointerRadius * 1.25)) * .28;
        }
        context.strokeStyle = "rgba(49,89,217," + alpha.toFixed(3) + ")";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
    }

    positions.forEach((point, index) => {
      const near = pointer.active && Math.hypot(point.x - pointer.x, point.y - pointer.y) < pointerRadius;
      context.beginPath();
      context.arc(point.x, point.y, near ? 2.1 : 1.45, 0, Math.PI * 2);
      context.fillStyle = near ? "rgba(29,93,255,.72)" : "rgba(49,89,217,.32)";
      context.fill();
    });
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
