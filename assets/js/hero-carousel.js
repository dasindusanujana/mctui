/* MCT homepage hero carousel — smooth, accessible automatic transitions */
(() => {
  const carousel = document.querySelector("[data-hero-carousel]");
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll("[data-hero-slide]")];
  if (slides.length < 2) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const interval = 6500;
  let active = Math.max(0, slides.findIndex(slide => slide.classList.contains("is-active")));
  let timer = 0;
  let preloading = false;

  const preloadNext = () => {
    const image = slides[(active + 1) % slides.length].querySelector("img");
    if (!image || image.complete || preloading) return;
    preloading = true;
    image.loading = "eager";
    const done = () => { preloading = false; };
    image.addEventListener("load", done, { once: true });
    image.addEventListener("error", done, { once: true });
  };

  const show = (index) => {
    const nextIndex = (index + slides.length) % slides.length;
    if (nextIndex === active) return;
    const incoming = slides[nextIndex];
    const image = incoming.querySelector("img");

    const activate = () => {
      slides.forEach((slide, i) => {
        const selected = i === nextIndex;
        slide.classList.toggle("is-active", selected);
        slide.setAttribute("aria-hidden", String(!selected));
        slide.inert = !selected;
      });
      active = nextIndex;
      preloadNext();
    };

    if (image && !image.complete) {
      image.loading = "eager";
      image.decode?.().then(activate).catch(activate);
      if (!image.decode) image.addEventListener("load", activate, { once: true });
    } else {
      activate();
    }
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = 0;
  };
  const start = () => {
    stop();
    if (!reducedMotion && !document.hidden && !carousel.matches(":hover") && !carousel.contains(document.activeElement)) {
      timer = window.setInterval(() => show(active + 1), interval);
    }
  };

  slides.forEach((slide, i) => {
    slide.setAttribute("aria-hidden", String(i !== active));
    slide.inert = i !== active;
  });
  preloadNext();
  start();

  carousel.addEventListener("mouseenter", stop);
  carousel.addEventListener("mouseleave", start);
  carousel.addEventListener("focusin", stop);
  carousel.addEventListener("focusout", start);
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
})();
