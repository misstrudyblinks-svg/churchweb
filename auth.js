// ===============================
// LOGIN
// ===============================

const loginForm = document.querySelector(".login-box form");

if (loginForm) {

    loginForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const inputs = loginForm.querySelectorAll("input");

        const username = inputs[0].value.trim();

        const password = inputs[1].value.trim();

        const admin = JSON.parse(localStorage.getItem("admin"));

        if (

            username === admin.username &&

            password === admin.password

        ) {

            localStorage.setItem("isLoggedIn", "true");

            window.location.href = "dashboard.html";

        }

        else {

            alert("Incorrect Username or Password");

        }

    });

}



// ===============================
// PROTECT ADMIN PAGES
// ===============================

const currentPage = window.location.pathname.split("/").pop();

const protectedPages = [

    "dashboard.html",

    "register-member.html",

    "members.html",

    "events.html",

    "sermons.html",

    "gallery.html",

    "announcements.html",

    "prayer-requests.html",

    "settings.html"

];

if (

    protectedPages.includes(currentPage)

    &&

    localStorage.getItem("isLoggedIn") !== "true"

) {

    window.location.href = "login.html";

}



// ===============================
// LOGOUT
// ===============================

const logoutLinks = document.querySelectorAll('a[href="login.html"]');

logoutLinks.forEach(link => {

    link.addEventListener("click", function (e) {

        e.preventDefault();

        localStorage.removeItem("isLoggedIn");

        window.location.href = "login.html";

    });

});