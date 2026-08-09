// Firebase configuration for The Call Prayer Ministry.
// Firestore is used for announcements, upcoming events and gallery items.

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDcHbZy4WhAknGcKivjya5uRbvKDA9-XCM",
    authDomain: "tcpmweb.firebaseapp.com",
    projectId: "tcpmweb",
    storageBucket: "tcpmweb.firebasestorage.app",
    messagingSenderId: "152775909902",
    appId: "1:152775909902:web:878d2ad6cd57f8bfc9d25f",
    measurementId: "G-SECLPGFH74"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
