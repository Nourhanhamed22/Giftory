// Escapes text before it is placed inside innerHTML.
// It turns the characters & < > " ' into safe text, so the browser
// shows them as text and never runs them as HTML or JavaScript.
window.escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const navToggle = document.getElementById("nav-toggle");
const mainNav = document.getElementById("main-nav");

if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}
const accountLink = document.querySelector('.icon-link[aria-label="Account"]');

if (accountLink && localStorage.getItem("token")) {
  accountLink.setAttribute("aria-label", "Logout");
  accountLink.setAttribute("href", "#");
  accountLink.classList.add("logout-link");
  accountLink.setAttribute("title", "Logout");
  accountLink.addEventListener("click", (event) => {
    event.preventDefault();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "index.html";
  });
}