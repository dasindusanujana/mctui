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
  const policyAgreement = document.getElementById("projectPolicyAgreement");
  const policyError = document.getElementById("policyAgreementError");
  let currentUser = null;

  function updateAccountAccess(user) {
    currentUser = user;
    const canSubmit = Boolean(user && user.emailVerified);
    signInNotice.hidden = canSubmit;
    if (signInNotice && user && !user.emailVerified) {
      signInNotice.replaceChildren(document.createTextNode("Email verification is required before submitting. Verify the link sent to " + (user.email || "your email address") + ", then sign in again. "));
      const link = document.createElement("a");
      link.href = "/auth/signin.html?next=%2Fproject-unit%2F";
      link.textContent = "Return to sign in";
      signInNotice.append(link);
    } else if (signInNotice && !user) {
      signInNotice.replaceChildren(document.createTextNode("Project submission requires a signed-in, email-verified MCT account. "));
      const link = document.createElement("a");
      link.id = "projectSignInLink";
      link.href = "/auth/signin.html?next=%2Fproject-unit%2F";
      link.textContent = "Sign in with Google or verified email";
      signInNotice.append(link, document.createTextNode("."));
    }
    const canProceed = canSubmit && policyAgreement.checked;
    submitButton.disabled = !canProceed;
    submitButton.setAttribute("aria-disabled", String(!canProceed));
    if (signInLink) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      signInLink.href = "/auth/signin.html?next=" + next;
    }
  }

  policyAgreement.addEventListener("change", () => {
    policyError.hidden = policyAgreement.checked;
    submitButton.disabled = !(currentUser && currentUser.emailVerified && policyAgreement.checked);
    submitButton.setAttribute("aria-disabled", String(submitButton.disabled));
  });

  onAuthStateChanged(auth, updateAccountAccess);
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
    if (!policyAgreement.checked) {
      policyError.hidden = false;
      policyAgreement.focus();
      showMessage("Please read and accept the MCT policies before submitting.", true);
      return;
    }
    policyError.hidden = true;

    if (!currentUser) {
      signInNotice.hidden = false;
      showMessage("Please sign in to your MCT account before submitting your project.", true);
      signInLink?.focus();
      return;
    }

    try {
      await reload(currentUser);
      currentUser = auth.currentUser || currentUser;
    } catch {
      showMessage("Your sign-in session could not be refreshed. Please sign in again.", true);
      return;
    }
    if (!currentUser.emailVerified) {
      updateAccountAccess(currentUser);
      showMessage("Email verification is mandatory. Verify the email linked to your MCT account, then sign in again.", true);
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

      statusMessage.replaceChildren();
      statusMessage.className = "pu-submission-message pu-success-card";
      statusMessage.hidden = false;

      const successIcon = document.createElement("span");
      successIcon.className = "pu-success-icon";
      successIcon.setAttribute("aria-hidden", "true");
      successIcon.textContent = "✓";

      const successHeading = document.createElement("h3");
      successHeading.className = "pu-success-heading";
      successHeading.textContent = "Project enquiry submitted";

      const successIntro = document.createElement("p");
      successIntro.className = "pu-success-intro";
      successIntro.textContent = "Thank you for choosing MCT Corporation. Your enquiry has been received successfully.";

      const codeLabel = document.createElement("span");
      codeLabel.className = "pu-tracking-label";
      codeLabel.textContent = "YOUR TRACKING CODE";

      const codeValue = document.createElement("strong");
      codeValue.className = "pu-tracking-code";
      codeValue.textContent = result.trackingCode;

      const codeHint = document.createElement("p");
      codeHint.className = "pu-tracking-hint";
      codeHint.textContent = "Keep this code safe. You will need it to identify and track your enquiry.";

      const callNotice = document.createElement("div");
      callNotice.className = "pu-call-required";
      callNotice.setAttribute("role", "alert");

      const callNoticeTitle = document.createElement("strong");
      callNoticeTitle.textContent = "ACTION REQUIRED — PLEASE CALL MCT";

      const callNoticeCopy = document.createElement("p");
      callNoticeCopy.textContent = "A phone call is mandatory to confirm your enquiry and discuss the next steps. Please call MCT on 074 189 2540. Your project cannot proceed until you contact our team.";

      callNotice.append(callNoticeTitle, callNoticeCopy);

      const callTitle = document.createElement("h4");
      callTitle.className = "pu-call-title";
      callTitle.textContent = "Contact our team";

      const callCopy = document.createElement("p");
      callCopy.className = "pu-call-copy";
      callCopy.textContent = "Call MCT directly using the button below.";

      const actions = document.createElement("div");
      actions.className = "pu-success-actions";

      const callButton = document.createElement("a");
      callButton.className = "pu-success-button pu-call-button";
      callButton.href = "tel:+94741892540";
      callButton.innerHTML = '<span>Call MCT</span><span aria-hidden="true">↗</span>';

      const trackingButton = document.createElement("a");
      trackingButton.className = "pu-success-button pu-tracking-button";
      trackingButton.href = "/project-tracking/";
      trackingButton.innerHTML = '<span>Track my enquiry</span><span aria-hidden="true">→</span>';

      actions.append(callButton, trackingButton);
      statusMessage.append(successIcon, successHeading, successIntro, codeLabel, codeValue, codeHint, callNotice, callTitle, callCopy, actions);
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
      submitButton.disabled = !(currentUser && currentUser.emailVerified && policyAgreement.checked);
      submitButton.setAttribute("aria-disabled", String(submitButton.disabled));
      submitButton.classList.remove("is-loading");
      submitButton.firstChild.textContent = originalButtonText;
      submitLabel.textContent = "↗";
    }
  });
})();
