import { auth } from "./firebase.js";
import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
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
const provider = new GoogleAuthProvider();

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
