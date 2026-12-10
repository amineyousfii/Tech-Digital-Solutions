// Header: border and shadow once the page scrolls, and the phone/tablet menu.
(() => {
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.getElementById("site-nav");
  if (!header || !toggle || !nav) return;

  const label = toggle.querySelector("[data-menu-label]");
  const wide = window.matchMedia("(min-width: 64rem)");
  // Everything outside the header is made inert while the menu is open, so Tab stays in the menu
  const outside = [...document.body.children].filter((el) => el !== header && el.tagName !== "SCRIPT");

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const setMenu = (open) => {
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (label) label.textContent = open ? "Close menu" : "Open menu";
    document.documentElement.classList.toggle("no-scroll", open);
    for (const el of outside) el.inert = open;
  };

  toggle.addEventListener("click", () => setMenu(!isOpen()));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Following a link closes the menu
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a") && isOpen()) setMenu(false);
  });

  // Growing past the breakpoint with the menu open must not leave the page locked
  wide.addEventListener("change", (event) => {
    if (event.matches && isOpen()) setMenu(false);
  });
})();

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
