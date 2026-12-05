import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const dashboard = document.getElementById("adminDashboardContent");
const status = document.getElementById("adminAccessCheck");

onAuthStateChanged(auth, async user => {
  dashboard.hidden = true;
  status.hidden = false;

  if (!user) {
    window.location.replace("/auth/signin.html?next=%2Fadmin%2Findex.html");
    return;
  }

  try {
    const snapshot = await getDoc(doc(db, "admins", user.uid));
    const admin = snapshot.exists() ? snapshot.data() : null;

    if (!admin || admin.active !== true || !["main", "limited"].includes(admin.role)) {
      await signOut(auth);
      window.location.replace("/");
      return;
    }

    const mainAdminCards = dashboard.querySelectorAll("[data-main-admin-only]");
    mainAdminCards.forEach(card => { card.hidden = !(user.uid === "ivseDNipF4QrFEt39VlSuK8oFps2" && admin.role === "main"); });
    status.hidden = true;
    dashboard.hidden = false;
  } catch {
    status.textContent = "Unable to verify administrator access. Please try again.";
  }
});
