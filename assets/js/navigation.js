const menu = document.querySelector(".mobile-menu");
const trigger = menu.querySelector("summary");

menu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.open) {
    event.preventDefault();
    menu.open = false;
    trigger.focus();
  }
});

document.addEventListener("click", (event) => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});
