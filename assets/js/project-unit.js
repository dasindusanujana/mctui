(() => {
  const form = document.getElementById("projectRequestForm");
  if (!form) return;

  const typeInput = document.getElementById("projectType");
  const packageInput = document.getElementById("webPackage");
  const packages = document.getElementById("websitePackages");
  const selected = document.getElementById("selectedPackage");
  const selectedName = document.getElementById("selectedPackageName");
  const description = document.getElementById("projectDescription");
  const count = document.getElementById("descriptionCount");

  document.querySelectorAll("[data-project-type]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-project-type]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-selected", active);
        item.setAttribute("aria-pressed", String(active));
      });
      typeInput.value = button.dataset.projectType;
      const isWebsite = typeInput.value === "Website";
      packages.hidden = !isWebsite;
      if (!isWebsite) clearPackage();
    });
  });

  function clearPackage() {
    packageInput.value = "";
    document.querySelectorAll("[data-package]").forEach((button) => button.classList.remove("is-selected"));
    selected.hidden = true;
    selectedName.textContent = "";
  }

  document.querySelectorAll("[data-package]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-package]").forEach((item) => item.classList.toggle("is-selected", item === button));
      packageInput.value = button.dataset.package;
      selectedName.textContent = button.dataset.package;
      selected.hidden = false;
    });
  });

  document.getElementById("clearPackage").addEventListener("click", clearPackage);

  description.addEventListener("input", () => {
    const words = description.value.trim() ? description.value.trim().split(/\s+/).length : 0;
    count.textContent = words + " / 200 words";
    count.classList.toggle("is-over-limit", words > 200);
  });

  form.addEventListener("submit", (event) => event.preventDefault());
})();