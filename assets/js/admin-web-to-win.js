import { auth, db } from "./firebase.js";
import { getIdToken, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { collection, doc, getDoc, getDocs, orderBy, query } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const MAIN_ADMIN_UID = "ivseDNipF4QrFEt39VlSuK8oFps2";
const status = document.getElementById("wtwAdminStatus");
const contentPanel = document.getElementById("wtwAdminContent");
const rows = document.getElementById("wtwRows");
const count = document.getElementById("wtwCount");
const search = document.getElementById("wtwSearch");
const filter = document.getElementById("wtwStatusFilter");
const refresh = document.getElementById("wtwRefresh");
let records = [];

function cell(value) {
  const td = document.createElement("td");
  td.textContent = value == null || value === "" ? "—" : String(value);
  return td;
}

function formatDate(value) {
  if (!value) return "—";
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function render() {
  const term = search.value.trim().toLowerCase();
  const selected = filter.value;
  const found = records.filter(item =>
    (!selected || item.status === selected) &&
    [item.fullName, item.nic, item.phoneNumber, item.whatsappNumber, item.websiteUrl].join(" ").toLowerCase().includes(term)
  );
  rows.replaceChildren();
  count.textContent = found.length + " entr" + (found.length === 1 ? "y" : "ies");
  if (!found.length) {
    const tr = document.createElement("tr");
    const td = cell(records.length ? "No enquiries match your search." : "No website conversion enquiries have been submitted yet.");
    td.colSpan = 8;
    td.className = "admin-empty";
    tr.append(td);
    rows.append(tr);
    return;
  }
  found.forEach(item => {
    const tr = document.createElement("tr");
    tr.append(cell(item.fullName), cell(item.nic), cell(item.phoneNumber), cell(item.whatsappNumber));
    const website = cell("");
    if (item.websiteUrl) {
      const link = document.createElement("a");
      link.href = item.websiteUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.websiteUrl;
      website.append(link);
    }
    tr.append(website, cell(formatDate(item.createdAt)));
    const statusCell = cell("");
    const badge = document.createElement("span");
    const currentStatus = item.status || "New";
    badge.className = "wtw-admin-status status-" + String(currentStatus).toLowerCase();
    badge.textContent = currentStatus;
    statusCell.append(badge);
    tr.append(statusCell);
    const actionCell = cell("");
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "wtw-delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", "Delete request from " + (item.fullName || "unknown sender"));
    deleteButton.addEventListener("click", () => deleteRequest(item));
    actionCell.append(deleteButton);
    tr.append(actionCell);
    rows.append(tr);
  });
}

async function deleteRequest(item) {
  if (!item?.id) return;
  const confirmed = window.confirm("Delete this Web-to-Windows request from " + (item.fullName || "this sender") + "? This cannot be undone.");
  if (!confirmed) return;
  const button = [...rows.querySelectorAll("button")].find(candidate => candidate.getAttribute("aria-label") === "Delete request from " + (item.fullName || "unknown sender"));
  if (button) { button.disabled = true; button.textContent = "Deleting…"; }
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Please sign in again.");
    const token = await getIdToken(user, true);
    const response = await fetch("/api/web-to-win", {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success !== true) throw new Error(result.error || "Unable to delete this request.");
    records = records.filter(record => record.id !== item.id);
    render();
  } catch (error) {
    console.error("Web-to-Windows request deletion failed:", error);
    window.alert(error.message || "Unable to delete this request. Please try again.");
    if (button) { button.disabled = false; button.textContent = "Delete"; }
  }
}

async function load() {
  refresh.disabled = true;
  refresh.textContent = "Loading…";
  try {
    const snapshot = await getDocs(query(collection(db, "webToWinRequests"), orderBy("createdAt", "desc")));
    records = snapshot.docs.map(item => ({ id: item.id, ...item.data(), status: item.data().status || "New" }));
    render();
  } catch (error) {
    console.error("Web-to-Windows enquiries load failed:", error);
    rows.replaceChildren();
    const tr = document.createElement("tr");
    const td = cell(error.code === "permission-denied"
      ? "Firestore denied access. Confirm this account is the active Main Admin and the rules allow it to read webToWinRequests."
      : "Unable to load website conversion enquiries. Please refresh and try again.");
    td.colSpan = 7;
    td.className = "admin-empty";
    tr.append(td);
    rows.append(tr);
    count.textContent = "Unavailable";
  } finally {
    refresh.disabled = false;
    refresh.textContent = "Refresh";
  }
}

onAuthStateChanged(auth, async user => {
  contentPanel.hidden = true;
  status.hidden = false;
  if (!user) {
    location.replace("/auth/signin.html?next=%2Fadmin%2Fweb-to-win.html");
    return;
  }
  try {
    const adminSnapshot = await getDoc(doc(db, "admins", user.uid));
    const admin = adminSnapshot.exists() ? adminSnapshot.data() : null;
    if (user.uid !== MAIN_ADMIN_UID || !admin || admin.active !== true || admin.role !== "main") {
      status.textContent = "Access denied. Active Main Admin authorisation is required.";
      return;
    }
    status.hidden = true;
    contentPanel.hidden = false;
    await load();
  } catch (error) {
    console.error("Web-to-Windows admin verification failed:", error);
    status.textContent = error.code === "permission-denied"
      ? "Unable to verify Main Admin access. Check Firestore permissions."
      : "Unable to verify administrator access. Please try again.";
  }
});

refresh.addEventListener("click", load);
search.addEventListener("input", render);
filter.addEventListener("change", render);
