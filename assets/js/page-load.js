(() => {
  "use strict";
  const root = document.documentElement;
  let revealed = false;

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    requestAnimationFrame(() => root.classList.add("mct-page-ready"));
  };

  // Keep the page completely hidden until the browser's load event fires.
  // This waits for the document and dependent resources, including images, stylesheets and scripts.
  window.addEventListener("load", reveal, { once: true });

  // A page restored from the back-forward cache is already fully loaded.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) reveal();
  });
})();
