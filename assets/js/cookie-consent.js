"use strict";
(async () => {
  if (window.__mctCookieNoticeLoaded) return;
  window.__mctCookieNoticeLoaded = true;

  const fallback = {
    version: 2,
    title: "Your privacy matters",
    message: "MCT uses essential browser storage and security technologies to support account sign-in and protect forms. Optional analytics and advertising cookies are not currently enabled. Read our policies to learn more.",
    privacyUrl: "/legal.html#privacy",
    cookieUrl: "/legal.html#cookies"
  };
  let settings = fallback;
  try {
    const response = await fetch("/api/admin-cookie-consent", { cache: "no-store" });
    if (response.ok) {
      const remote = await response.json();
      const version = Number(remote.version);
      if (Number.isSafeInteger(version) && version >= 2) {
        settings = {
          version,
          title: String(remote.title || fallback.title).slice(0, 80),
          message: String(remote.message || fallback.message).slice(0, 600),
          privacyUrl: "/legal.html#privacy",
          cookieUrl: "/legal.html#cookies"
        };
      }
    }
  } catch (error) {
    console.warn("MCT cookie settings could not be refreshed; using the last built-in version.", error);
  }

  const storageKey = "mct-cookie-preferences-v" + settings.version;
  const readChoice = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || "null");
      return value && value.version === settings.version ? value : null;
    } catch (_) { return null; }
  };
  const saveChoice = action => {
    const value = {
      version: settings.version,
      essential: true,
      analytics: false,
      marketing: false,
      action,
      savedAt: new Date().toISOString()
    };
    try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch (_) {}
  };

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "/assets/css/cookie-consent.css?v=3";
  document.head.appendChild(style);

  const banner = document.createElement("section");
  banner.className = "mct-cookie-banner";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", "Privacy and cookie notice");
  banner.hidden = true;

  const content = document.createElement("div");
  const brand = document.createElement("div");
  brand.className = "mct-cookie-brand";
  const logo = document.createElement("img");
  logo.className = "mct-cookie-brand-logo";
  logo.src = "/assets/icons/navlog.png";
  logo.alt = "MCT Corporation";
  logo.width = 116;
  logo.height = 34;
  logo.decoding = "async";
  const separator = document.createElement("span");
  separator.className = "mct-cookie-brand-divider";
  separator.setAttribute("aria-hidden", "true");
  const brandTitle = document.createElement("span");
  brandTitle.textContent = settings.title;
  brand.append(logo, separator, brandTitle);

  const message = document.createElement("p");
  message.className = "mct-cookie-copy";
  message.textContent = settings.message;
  const links = document.createElement("div");
  links.className = "mct-cookie-links";
  const privacyLink = document.createElement("a");
  privacyLink.href = settings.privacyUrl;
  privacyLink.textContent = "Privacy Policy";
  const cookieLink = document.createElement("a");
  cookieLink.href = settings.cookieUrl;
  cookieLink.textContent = "Cookies & Website Technologies";
  links.append(privacyLink, cookieLink);
  content.append(brand, message, links);

  const actions = document.createElement("div");
  actions.className = "mct-cookie-actions";
  const makeButton = (label, className, action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mct-cookie-btn" + (className ? " " + className : "");
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  };

  const modal = document.createElement("div");
  modal.className = "mct-cookie-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <section class="mct-cookie-dialog" role="dialog" aria-modal="true" aria-labelledby="mct-cookie-title">
      <div class="mct-cookie-dialog-head"><div><h2 id="mct-cookie-title">Privacy preferences</h2><p>Essential technologies remain active so the website, sign-in and security features can work.</p></div><button class="mct-cookie-close" type="button" aria-label="Close preferences" data-cookie-close>×</button></div>
      <div class="mct-cookie-category"><div><strong>Essential</strong><small>Core website operation, account sign-in and security. Always active.</small></div><span class="mct-cookie-always">ALWAYS ON</span></div>
      <div class="mct-cookie-category"><div><strong>Analytics</strong><small>No analytics service is currently configured on this website.</small></div><span class="mct-cookie-always">NOT ACTIVE</span></div>
      <div class="mct-cookie-category"><div><strong>Advertising</strong><small>No advertising cookies are currently configured.</small></div><span class="mct-cookie-always">NOT ACTIVE</span></div>
      <div class="mct-cookie-dialog-actions"><button class="mct-cookie-btn" type="button" data-cookie-reject>Reject Optional</button><button class="mct-cookie-btn mct-cookie-btn-primary" type="button" data-cookie-accept>Save Preferences</button></div>
    </section>`;
  document.body.append(banner, modal);

  const closeSettings = () => { modal.hidden = true; };
  const openSettings = () => {
    modal.hidden = false;
    modal.querySelector("[data-cookie-close]")?.focus();
  };
  const finish = action => {
    saveChoice(action);
    banner.hidden = true;
    closeSettings();
  };
  actions.append(
    makeButton("Accept & Continue", "mct-cookie-btn-primary", () => finish("accept")),
    makeButton("Reject Optional", "", () => finish("reject_optional")),
    makeButton("Customize", "", openSettings)
  );
  banner.append(content, actions);
  modal.querySelector("[data-cookie-accept]").addEventListener("click", () => finish("accept"));
  modal.querySelector("[data-cookie-reject]").addEventListener("click", () => finish("reject_optional"));
  modal.querySelector("[data-cookie-close]").addEventListener("click", closeSettings);
  modal.addEventListener("click", event => { if (event.target === modal) closeSettings(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeSettings(); });
  document.addEventListener("click", event => {
    if (event.target.closest("[data-mct-cookie-settings]")) {
      event.preventDefault();
      openSettings();
    }
  });
  if (!readChoice()) banner.hidden = false;
  window.MCTCookieSettings = openSettings;
})();
