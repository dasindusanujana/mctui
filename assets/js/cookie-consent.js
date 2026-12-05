"use strict";
(() => {
  if (window.__mctCookieNoticeLoaded) return;
  window.__mctCookieNoticeLoaded = true;
  // v2 intentionally invalidates the old v1 decision once, so returning visitors see the refreshed notice.\n  const KEY = "mct-cookie-preferences-v2";
  const VERSION = 2;
  const readChoice = () => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || "null");
      return value && value.version === VERSION ? value : null;
    } catch (_) { return null; }
  };
  const saveChoice = (analytics, marketing, action) => {
    const value = { version: VERSION, essential: true, analytics: !!analytics, marketing: !!marketing, action, savedAt: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (_) {}
    return value;
  };
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "/assets/css/cookie-consent.css";
  document.head.appendChild(style);
  const banner = document.createElement("section");
  banner.className = "mct-cookie-banner";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", "Privacy and cookie notice");
  banner.hidden = true;
  banner.innerHTML = `
    <div>
      <div class="mct-cookie-brand"><img class="mct-cookie-brand-logo" src="/assets/icons/navlog.png" alt="MCT Corporation" width="116" height="34" decoding="async"><span class="mct-cookie-brand-divider" aria-hidden="true"></span><span>Your privacy matters</span></div>
      <p class="mct-cookie-copy">MCT uses essential browser storage and security technologies to support account sign-in and protect forms. Optional analytics and advertising cookies are not currently enabled. Read our policies to learn more.</p>
      <div class="mct-cookie-links"><a href="/legal.html#privacy">Privacy Policy</a><a href="/legal.html#cookies">Cookies &amp; Website Technologies</a></div>
    </div>
    <div class="mct-cookie-actions">
      <button class="mct-cookie-btn mct-cookie-btn-primary" type="button" data-cookie-accept>Accept &amp; Continue</button>
      <button class="mct-cookie-btn" type="button" data-cookie-reject>Reject Optional</button>
      <button class="mct-cookie-btn" type="button" data-cookie-manage>Customize</button>
    </div>`;
  const modal = document.createElement("div");
  modal.className = "mct-cookie-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <section class="mct-cookie-dialog" role="dialog" aria-modal="true" aria-labelledby="mct-cookie-title">
      <div class="mct-cookie-dialog-head"><div><h2 id="mct-cookie-title">Privacy preferences</h2><p>Choose how optional website technologies may be used. Essential technologies remain active so the website, sign-in and security features can work.</p></div><button class="mct-cookie-close" type="button" aria-label="Close preferences" data-cookie-close>×</button></div>
      <div class="mct-cookie-category"><div><strong>Essential</strong><small>Core website operation, account sign-in and security. Always active.</small></div><span class="mct-cookie-always">ALWAYS ON</span></div>
      <div class="mct-cookie-category"><div><strong>Analytics</strong><small>Optional measurement. No analytics service is currently configured on this website.</small></div><label class="mct-cookie-switch"><input type="checkbox" disabled aria-label="Analytics unavailable"><span></span></label></div>
      <div class="mct-cookie-category"><div><strong>Advertising</strong><small>Optional advertising and marketing. No advertising cookies are currently configured.</small></div><label class="mct-cookie-switch"><input type="checkbox" disabled aria-label="Advertising unavailable"><span></span></label></div>
      <div class="mct-cookie-dialog-actions"><button class="mct-cookie-btn" type="button" data-cookie-reject>Reject Optional</button><button class="mct-cookie-btn mct-cookie-btn-primary" type="button" data-cookie-accept>Save Preferences</button></div>
    </section>`;
  document.body.append(banner, modal);
  const openSettings = () => { modal.hidden = false; modal.querySelector("[data-cookie-close]")?.focus(); };
  const closeSettings = () => { modal.hidden = true; };
  const hideBanner = () => { banner.hidden = true; };
  const accept = () => { saveChoice(false, false, "accept"); hideBanner(); closeSettings(); };
  const reject = () => { saveChoice(false, false, "reject_optional"); hideBanner(); closeSettings(); };
  banner.querySelector("[data-cookie-accept]").addEventListener("click", accept);
  banner.querySelector("[data-cookie-reject]").addEventListener("click", reject);
  banner.querySelector("[data-cookie-manage]").addEventListener("click", openSettings);
  modal.querySelector("[data-cookie-accept]").addEventListener("click", accept);
  modal.querySelector("[data-cookie-reject]").addEventListener("click", reject);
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