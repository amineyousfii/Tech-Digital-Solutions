// Home hero: the photo slideshow beside the headline, the page's one orchestrated moment.
// On load the tiles turn over and the first photo builds itself tile by tile. After that
// the next photo turns over every few seconds, like a wall of azulejo tiles.
//
// Reduced motion (unless ?motion): nothing moves on its own and photos change at once;
// the names still switch photos, and the play button starts the slideshow on request.
// Rotation stops while the pointer is on the photo, while keyboard focus is inside,
// when the slideshow is off screen and when the tab is hidden.
(() => {
  const show = document.querySelector(".hero-show");
  if (!show) return;

  const root = document.documentElement;
  const gsap = window.gsap;
  const motion =
    root.classList.contains("force-motion") || !matchMedia("(prefers-reduced-motion: reduce)").matches;

  const view = show.querySelector(".hero-show__slides");
  const frame = show.querySelector(".hero-show__frame");
  const layer = show.querySelector(".hero-show__flip");
  const controls = show.querySelector(".hero-show__controls");
  const toggle = show.querySelector(".hero-show__toggle");
  const slides = [...show.querySelectorAll(".hero-show__slide")];
  const imgs = slides.map((slide) => slide.querySelector("img"));
  const picks = [...show.querySelectorAll(".hero-show__pick")];
  const fills = picks.map((pick) => pick.querySelector(".hero-show__fill"));
  const tiles = [...show.querySelectorAll(".hero-show__tile")];

  const HOLD = 5; // seconds each photo stays
  const COLS = 5;
  const ROWS = 3;

  let current = 0;
  let busy = false; // tiles are turning
  let queued = null; // a photo picked while they turn
  let timer = null; // the progress line under the current name; when it is full, the next photo comes
  let playing = Boolean(gsap) && motion;
  const held = { hover: false, focus: false, away: false, hidden: document.hidden };

  // The tiles that turn over: 5 × 3, each with the old photo on the front and the new one on the back
  const cells = [];
  if (gsap && motion) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const el = document.createElement("div");
        el.className = "hero-show__cell";
        el.style.left = `${(c * 100) / COLS}%`;
        el.style.top = `${(r * 100) / ROWS}%`;
        el.innerHTML = '<div class="hero-show__face"></div><div class="hero-show__face hero-show__face--back"></div>';
        layer.append(el);
        cells.push({ el, r, c, front: el.firstChild, back: el.lastChild });
      }
    }
  }
  const cellEls = cells.map((cell) => cell.el);

  // Give one side of every tile its slice of a photo, cropped the same way as the <img> (object-fit: cover)
  function paint(side, img) {
    const W = view.clientWidth;
    const H = view.clientHeight;
    const iw = img.naturalWidth || Number(img.getAttribute("width"));
    const ih = img.naturalHeight || Number(img.getAttribute("height"));
    const scale = Math.max(W / iw, H / ih);
    const bw = iw * scale;
    const bh = ih * scale;
    const [px = 0.5, py = 0.5] = getComputedStyle(img)
      .objectPosition.split(" ")
      .map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
    const ox = (W - bw) * px;
    const oy = (H - bh) * py;
    const url = `url("${img.currentSrc || img.src}")`;

    cells.forEach(({ r, c, [side]: face }) => {
      face.style.backgroundColor = "";
      face.style.backgroundImage = url;
      face.style.backgroundSize = `${bw}px ${bh}px`;
      face.style.backgroundPosition = `${ox - (c * W) / COLS}px ${oy - (r * H) / ROWS}px`;
    });
  }

  // Before the first photo: plain brand-coloured tiles, a few in cobalt and tram yellow
  function paintColours(side) {
    const accents = { 1: "var(--color-cobalt)", 8: "var(--color-tram)", 12: "var(--color-cobalt)" };
    cells.forEach(({ r, c, [side]: face }, n) => {
      face.style.backgroundImage = "none";
      face.style.backgroundColor =
        accents[n] || ((r + c) % 2 ? "var(--color-cobalt-soft)" : "var(--color-tile)");
    });
  }

  // Wait until a photo can be drawn (at most 2 seconds)
  function ready(img) {
    if (img.complete && img.naturalWidth) return Promise.resolve();
    return Promise.race([img.decode().catch(() => {}), new Promise((done) => setTimeout(done, 2000))]);
  }

  function setCurrent(i) {
    current = i;
    slides.forEach((slide, n) => slide.classList.toggle("is-current", n === i));
    picks.forEach((pick, n) => {
      if (n === i) pick.setAttribute("aria-current", "true");
      else pick.removeAttribute("aria-current");
    });
  }

  // The pattern tiles around the frame turn as if someone set them again. Each turns by an angle
  // (data-turn) after which its pattern looks the same; the logo tile stays still.
  function turnTiles(dir) {
    tiles.filter((tile) => tile.dataset.turn).forEach((tile, n) => {
      gsap.to(tile.firstElementChild, {
        rotation: `+=${(n % 2 ? -1 : 1) * dir * Number(tile.dataset.turn)}`,
        duration: 0.8,
        delay: 0.2 + n * 0.08,
        ease: "back.out(1.5)",
      });
    });
  }

  function go(to, dir) {
    to = (to + slides.length) % slides.length;
    if (busy) {
      queued = { to, dir };
      return;
    }
    if (to === current) return;
    stopTimer();
    if (gsap) gsap.set(fills, { scaleX: 0 });

    if (!cells.length) {
      setCurrent(to);
      startTimer();
      return;
    }

    busy = true;
    const from = imgs[current];
    ready(imgs[to]).then(() => {
      paint("front", from);
      paint("back", imgs[to]);
      gsap.set(cellEls, { rotateY: 0, scale: 1 });
      layer.classList.add("is-on");
      setCurrent(to); // underneath the tiles
      turnTiles(dir);
      flipCells(dir);
    });
  }

  function flipCells(dir) {
    gsap.to(cellEls, {
      keyframes: { rotateY: [0, 180], scale: [1, 0.86, 1], easeEach: "none" },
      duration: 0.9,
      ease: "power2.inOut",
      stagger: { each: 0.06, grid: [ROWS, COLS], from: dir < 0 ? "end" : "start" },
      onComplete: turned,
    });
  }

  function turned() {
    layer.classList.remove("is-on");
    busy = false;
    if (queued) {
      const { to, dir } = queued;
      queued = null;
      if (to !== current) {
        go(to, dir);
        return;
      }
    }
    startTimer();
  }

  function stopTimer() {
    if (timer) timer.kill();
    timer = null;
  }

  function startTimer() {
    stopTimer();
    if (!gsap) return;
    // Paused: the current name keeps a full line, so it still reads as selected
    fills.forEach((fill, n) => gsap.set(fill, { scaleX: n === current && !playing ? 1 : 0 }));
    if (playing) {
      timer = gsap.fromTo(
        fills[current],
        { scaleX: 0 },
        { scaleX: 1, duration: HOLD, ease: "none", onComplete: () => go(current + 1, 1) }
      );
    }
    hold();
  }

  function hold() {
    const stopped = held.hover || held.focus || held.away || held.hidden;
    if (timer) {
      if (stopped) timer.pause();
      else timer.resume();
    }
    // Screen readers hear the new photo only when someone changes it, not every 5 seconds
    view.setAttribute("aria-live", playing && !stopped ? "off" : "polite");
  }

  function setPlaying(on) {
    playing = on;
    toggle.setAttribute("aria-label", on ? "Pause the slideshow" : "Play the slideshow");
    toggle.classList.toggle("is-paused", !on);
    if (!busy) startTimer();
  }

  // Controls
  picks.forEach((pick, n) => pick.addEventListener("click", () => go(n, n > current ? 1 : -1)));
  toggle.addEventListener("click", () => setPlaying(!playing));

  frame.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    held.hover = true;
    hold();
  });
  frame.addEventListener("pointerleave", () => {
    held.hover = false;
    hold();
  });

  // Keyboard focus inside stops rotation (not on the play button itself, or play could never start)
  show.addEventListener("focusin", (e) => {
    held.focus = e.target !== toggle && e.target.matches(":focus-visible");
    hold();
  });
  show.addEventListener("focusout", (e) => {
    if (show.contains(e.relatedTarget)) return;
    held.focus = false;
    hold();
  });

  // Swipe sideways on a touch screen
  let startX = null;
  let startY = 0;
  view.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    startX = e.clientX;
    startY = e.clientY;
  });
  view.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  view.addEventListener("pointercancel", () => {
    startX = null;
  });

  new IntersectionObserver(([entry]) => {
    held.away = !entry.isIntersecting;
    hold();
  }).observe(show);
  document.addEventListener("visibilitychange", () => {
    held.hidden = document.hidden;
    hold();
  });

  // Start
  controls.hidden = false;
  toggle.hidden = !gsap; // without the animation library there is no autoplay to pause

  const intro = root.classList.contains("tiles-pending") && cells.length && !document.hidden;
  if (!intro) {
    root.classList.remove("tiles-pending");
    setPlaying(playing);
    return;
  }

  // Opening: the frame rises, the tiles turn over, the first photo builds itself
  busy = true;
  setPlaying(playing);
  gsap.set(tiles, { autoAlpha: 0, rotateY: -90, transformPerspective: 900 });
  gsap.set([frame, controls], { autoAlpha: 0, y: 24 });
  paintColours("front");
  paint("back", imgs[0]);
  gsap.set(cellEls, { rotateY: 0 });
  layer.classList.add("is-on");
  root.classList.remove("tiles-pending");

  const opening = gsap.timeline({ delay: 0.15 });
  opening
    .to(frame, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity,visibility" })
    .to(
      tiles,
      { autoAlpha: 1, rotateY: 0, duration: 0.7, ease: "power3.out", stagger: 0.1, clearProps: "transform,opacity,visibility" },
      "-=0.45"
    )
    .to(controls, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", clearProps: "transform,opacity,visibility" }, "-=0.4");

  const frameIn = new Promise((done) => opening.call(done, null, 0.55));
  Promise.all([frameIn, ready(imgs[0])]).then(() => {
    paint("back", imgs[0]); // again, now that its real size is known
    flipCells(1);
  });
})();
