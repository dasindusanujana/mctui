"use strict";
(() => {
  const root = document.getElementById("mct-aether");
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const launcher = root.querySelector("#mct-aether-launcher");
  const panel = root.querySelector("#mct-aether-panel");
  const close = root.querySelector("#mct-aether-close");
  const loginGate = root.querySelector("#mct-aether-login-gate");
  const loginButton = root.querySelector("#mct-aether-login-button");
  const comingSoon = root.querySelector("#mct-aether-coming-soon");
  if (!launcher || !panel || !close || !loginGate || !loginButton || !comingSoon) return;

  let signedIn = false;
  let authReady = false;
  let authFailed = false;

  const authStateReady = (async () => {
    try {
      const [{ auth }, { onAuthStateChanged }] = await Promise.all([
        import("./assets/js/firebase.js").catch(() => import("./firebase.js")),
        import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js")
      ]);
      await new Promise((resolve) => {
        let unsubscribe = () => {};
        unsubscribe = onAuthStateChanged(auth, (user) => {
          signedIn = Boolean(user);
          authReady = true;
          unsubscribe();
          resolve();
        }, () => {
          authFailed = true;
          authReady = true;
          resolve();
        });
      });
    } catch (error) {
      console.error("MCT Aether authentication:", error);
      authFailed = true;
      authReady = true;
    }
  })();

  const updateAccess = () => {
    const canUse = authReady && signedIn && !authFailed;
    loginGate.hidden = !authReady || canUse;
    comingSoon.hidden = !authReady || !canUse;
    const composer = root.querySelector(".mct-aether-composer");
    if (composer) composer.hidden = !canUse;
    loginButton.href = "/auth/signin.html?next=" + encodeURIComponent(
      window.location.pathname + window.location.search + window.location.hash
    );
  };

  const openPanel = async () => {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    loginGate.hidden = true;
    comingSoon.hidden = true;
    await authStateReady;
    updateAccess();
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

  authStateReady.then(updateAccess);
})();
