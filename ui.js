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
const slider = document.getElementById("lo");
if (slider) {
  slider.addEventListener("input", () => {
    document.getElementById("lo-value").textContent = (Number(slider.value) / 1000).toFixed(2) + " GHz";
    document.getElementById("if-value").textContent = Math.abs(2400 - Number(slider.value)) + " MHz";
  });
}
