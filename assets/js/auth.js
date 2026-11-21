import { auth } from "./firebase.js";
import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  reload
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const signInButton = document.getElementById("googleSignIn");
const signedOutPanel = document.getElementById("authSignedOut");
const signedInPanel = document.getElementById("authSignedIn");
const feedback = document.getElementById("authFeedback");
const userName = document.getElementById("authUserName");
const userEmail = document.getElementById("authUserEmail");
const avatar = document.getElementById("authAvatar");
const continueButton = document.getElementById("authContinue");
const signOutButton = document.getElementById("authSignOut");
const verifyEmailButton = document.getElementById("authVerifyEmail");
const refreshVerificationButton = document.getElementById("authRefreshVerification");
const provider = new GoogleAuthProvider();
const emailForm = document.getElementById("emailAuthForm");
const emailSubmit = document.getElementById("emailAuthSubmit");
const modeToggle = document.getElementById("authModeToggle");
const resetPasswordButton = document.getElementById("authResetPassword");
let isCreateMode = false;

provider.setCustomParameters({ prompt: "select_account" });

function showFeedback(message, success = false) {
  feedback.textContent = message;
  feedback.classList.toggle("is-success", success);
}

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

signInButton?.addEventListener("click", async () => {
  signInButton.disabled = true;
  signInButton.querySelector("span").textContent = "Connecting to Google…";
  showFeedback("");
  try {
    await signInWithPopup(auth, provider);
    showFeedback("Google authentication successful.", true);
  } catch (error) {
    console.error("MCT Google sign-in:", error);
    const messages = {
      "auth/popup-closed-by-user": "The Google sign-in window was closed before completion.",
      "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
      "auth/unauthorized-domain": "This website domain is not authorised in Firebase Authentication.",
      "auth/operation-not-allowed": "Google sign-in is not enabled in Firebase Authentication."
    };
    showFeedback(messages[error.code] || "Unable to sign in with Google. Please try again.");
  } finally {
    signInButton.disabled = false;
    signInButton.querySelector("span").textContent = "Continue with Google";
  }
});


emailForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailForm.elements.email.value.trim();
  const password = emailForm.elements.password.value;
  if (!email || password.length < 6) {
    showFeedback("Enter a valid email and a password with at least 6 characters.");
    return;
  }
  emailSubmit.disabled = true;
  emailSubmit.textContent = isCreateMode ? "Creating account…" : "Signing in…";
  showFeedback("");
  try {
    if (isCreateMode) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(credential.user);
      showFeedback("Your account is created. Please check your inbox and verify your email before using Project Tracking.", true);
    } else {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      showFeedback(credential.user.emailVerified ? "Email sign-in successful." : "You are signed in, but your email is not verified yet. Verify it to access Project Tracking.");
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
      "auth/operation-not-allowed": "Email and password sign-in is not enabled in Firebase."
    };
    showFeedback(messages[error.code] || "Unable to authenticate. Please try again.");
  } finally {
    emailSubmit.disabled = false;
    emailSubmit.textContent = isCreateMode ? "Create MCT Account" : "Sign in with Email";
  }
});

modeToggle?.addEventListener("click", () => {
  isCreateMode = !isCreateMode;
  emailSubmit.textContent = isCreateMode ? "Create MCT Account" : "Sign in with Email";
  emailForm.elements.password.autocomplete = isCreateMode ? "new-password" : "current-password";
  modeToggle.textContent = isCreateMode ? "Already have an account? Sign in" : "Create a new account";
  resetPasswordButton.hidden = isCreateMode;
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
  const verified = user.emailVerified || user.providerData.some((item) => item.providerId === "google.com");
  if (verifyEmailButton) verifyEmailButton.hidden = verified;
  if (refreshVerificationButton) refreshVerificationButton.hidden = verified;
  if (!verified) showFeedback("Please verify your email to access Project Tracking.");
  else showFeedback("You are securely signed in.", true);
});

verifyEmailButton?.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return;
  verifyEmailButton.disabled = true;
  try {
    await sendEmailVerification(user);
    showFeedback("A new verification email has been sent. Please check your inbox and spam folder.", true);
  } catch (error) {
    console.error("MCT email verification:", error);
    showFeedback(error.code === "auth/too-many-requests" ? "Please wait before requesting another verification email." : "Unable to send the verification email. Please try again.");
  } finally { verifyEmailButton.disabled = false; }
});

refreshVerificationButton?.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return;
  refreshVerificationButton.disabled = true;
  try {
    await reload(user);
    const verified = auth.currentUser?.emailVerified === true;
    if (verified) {
      if (verifyEmailButton) verifyEmailButton.hidden = true;
      refreshVerificationButton.hidden = true;
      showFeedback("Your email is verified. Project Tracking is now available.", true);
    } else showFeedback("Email verification has not been detected yet. Open the verification link in your inbox, then try again.");
  } catch (error) {
    console.error("MCT verification refresh:", error);
    showFeedback("Could not refresh your verification status. Please try again.");
  } finally { refreshVerificationButton.disabled = false; }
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
