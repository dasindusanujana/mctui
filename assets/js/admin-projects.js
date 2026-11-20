import { auth, db } from "./firebase.js";
import {
  signInWithEmailAndPassword, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  collection, doc, getDoc, getDocs, orderBy, query, updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const loginPanel = document.getElementById("adminLoginPanel");
const dashboard = document.getElementById("adminProjectsDashboard");
const loginForm = document.getElementById("adminLoginForm");
const loginError = document.getElementById("adminLoginError");
const accessMessage = document.getElementById("adminAccessMessage");
const projectsBody = document.getElementById("projectsTableBody");
const projectsCount = document.getElementById("projectsCount");
const refreshButton = document.getElementById("refreshProjects");
const logoutButton = document.getElementById("adminLogout");
const filter = document.getElementById("projectStatusFilter");
const search = document.getElementById("projectSearch");
let allProjects = [];
let currentRole = "";
let selectedProject = null;
const projectModal = document.getElementById("projectModal");
const projectDetails = document.getElementById("projectDetails");
const modalStatus = document.getElementById("modalProjectStatus");
const modalMessage = document.getElementById("modalAdminMessage");
const modalCustomerEmail = document.getElementById("modalCustomerEmail");
const modalError = document.getElementById("projectModalError");
const saveProjectButton = document.getElementById("saveProjectUpdate");
const deleteProjectButton = document.getElementById("deleteProject");

function showError(element, message) {
  element.textContent = message;
  element.hidden = !message;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function cell(text, className) {
  const td = document.createElement("td");
  td.textContent = text || "—";
  if (className) td.className = className;
  return td;
}

function renderProjects() {
  const statusFilter = filter.value;
  const term = search.value.trim().toLowerCase();
  const filtered = allProjects.filter(project => {
    const matchesStatus = !statusFilter || project.status === statusFilter;
    const haystack = [project.projectName, project.yourName, project.phone, project.userEmail, project.trackingCode, project.projectType].join(" ").toLowerCase();
    return matchesStatus && haystack.includes(term);
  });
  projectsBody.replaceChildren();
  projectsCount.textContent = filtered.length + " project" + (filtered.length === 1 ? "" : "s");
  if (!filtered.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.className = "admin-empty";
    td.textContent = allProjects.length ? "No projects match your search." : "No project enquiries have been submitted yet.";
    tr.append(td);
    projectsBody.append(tr);
    return;
  }

  filtered.forEach(project => {
    const tr = document.createElement("tr");
    tr.append(cell(project.projectName, "admin-project-name"));
    tr.append(cell(project.yourName));
    tr.append(cell(project.projectType + (project.webPackage ? " · " + project.webPackage : "")));
    tr.append(cell(project.phone));
    tr.append(cell(project.userEmail));
    tr.append(cell(project.trackingCode));
    tr.append(cell(formatDate(project.createdAt)));
    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "admin-status status-" + project.status.toLowerCase().replace(/[^a-z]+/g, "-");
    status.textContent = project.status;
    statusCell.append(status);
    tr.append(statusCell);
    tr.className = "admin-project-row";
    tr.tabIndex = 0;
    tr.setAttribute("role", "button");
    tr.setAttribute("aria-label", "View project " + project.projectName);
    tr.addEventListener("click", () => openProjectModal(project));
    tr.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProjectModal(project);
      }
    });
    projectsBody.append(tr);
  });
}

function addDetail(label, value) {
  const item = document.createElement("div");
  item.className = "project-detail-item";
  const term = document.createElement("span");
  term.textContent = label;
  const description = document.createElement("strong");
  description.textContent = value === undefined || value === null || value === "" ? "—" : String(value);
  item.append(term, description);
  projectDetails.append(item);
}

function openProjectModal(project) {
  selectedProject = project;
  showError(modalError, "");
  projectDetails.replaceChildren();
  addDetail("Project name", project.projectName);
  addDetail("Customer name", project.yourName);
  addDetail("Project type", project.projectType);
  addDetail("Selected package", project.webPackage);
  addDetail("Phone", project.phone);
  addDetail("NIC", project.nic);
  addDetail("Original submitted email", project.submittedEmail || project.userEmail);
  addDetail("Firebase account UID", project.userId);
  addDetail("Tracking code", project.trackingCode);
  addDetail("Submitted", formatDate(project.createdAt));
  addDetail("Project description", project.description);
  modalCustomerEmail.value = project.userEmail || "";
  modalCustomerEmail.disabled = currentRole !== "main";
  modalStatus.value = project.status || "New";
  modalMessage.value = project.adminMessage || "";
  const canEdit = currentRole === "main";
  modalStatus.disabled = !canEdit;
  modalMessage.disabled = !canEdit;
  saveProjectButton.hidden = !canEdit;
  deleteProjectButton.hidden = currentRole !== "main";
  document.getElementById("projectModalSaveNote").textContent = canEdit
    ? "Changes will be visible to the customer on the tracking page."
    : "View-only access";
  if (!projectModal.open) projectModal.showModal();
}

document.getElementById("closeProjectModal").addEventListener("click", () => projectModal.close());
projectModal.addEventListener("click", event => {
  if (event.target === projectModal) projectModal.close();
});

saveProjectButton.addEventListener("click", async () => {
  if (!selectedProject || currentRole !== "main") return;
  if (!modalCustomerEmail.reportValidity()) return;
  saveProjectButton.disabled = true;
  saveProjectButton.textContent = "Saving…";
  showError(modalError, "");
  try {
    const nextStatus = modalStatus.value;
    const nextMessage = modalMessage.value.trim();
    const nextEmail = modalCustomerEmail.value.trim().toLowerCase();
    await updateDoc(doc(db, "projects", selectedProject.id), {
      userEmail: nextEmail,
      status: nextStatus,
      adminMessage: nextMessage
    });
    selectedProject.userEmail = nextEmail;
    selectedProject.status = nextStatus;
    selectedProject.adminMessage = nextMessage;
    renderProjects();
    document.getElementById("projectModalSaveNote").textContent = "Updates saved successfully.";
  } catch {
    showError(modalError, "Could not save updates. Check Firestore rules and try again.");
  } finally {
    saveProjectButton.disabled = false;
    saveProjectButton.textContent = "Save updates";
  }
});

deleteProjectButton.addEventListener("click", async () => {
  if (!selectedProject || currentRole !== "main") return;
  const confirmed = window.confirm("Permanently delete this project and its tracking record? This cannot be undone.");
  if (!confirmed) return;
  deleteProjectButton.disabled = true;
  deleteProjectButton.textContent = "Deleting…";
  showError(modalError, "");
  try {
    const idToken = await auth.currentUser.getIdToken();
    const response = await fetch("/api/admin-delete-project", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, projectId: selectedProject.id })
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.error || "Could not delete this project.");
    allProjects = allProjects.filter(project => project.id !== selectedProject.id);
    selectedProject = null;
    projectModal.close();
    renderProjects();
  } catch (error) {
    showError(modalError, error.message || "Could not delete this project. Please try again.");
  } finally {
    deleteProjectButton.disabled = false;
    deleteProjectButton.textContent = "Delete project";
  }
});

async function loadProjects() {
  refreshButton.disabled = true;
  refreshButton.textContent = "Loading…";
  showError(accessMessage, "");
  try {
    const snapshot = await getDocs(query(collection(db, "projects"), orderBy("createdAt", "desc")));
    allProjects = snapshot.docs.map(item => ({ id: item.id, ...item.data(), status: item.data().status || "New" }));
    renderProjects();
  } catch (error) {
    showError(accessMessage, error.code === "permission-denied"
      ? "Firestore denied access. Confirm this account is the active Main Admin and that the published rules allow its UID."
      : "Unable to load project enquiries. Please refresh and try again.");
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh";
  }
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  showError(loginError, "");
  const button = loginForm.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "Signing in…";
  try {
    await signInWithEmailAndPassword(auth, loginForm.elements.email.value.trim(), loginForm.elements.password.value);
  } catch {
    showError(loginError, "Sign-in failed. Check your email and password.");
  } finally {
    button.disabled = false;
    button.textContent = "Sign in";
  }
});

onAuthStateChanged(auth, async user => {
  if (!user) {
    loginPanel.hidden = false;
    dashboard.hidden = true;
    return;
  }
  try {
    const adminSnapshot = await getDoc(doc(db, "admins", user.uid));
    const adminData = adminSnapshot.exists() ? adminSnapshot.data() : null;
    if (!adminData || adminData.active !== true || !["main", "limited"].includes(adminData.role)) {
      await signOut(auth);
      loginPanel.hidden = false;
      dashboard.hidden = true;
      showError(loginError, "This account does not have active MCT administrator access.");
      return;
    }
    currentRole = adminData.role;
    loginPanel.hidden = true;
    dashboard.hidden = false;
    document.getElementById("adminWelcome").textContent = "Signed in as " + (adminData.name || "MCT Admin");
    document.getElementById("adminRole").textContent = currentRole === "main" ? "MAIN ADMIN" : "LIMITED ADMIN · VIEW ONLY";
    await loadProjects();
  } catch {
    await signOut(auth);
    loginPanel.hidden = false;
    dashboard.hidden = true;
    showError(loginError, "Could not verify administrator access. Please check Firestore rules.");
  }
});

logoutButton.addEventListener("click", () => signOut(auth));
refreshButton.addEventListener("click", loadProjects);
filter.addEventListener("change", renderProjects);
search.addEventListener("input", renderProjects);
