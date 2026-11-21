"use strict";
(() => {
  const footerMount = document.querySelector("[data-site-footer]");
  if (!footerMount) return;

  fetch("/components/footer.html", { credentials: "same-origin" })
    .then((response) => {
      if (!response.ok) throw new Error("Unable to load the shared footer.");
      return response.text();
    })
    .then((markup) => {
      footerMount.innerHTML = markup;
      const year = footerMount.querySelector("[data-mct-year]");
      if (year) year.textContent = String(new Date().getFullYear());
    })
    .catch((error) => console.error("MCT shared footer:", error));
})();
