/* Reliably show the Ninnada '26 announcement on every homepage visit. */
(() => {
  "use strict";

  const init = () => {
    const modal = document.getElementById("ninnada26Popup");
    if (!modal || modal.dataset.initialized === "true") return;
    modal.dataset.initialized = "true";

    const poster = modal.querySelector(".ninnada26-poster");
    if (poster) {
      poster.addEventListener("error", () => {
        poster.hidden = true;
      }, { once: true });
      if (poster.complete && poster.naturalWidth === 0) poster.hidden = true;
    }

    const closeButtons = modal.querySelectorAll("[data-ninnada-close]");
    let previousFocus = null;

    const close = () => {
      modal.hidden = true;
      modal.setAttribute("hidden", "");
      document.body.classList.remove("ninnada26-open");
      if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    };

    const open = () => {
      previousFocus = document.activeElement;
      modal.hidden = false;
      modal.removeAttribute("hidden");
      document.body.classList.add("ninnada26-open");
    };

    closeButtons.forEach((button) => button.addEventListener("click", close));
    document.addEventListener("keydown", (event) => {
      if (!modal.hidden && event.key === "Escape") close();
    });

    // Wait until the page-load veil is removed, but never depend on it indefinitely.
    let shown = false;
    const showOnce = () => {
      if (shown) return;
      shown = true;
      window.setTimeout(open, 250);
    };

    if (document.documentElement.classList.contains("mct-page-ready")) {
      showOnce();
    } else {
      window.addEventListener("load", showOnce, { once: true });
      window.setTimeout(showOnce, 2200);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
