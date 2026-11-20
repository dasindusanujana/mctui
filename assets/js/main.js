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
