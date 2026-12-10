import { auth } from "./firebase.js";
import { onAuthStateChanged, reload } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

(() => {
  const form = document.getElementById("projectRequestForm");
  if (!form) return;

  const submitButton = form.querySelector(".pu-submit");
  const submitLabel = submitButton.querySelector("span");
  const statusMessage = document.getElementById("submissionMessage");
  const signInNotice = document.getElementById("projectSignInNotice");
  const signInLink = document.getElementById("projectSignInLink");
  let currentUser = null;

  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    signInNotice.hidden = Boolean(user);
    submitButton.disabled = !user;
    submitButton.setAttribute("aria-disabled", String(!user));
    if (signInLink) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      signInLink.href = "/auth/signin.html?next=" + next;
    }
  });
  const typeInput = document.getElementById("projectType");
  const packageInput = document.getElementById("webPackage");
  const packages = document.getElementById("websitePackages");
  const selected = document.getElementById("selectedPackage");
  const selectedName = document.getElementById("selectedPackageName");
  const description = document.getElementById("projectDescription");
  const count = document.getElementById("descriptionCount");
  const originalButtonText = submitButton.firstChild.textContent.trim();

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

  function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("is-error", isError);
    statusMessage.hidden = !message;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage("");

    if (!currentUser) {
      signInNotice.hidden = false;
      showMessage("Please sign in with Google before submitting your project.", true);
      signInLink?.focus();
      return;
    }

    if (!form.reportValidity()) return;
    if (typeInput.value === "Website" && !packageInput.value) {
      showMessage("Please choose a website package before submitting.", true);
      packages.scrollIntoView({ behavior: "smooth", block: "center" });
      const firstPackage = packages.querySelector("[data-package]");
      firstPackage?.focus();
      return;
    }

    const words = description.value.trim().split(/\s+/).length;
    if (words > 200) {
      showMessage("Please keep your project description within 200 words.", true);
      description.focus();
      return;
    }

    const tokenField = form.querySelector('[name="cf-turnstile-response"]');
    const turnstileToken = tokenField ? tokenField.value : "";
    if (!turnstileToken) {
      showMessage("Please complete the security verification before submitting.", true);
      return;
    }

    submitButton.disabled = true;
    submitButton.classList.add("is-loading");
    submitButton.firstChild.textContent = "Submitting your project...";
    submitLabel.textContent = "…";

    let idToken;
    try {
      idToken = await currentUser.getIdToken();
    } catch {
      showMessage("Your sign-in session has expired. Please sign in again.", true);
      submitButton.disabled = !currentUser;
      submitButton.classList.remove("is-loading");
      submitButton.firstChild.textContent = originalButtonText;
      submitLabel.textContent = "↗";
      return;
    }

    const payload = {
      idToken,
      projectName: form.elements.projectName.value.trim(),
      projectType: typeInput.value,
      webPackage: packageInput.value,
      description: description.value.trim(),
      yourName: form.elements.yourName.value.trim(),
      phone: form.elements.phone.value.trim(),
      nic: form.elements.nic.value.trim(),
      turnstileToken
    };

    try {
      const response = await fetch("/api/project-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Your project could not be submitted.");

      showMessage("Your project enquiry was submitted successfully. Your tracking code is " + result.trackingCode + ". Please keep it safe.", false);
      const trackingLink = document.createElement("a");
      trackingLink.href = "/project-tracking/";
      trackingLink.textContent = " View your submitted projects";
      statusMessage.append(trackingLink);
      form.reset();
      typeInput.value = "Website";
      packages.hidden = false;
      document.querySelectorAll("[data-project-type]").forEach((button) => {
        const active = button.dataset.projectType === "Website";
        button.classList.toggle("is-selected", active);
        button.setAttribute("aria-pressed", String(active));
      });
      clearPackage();
      count.textContent = "0 / 200 words";
      count.classList.remove("is-over-limit");
      if (window.turnstile) window.turnstile.reset();
    } catch (error) {
      showMessage(error.message || "Something went wrong. Please try again.", true);
      if (window.turnstile) window.turnstile.reset();
    } finally {
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      submitButton.firstChild.textContent = originalButtonText;
      submitLabel.textContent = "↗";
    }
  });
})();
