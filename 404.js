"use strict";
(() => {
  const backButton = document.querySelector("[data-error-back]");
  if (backButton) {
    backButton.addEventListener("click", () => {
      if (window.history.length > 1 && document.referrer && new URL(document.referrer).origin === window.location.origin) {
        window.history.back();
      } else {
        window.location.assign("/");
      }
    });
  }

  const footerMount = document.querySelector("[data-error-footer]");
  if (footerMount) {
    fetch("/components/footer.html", { credentials: "same-origin" })
      .then((response) => {
        if (!response.ok) throw new Error("Footer could not be loaded.");
        return response.text();
      })
      .then((markup) => {
        footerMount.innerHTML = markup;
        const year = footerMount.querySelector("[data-mct-year]");
        if (year) year.textContent = String(new Date().getFullYear());
      })
      .catch((error) => console.error("MCT 404 footer:", error));
  }
})();
