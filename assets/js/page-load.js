(() => {
  "use strict";
  const root = document.documentElement;
  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    requestAnimationFrame(() => root.classList.add("mct-page-ready"));
  };

  // Reveal only after the document and its dependent resources have loaded.
  window.addEventListener("load", reveal, { once: true });

  // Restore immediately when the browser returns this page from its back-forward cache.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) reveal();
  });

  // Safety fallback for slow or blocked third-party resources.
  window.setTimeout(reveal, 8000);
})();