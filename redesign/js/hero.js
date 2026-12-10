// The page's one orchestrated moment: hero tiles turn over one after another, once.
// The inline script in <head> adds .tiles-pending only when motion is allowed
// (or forced with ?motion), so reduced-motion visitors never see this.
(() => {
  const root = document.documentElement;
  const gsap = window.gsap;
  const tiles = document.querySelectorAll(".hero-tiles .tile");

  if (!root.classList.contains("tiles-pending")) return;
  // No animation library, no tiles, or a page opened in a background tab: just show the tiles
  if (!gsap || !tiles.length || document.visibilityState === "hidden") {
    root.classList.remove("tiles-pending");
    return;
  }

  gsap.set(tiles, { autoAlpha: 0, rotateY: -90, transformPerspective: 900, transformOrigin: "50% 50%" });
  root.classList.remove("tiles-pending");

  gsap.to(tiles, {
    autoAlpha: 1,
    rotateY: 0,
    duration: 0.7,
    ease: "power3.out",
    delay: 0.2,
    stagger: { each: 0.09, grid: "auto", from: "start" },
    clearProps: "transform,opacity,visibility",
  });
})();
