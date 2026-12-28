(() => {
  "use strict";
  const root = document.documentElement;
  let finished = false;

  const waitForImage = (img) => {
    img.loading = "eager";
    if (img.complete) {
      return img.naturalWidth > 0 && img.decode
        ? img.decode().catch(() => {})
        : Promise.resolve();
    }
    return new Promise(resolve => {
      const done = () => {
        if (img.decode && img.naturalWidth > 0) img.decode().catch(() => {}).finally(resolve);
        else resolve();
      };
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  };

  const reveal = () => {
    if (finished) return;
    finished = true;
    requestAnimationFrame(() => root.classList.remove("mct-page-pending"));
  };

  const ready = async () => {
    if (document.readyState !== "complete") {
      await new Promise(resolve => window.addEventListener("load", resolve, { once: true }));
    }
    // Wait for every in-page image, including the six hero carousel photos.
    await Promise.all(Array.from(document.images, waitForImage));
    // Ensure local/remote web fonts are ready before revealing text.
    if (document.fonts?.ready) await document.fonts.ready.catch(() => {});
    reveal();
  };

  // BFCache restores are already loaded; reveal them immediately.
  window.addEventListener("pageshow", event => {
    if (event.persisted) reveal();
  });

  ready().catch(reveal);
})();
