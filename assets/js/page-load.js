(() => {
  "use strict";
  const root = document.documentElement;
  let revealed = false;

  const waitForImage = (img) => {
    // Force lazy images to load before revealing the page, including every hero slide.
    img.loading = "eager";
    if (img.complete) {
      return img.naturalWidth > 0 && img.decode
        ? img.decode().catch(() => {})
        : Promise.resolve();
    }
    return new Promise((resolve) => {
      const finish = () => {
        if (img.decode && img.naturalWidth > 0) {
          img.decode().catch(() => {}).finally(resolve);
        } else {
          resolve();
        }
      };
      img.addEventListener("load", finish, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  };

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    requestAnimationFrame(() => root.classList.add("mct-page-ready"));
  };

  const waitForEverything = async () => {
    // Wait for the browser's load event (HTML, scripts, stylesheets and eager resources).
    if (document.readyState !== "complete") {
      await new Promise(resolve => window.addEventListener("load", resolve, { once: true }));
    }

    // Also wait for every image in the full document, including below-the-fold and carousel slides.
    const images = Array.from(document.images);
    await Promise.all(images.map(waitForImage));

    // Wait for web fonts so text does not visibly swap after the page appears.
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {});
    }

    reveal();
  };

  // Handle browser back/forward cache restores without leaving the page hidden.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) reveal();
  });

  waitForEverything().catch(reveal);
})();
