import { auth } from "./firebase.js";
import {
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
  deleteUser,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const signInButton = document.getElementById("googleSignIn");
const signedOutPanel = document.getElementById("authSignedOut");
const signedInPanel = document.getElementById("authSignedIn");
const feedback = document.getElementById("authFeedback");
const errorModal = document.getElementById("authErrorModal");
const errorMessage = document.getElementById("authErrorMessage");
const errorClose = document.getElementById("authErrorClose");
const userName = document.getElementById("authUserName");
const userEmail = document.getElementById("authUserEmail");
const avatar = document.getElementById("authAvatar");
const continueButton = document.getElementById("authContinue");
const signOutButton = document.getElementById("authSignOut");
const provider = new GoogleAuthProvider();
const emailForm = document.getElementById("emailAuthForm");
const emailSubmit = document.getElementById("emailAuthSubmit");
const passwordInput = document.getElementById("authPassword");
const passwordToggle = document.getElementById("authPasswordToggle");
const modeToggle = document.getElementById("authModeToggle");
const authTitle = document.getElementById("authTitle");
const resetPasswordButton = document.getElementById("authResetPassword");
const verifyModal = document.getElementById("authVerifyModal");
const verifyEmail = document.getElementById("authVerifyEmail");
const verifyClose = document.getElementById("authVerifyClose");
const termsModal = document.getElementById("authTermsModal");
const termsAccepted = document.getElementById("authTermsAccepted");
const termsAcceptButton = document.getElementById("authTermsAccept");
const termsCancelButton = document.getElementById("authTermsCancel");
const termsError = document.getElementById("authTermsError");
let pendingTermsAction = null;
let pendingTermsCancel = null;
let isCreateMode = false;

provider.setCustomParameters({ prompt: "select_account" });

function showFeedback(message, success = false) {
  const text = String(message || "");
  feedback.textContent = "";
  feedback.classList.toggle("is-success", success);

  if (text && !success) {
    if (errorMessage) errorMessage.textContent = text;
    if (errorModal && !errorModal.open) errorModal.showModal();
    return;
  }

  if (text && success) feedback.textContent = text;
}

passwordToggle?.addEventListener("click", () => {
  if (!passwordInput) return;
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  passwordToggle.setAttribute("aria-pressed", String(show));
  passwordToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
  passwordToggle.title = show ? "Hide password" : "Show password";
});

errorClose?.addEventListener("click", () => errorModal?.close());
errorModal?.addEventListener("click", (event) => {
  if (event.target === errorModal) errorModal.close();
});

function getSafeNextPath() {
  const requested = new URLSearchParams(window.location.search).get("next");
  if (!requested || !requested.startsWith("/") || requested.startsWith("//")) return "";
  try {
    const target = new URL(requested, window.location.origin);
    return target.origin === window.location.origin ? target.href : "";
  } catch {
    return "";
  }
}

async function runGoogleSignIn() {
  signInButton.disabled = true;
  signInButton.querySelector("span").textContent = "Connecting to Google…";
  showFeedback("");
  try {
    const credential = await signInWithPopup(auth, provider);
    if (getAdditionalUserInfo(credential)?.isNewUser) {
      openTermsDialog(
        () => showFeedback("Google account created successfully.", true),
        async () => {
          try {
            await deleteUser(credential.user);
          } finally {
            await signOut(auth);
          }
        }
      );
      return;
    }
    showFeedback("Google authentication successful.", true);
  } catch (error) {
    console.error("MCT Google sign-in:", error);
    const messages = {
      "auth/popup-closed-by-user": "The Google sign-in window was closed before completion.",
      "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
      "auth/unauthorized-domain": "This website domain is not authorised for sign-in.",
      "auth/operation-not-allowed": "Google sign-in is not enabled for this website."
    };
    showFeedback(messages[error.code] || "Unable to sign in with Google. Please try again.");
  } finally {
    signInButton.disabled = false;
    signInButton.querySelector("span").textContent = "Continue with Google";
  }
}

function openTermsDialog(action, onCancel = null) {
  pendingTermsAction = action;
  pendingTermsCancel = onCancel;
  if (termsAccepted) termsAccepted.checked = false;
  if (termsError) termsError.textContent = "";
  termsModal?.showModal();
}

signInButton?.addEventListener("click", runGoogleSignIn);

termsCancelButton?.addEventListener("click", async () => {
  const cancel = pendingTermsCancel;
  pendingTermsAction = null;
  pendingTermsCancel = null;
  termsModal?.close();
  if (cancel) {
    try {
      await cancel();
    } catch (error) {
      console.error("MCT Google account cancellation:", error);
      showFeedback("Unable to cancel the new Google account. Please contact support.");
    }
  }
});

termsAcceptButton?.addEventListener("click", async () => {
  if (!termsAccepted?.checked) {
    if (termsError) termsError.textContent = "";
    showFeedback("Please tick the box to accept before continuing.");
    termsAccepted?.focus();
    return;
  }
  const action = pendingTermsAction;
  pendingTermsAction = null;
  pendingTermsCancel = null;
  termsModal?.close();
  if (action) await action();
});

termsModal?.addEventListener("click", (event) => {
  if (event.target === termsModal) {
    termsCancelButton?.click();
  }
});


async function runEmailAuthentication(email, password, createMode) {
  emailSubmit.disabled = true;
  emailSubmit.textContent = createMode ? "Creating account…" : "Signing in…";
  showFeedback("");
  try {
    if (createMode) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(credential.user);
      await signOut(auth);
      if (verifyEmail) verifyEmail.textContent = email;
      verifyModal?.showModal();
      showFeedback("");
    } else {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      if (!credential.user.emailVerified) {
        await signOut(auth);
        showFeedback("Please verify your email address using the link we sent before signing in.");
        return;
      }
      showFeedback("Email sign-in successful.", true);
    }
  } catch (error) {
    console.error("MCT email authentication:", error);
    const messages = {
      "auth/email-already-in-use": "This email already has an account. Please sign in instead.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/invalid-credential": "Email or password is incorrect.",
      "auth/user-not-found": "No account was found for this email. Create an account first.",
      "auth/wrong-password": "The password is incorrect.",
      "auth/weak-password": "Choose a stronger password with at least 6 characters.",
      "auth/too-many-requests": "Too many attempts. Please wait and try again.",
      "auth/operation-not-allowed": "Email and password sign-in is not enabled for this website."
    };
    showFeedback(messages[error.code] || "Unable to authenticate. Please try again.");
  } finally {
    emailSubmit.disabled = false;
    emailSubmit.textContent = isCreateMode ? "Sign up" : "Sign in with Email";
  }
}

emailForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailForm.elements.email.value.trim();
  const password = emailForm.elements.password.value;
  if (!email || password.length < 6) {
    showFeedback("Enter a valid email and a password with at least 6 characters.");
    return;
  }
  if (isCreateMode) {
    openTermsDialog(() => runEmailAuthentication(email, password, true));
    return;
  }
  await runEmailAuthentication(email, password, false);
});

verifyClose?.addEventListener("click", () => {
  verifyModal?.close();

  // After account creation, return the page to the sign-in state.
  isCreateMode = false;
  if (authTitle) authTitle.textContent = "Sign in to your account";
  if (emailSubmit) emailSubmit.textContent = "Sign in with Email";
  if (emailForm?.elements.password) {
    emailForm.elements.password.autocomplete = "current-password";
  }
  if (modeToggle) modeToggle.textContent = "Sign up";
  if (resetPasswordButton) resetPasswordButton.hidden = false;
  if (termsAccepted) termsAccepted.checked = false;
  showFeedback("Your account is created. Verify your email, then sign in here.", true);
});
verifyModal?.addEventListener("click", (event) => {
  if (event.target === verifyModal) verifyModal.close();
});

modeToggle?.addEventListener("click", () => {
  isCreateMode = !isCreateMode;
  emailSubmit.textContent = isCreateMode ? "Create MCT Account" : "Sign in with Email";
  emailForm.elements.password.autocomplete = isCreateMode ? "new-password" : "current-password";
  modeToggle.textContent = isCreateMode ? "Already have an account? Sign in" : "Sign up";
  if (authTitle) authTitle.textContent = isCreateMode ? "Sign up" : "Sign in to your account";
  resetPasswordButton.hidden = isCreateMode;
  if (termsAccepted) termsAccepted.checked = false;
  showFeedback("");
});

resetPasswordButton?.addEventListener("click", async () => {
  const email = emailForm.elements.email.value.trim();
  if (!email) {
    showFeedback("Enter your email address first, then choose Forgot password.");
    emailForm.elements.email.focus();
    return;
  }
  resetPasswordButton.disabled = true;
  try {
    await sendPasswordResetEmail(auth, email);
    showFeedback("If an account exists for this email, a password reset email has been sent.", true);
  } catch (error) {
    console.error("MCT password reset:", error);
    showFeedback(error.code === "auth/invalid-email" ? "Please enter a valid email address." : "Unable to send the reset email. Please try again.");
  } finally {
    resetPasswordButton.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  if (!user) {
    signedOutPanel.hidden = false;
    signedInPanel.hidden = true;
    return;
  }
  signedOutPanel.hidden = true;
  signedInPanel.hidden = false;
  userName.textContent = user.displayName || "MCT Member";
  userEmail.textContent = user.email || "";
  avatar.textContent = (user.displayName || user.email || "M").trim().charAt(0).toUpperCase();
  // Only show Continue when the sign-in flow supplied a safe destination.
  if (continueButton) continueButton.hidden = !getSafeNextPath();
  showFeedback("You are securely signed in.", true);
});

continueButton?.addEventListener("click", () => {
  const next = getSafeNextPath();
  if (next) window.location.assign(next);
  else showFeedback("You can now continue using your MCT account.", true);
});

signOutButton?.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    await signOut(auth);
    showFeedback("You have signed out successfully.", true);
  } catch (error) {
    console.error("MCT sign-out:", error);
    showFeedback("Unable to sign out. Please try again.");
  } finally {
    signOutButton.disabled = false;
  }
});
