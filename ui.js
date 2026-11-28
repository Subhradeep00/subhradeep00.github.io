document.documentElement.classList.add("with-js");
const menu = document.querySelector(".menu");
const nav = document.getElementById("navigation");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => toggleMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) { toggleMenu(false); menu.focus(); }
});
