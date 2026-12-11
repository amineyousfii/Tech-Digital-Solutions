// The few texts the scripts write themselves, in the language of the page: say("Close menu", "Fechar menu").
// Everything else is in the pages (see translate/build.mjs for the Portuguese ones).
window.say = (english, portuguese) => (document.documentElement.lang.startsWith("pt") ? portuguese : english);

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
    if (label) label.textContent = open ? say("Close menu", "Fechar menu") : say("Open menu", "Abrir menu");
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

// EN / PT: open the other language at the same place, with the same plan picked (?plan=)
document.querySelectorAll("[data-lang-link]").forEach((link) => {
  link.addEventListener("click", () => {
    const reading = [...document.querySelectorAll("main section[id]")].findLast(
      (section) => section.getBoundingClientRect().top < window.innerHeight * 0.4
    );
    const url = new URL(link.href);
    url.search = location.search;
    url.hash = reading ? reading.id : "";
    link.href = url.href;
  });
});

// Back to top: on wide screens once the first screen is gone. On smaller ones, where it would sit over the text,
// only while scrolling up or near the end of the page.
(() => {
  const button = document.querySelector("[data-to-top]");
  if (!button) return;

  const root = document.documentElement;
  const wide = window.matchMedia("(min-width: 64rem)");
  let last = window.scrollY;
  let goingUp = false;

  const update = () => {
    const y = window.scrollY;
    if (Math.abs(y - last) > 8) {
      goingUp = y < last;
      last = y;
    }
    const nearEnd = y + window.innerHeight > root.scrollHeight - window.innerHeight / 2;
    button.classList.toggle("is-shown", y > window.innerHeight && (wide.matches || goingUp || nearEnd));
  };

  button.addEventListener("click", () => {
    const calm =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches && !root.classList.contains("force-motion");
    if (window.lenis) {
      // Longer pages take a little longer, between 1.2 and 2.2 seconds
      const duration = Math.min(2.2, 1.2 + window.scrollY / 8000);
      window.lenis.scrollTo(0, { duration, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) });
    } else {
      window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }
    // The button is about to go, so the Tab key carries on from the top of the page
    document.querySelector(".site-header .logo").focus({ preventScroll: true });
  });

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  button.hidden = false;
  update();
})();

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
