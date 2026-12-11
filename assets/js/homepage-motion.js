/* Lightweight homepage reveal and scroll polish */
(() => {
  const body = document.body;
  if (!body || !body.classList.contains("homepage")) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = body.querySelectorAll(
    "main .section-heading, main .home-stat, main .service-card, main .process-list > li, main .portfolio-project, main .faq-item, main .closing-inner"
  );
  if (reduceMotion || !targets.length) return;

  targets.forEach((element, index) => {
    element.classList.add("motion-reveal");
    const siblingIndex = element.parentElement
      ? Array.prototype.indexOf.call(element.parentElement.children, element)
      : 0;
    element.style.setProperty("--motion-delay", Math.min(siblingIndex * 75, 300) + "ms");
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  body.classList.add("motion-ready");
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      activeObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -36px 0px"
  });

  targets.forEach((element) => observer.observe(element));
})();
