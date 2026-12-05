import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const MAIN_ADMIN_UID = "ivseDNipF4QrFEt39VlSuK8oFps2";
const status = document.getElementById("cookieAdminStatus");
const content = document.getElementById("cookieAdminContent");
const form = document.getElementById("cookieSettingsForm");
const versionInput = document.getElementById("cookieNextVersion");
const titleInput = document.getElementById("cookieBannerTitle");
const messageInput = document.getElementById("cookieBannerMessage");
const publishButton = document.getElementById("cookiePublishButton");
const feedback = document.getElementById("cookieSettingsFeedback");
let currentUser = null;
let currentVersion = 2;
function showFeedback(message, isError = true) {
  feedback.textContent = message;
  feedback.hidden = !message;
  feedback.classList.toggle("is-success", !isError);
}
function render(settings) {
  currentVersion = Number(settings.version) || 2;
  document.getElementById("cookieCurrentVersion").textContent = "V" + currentVersion;
  versionInput.value = String(currentVersion + 1);
  titleInput.value = settings.title || "Your privacy matters";
  messageInput.value = settings.message || "";
  document.getElementById("cookieUpdatedAt").textContent = settings.updatedAt
    ? "Last published " + new Date(settings.updatedAt).toLocaleString()
    : "Default settings · not yet customised";
}
async function loadSettings() {
  const response = await fetch("/api/admin-cookie-consent", { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load current banner settings.");
  render(await response.json());
}
onAuthStateChanged(auth, async user => {
  content.hidden = true;
  status.hidden = false;
  if (!user) {
    location.replace("/auth/signin.html?next=%2Fadmin%2Fcookie-consent.html");
    return;
  }
  try {
    const snapshot = await getDoc(doc(db, "admins", user.uid));
    const admin = snapshot.exists() ? snapshot.data() : null;
    if (user.uid !== MAIN_ADMIN_UID || !admin || admin.active !== true || admin.role !== "main") {
      status.textContent = "Access denied. This section is restricted to the active Main Admin.";
      return;
    }
    currentUser = user;
    status.hidden = true;
    content.hidden = false;
    await loadSettings();
  } catch (error) {
    console.error("MCT cookie settings access:", error);
    status.textContent = "Unable to verify Main Admin access or load settings. Please try again.";
  }
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser || currentUser.uid !== MAIN_ADMIN_UID) return;
  const version = Number(versionInput.value);
  const title = titleInput.value.trim();
  const message = messageInput.value.trim();
  if (!Number.isSafeInteger(version) || version <= currentVersion) {
    showFeedback("The new version must be higher than the currently published version.");
    versionInput.focus();
    return;
  }
  if (!title || !message) {
    showFeedback("Enter both the banner heading and message.");
    return;
  }
  publishButton.disabled = true;
  publishButton.textContent = "Publishing…";
  showFeedback("");
  try {
    const idToken = await currentUser.getIdToken();
    const response = await fetch("/api/admin-cookie-consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, version, title, message })
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.error || "Unable to publish settings.");
    render(result.settings);
    showFeedback("V" + version + " is now published. Visitors with an older choice will see the banner again.", false);
  } catch (error) {
    showFeedback(error.message || "Unable to publish the new version.");
  } finally {
    publishButton.disabled = false;
    publishButton.textContent = "Publish new version";
  }
});
