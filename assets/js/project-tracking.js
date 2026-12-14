import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const signedOut = document.getElementById("trackingSignedOut");
const dashboard = document.getElementById("trackingDashboard");
const emailLabel = document.getElementById("trackingEmail");
const feedback = document.getElementById("trackingFeedback");
const list = document.getElementById("trackingList");
const refresh = document.getElementById("trackingRefresh");
const modal = document.getElementById("trackingModal");
const details = document.getElementById("trackingDetails");
const adminMessage = document.getElementById("trackingAdminMessage");
let activeUser = null;

function message(text, isError = false) {
  feedback.textContent = text;
  feedback.classList.toggle("error", isError);
  feedback.hidden = false;
}

function safeText(value) {
  return value === undefined || value === null || value === "" ? "—" : String(value);
}

function statusClass(status) {
  return String(status || "New").toLowerCase().replace(/[^a-z]+/g, "-");
}

function addDetail(label, value, full = false) {
  const item = document.createElement("div");
  item.className = "tracking-detail" + (full ? " full" : "");
  const title = document.createElement("span");
  title.textContent = label;
  const content = document.createElement("strong");
  content.textContent = safeText(value);
  item.append(title, content);
  details.append(item);
}

function openProject(project) {
  details.replaceChildren();
  document.getElementById("trackingModalTitle").textContent = project.projectName || "Project details";
  addDetail("Project ID", project.projectId);
  addDetail("Project name", project.projectName);
  addDetail("Tracking ID", project.trackingCode);
  addDetail("Current status", project.status);
  addDetail("Payment status", project.paymentStatus === "Paid" ? "Paid" : "Unpaid");
  addDetail("Project type", project.projectType);
  addDetail("Selected package", project.webPackage);
  addDetail("Submitted date", project.createdAt ? new Date(project.createdAt).toLocaleString() : "—");
  addDetail("Contact name", project.yourName);
  addDetail("Contact phone", project.phone);
  addDetail("Project description", project.description, true);
  adminMessage.textContent = project.adminMessage || "No additional update has been added yet.";
  if (!modal.open) modal.showModal();
}

function renderProjects(projects) {
  list.replaceChildren();
  if (!projects.length) {
    message("You have not submitted any projects using this MCT account yet.");
    return;
  }
  feedback.hidden = true;
  projects.forEach(project => {
    const card = document.createElement("article");
    card.className = "tracking-card";
    const info = document.createElement("div");
    const title = document.createElement("h2");
    title.textContent = project.projectName || "Untitled project";
    const meta = document.createElement("div");
    meta.className = "tracking-meta";
    const id = document.createElement("span");
    id.textContent = "Project ID: " + project.projectId;
    const type = document.createElement("span");
    type.textContent = project.projectType || "Project";
    const date = document.createElement("span");
    date.textContent = project.createdAt ? new Date(project.createdAt).toLocaleDateString() : "Date unavailable";
    meta.append(id, type, date);
    const code = document.createElement("div");
    code.className = "tracking-code";
    code.textContent = "Tracking ID: " + safeText(project.trackingCode);
    const status = document.createElement("span");
    status.className = "tracking-status " + statusClass(project.status);
    status.textContent = project.status || "New";
    const payment = document.createElement("span");
    const paymentStatus = project.paymentStatus === "Paid" ? "Paid" : "Unpaid";
    payment.className = "tracking-payment " + (paymentStatus === "Paid" ? "paid" : "unpaid");
    payment.textContent = "Payment: " + paymentStatus;
    info.append(title, meta, code, status, payment);
    const view = document.createElement("button");
    view.type = "button";
    view.className = "tracking-button tracking-view";
    view.textContent = "View details";
    view.addEventListener("click", () => openProject(project));
    card.append(info, view);
    list.append(card);
  });
}

async function loadProjects() {
  if (!activeUser) return;
  refresh.disabled = true;
  refresh.textContent = "Loading…";
  list.replaceChildren();
  message("Loading your projects…");
  try {
    const idToken = await activeUser.getIdToken();
    const response = await fetch("/api/my-projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.error || "Unable to load your projects.");
    renderProjects(Array.isArray(result.projects) ? result.projects : []);
  } catch (error) {
    message(error.message || "Unable to load your projects. Please try again.", true);
  } finally {
    refresh.disabled = false;
    refresh.textContent = "Refresh projects";
  }
}

onAuthStateChanged(auth, user => {
  activeUser = user;
  signedOut.hidden = Boolean(user);
  dashboard.hidden = !user;
  if (!user) {
    list.replaceChildren();
    return;
  }
  emailLabel.textContent = user.email || "MCT account";
  loadProjects();
});

refresh.addEventListener("click", loadProjects);
document.getElementById("trackingClose").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});
