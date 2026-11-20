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
