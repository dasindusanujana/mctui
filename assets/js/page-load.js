(() => {
  "use strict";
  const root = document.documentElement;
  let revealed = false;
  let fallbackTimer;

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    window.clearTimeout(fallbackTimer);
    requestAnimationFrame(() => root.classList.add("mct-page-ready"));
  };

  // Wait until the document and its dependent resources have finished loading.
  window.addEventListener("load", reveal, { once: true });

  // Restore the page when returning from the browser's back-forward cache.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) reveal();
  });

  // Avoid leaving visitors on the loading screen if a third-party resource stalls.
  fallbackTimer = window.setTimeout(reveal, 12000);
})();
