"use strict";
(() => {
  const root = document.getElementById("mct-aether");
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const launcher = root.querySelector("#mct-aether-launcher");
  const panel = root.querySelector("#mct-aether-panel");
  const close = root.querySelector("#mct-aether-close");
  if (!launcher || !panel || !close) return;

  const openPanel = () => {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    close.focus();
  };
  const closePanel = () => {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  };

  launcher.addEventListener("click", () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });
  close.addEventListener("click", closePanel);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });
})();
