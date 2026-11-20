import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBNlKE-vEu0Ez-fEfVttvL3xAxn0zU4hE4",
  authDomain: "mct-project-hub.firebaseapp.com",
  projectId: "mct-project-hub",
  storageBucket: "mct-project-hub.firebasestorage.app",
  messagingSenderId: "700567934689",
  appId: "1:700567934689:web:3c2118ab26d55f5cf349a0",
  measurementId: "G-98XHLG78VC"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export { app };
