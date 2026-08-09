// Small UI helpers shared by the existing pages.

document.querySelectorAll(".menu a").forEach((link) => {
    if (window.location.href.includes(link.getAttribute("href"))) {
        link.parentElement.classList.add("active");
    }
});

const footerYear = document.querySelector("footer p");
if (footerYear) {
    footerYear.innerHTML = `© ${new Date().getFullYear()} All Rights Reserved`;
}
