import { auth } from "./firebase-config.js";
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";

const protectedPages = [
    "dashboard.html",
    "register-member.html",
    "members.html",
    "events.html",
    "sermons.html",
    "gallery.html",
    "announcements.html",
    "prayer-requests.html",
    "settings.html",
    "testimonies.html"
];

const currentPage = window.location.pathname.split("/").pop() || "index.html";
const isLoginPage = currentPage === "login.html";
const isProtectedPage = protectedPages.includes(currentPage);

const loginForm = document.querySelector(".login-box form");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = loginForm.querySelector('input[type="email"]')?.value.trim();
        const password = loginForm.querySelector('input[type="password"]')?.value;
        const button = loginForm.querySelector("button");

        if (!email || !password) return;

        button.disabled = true;
        button.textContent = "Signing in...";

        try {
            await signInWithEmailAndPassword(auth, email, password);
            window.location.href = "dashboard.html";
        } catch (error) {
            console.error(error);
            alert("Login failed. Check the admin email/password and make sure Email/Password sign-in is enabled in Firebase.");
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}

const logoutLinks = document.querySelectorAll('a[href="login.html"]');
logoutLinks.forEach((link) => {
    if (!isLoginPage) {
        link.addEventListener("click", async (event) => {
            event.preventDefault();
            await signOut(auth);
            window.location.href = "login.html";
        });
    }
});

onAuthStateChanged(auth, (user) => {
    if (isProtectedPage && !user) {
        window.location.href = "login.html";
        return;
    }

    if (isLoginPage && user) {
        window.location.href = "dashboard.html";
    }
});
