(() => {
  const show = document.querySelector(".hero-show");
  if (!show) return;
  const hero = show.closest(".hero") || show;

  const root = document.documentElement;
  const gsap = window.gsap;
  const motion =
    root.classList.contains("force-motion") || !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = Boolean(gsap) && motion;

  const view = show.querySelector(".hero-show__slides");
  const layer = show.querySelector(".hero-show__flip");
  const controls = show.querySelector(".hero-show__controls");
  const toggle = show.querySelector(".show-toggle");
  const slides = [...show.querySelectorAll(".hero-show__slide")];
  const imgs = slides.map((slide) => slide.querySelector("img"));
  const picks = [...show.querySelectorAll(".hero-show__pick")];
  const fills = picks.map((pick) => pick.querySelector(".show-bar__fill"));

  const HOLD = 6;
  const ZOOM = 1.08;
  const TILE = 180;

  let current = 0;
  let busy = false;
  let queued = null;
  let timer = null;
  let drift = null;
  let playing = Boolean(gsap);
  const held = { hover: false, focus: false, away: false, hidden: document.hidden };

  let cells = [];
  let cols = 0;
  let rows = 0;

  function build() {
    const c = Math.min(8, Math.max(3, Math.round(view.clientWidth / TILE)));
    const r = Math.min(6, Math.max(3, Math.round(view.clientHeight / TILE)));
    if (c === cols && r === rows) return;
    cols = c;
    rows = r;
    layer.textContent = "";
    cells = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const el = document.createElement("div");
        el.className = "hero-show__cell";
        el.style.left = `${(x * 100) / cols}%`;
        el.style.top = `${(y * 100) / rows}%`;
        el.style.width = `calc(${100 / cols}% + 1px)`;
        el.style.height = `calc(${100 / rows}% + 1px)`;
        el.innerHTML = '<div class="hero-show__face"></div><div class="hero-show__face hero-show__face--back"></div>';
        layer.append(el);
        cells.push({ el, r: y, c: x, front: el.firstChild, back: el.lastChild });
      }
    }
  }

  const cellEls = () => cells.map((cell) => cell.el);

  function paint(side, img) {
    const W = view.clientWidth;
    const H = view.clientHeight;
    const iw = img.naturalWidth || Number(img.getAttribute("width"));
    const ih = img.naturalHeight || Number(img.getAttribute("height"));
    const fit = Math.max(W / iw, H / ih);
    const s = Number(gsap.getProperty(img, "scale")) || 1;
    const [px = 0.5, py = 0.5] = getComputedStyle(img)
      .objectPosition.split(" ")
      .map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
    const ox = W / 2 + s * ((W - iw * fit) * px - W / 2);
    const oy = H / 2 + s * ((H - ih * fit) * py - H / 2);
    const url = `url("${img.currentSrc || img.src}")`;

    cells.forEach(({ r, c, [side]: face }) => {
      face.style.backgroundColor = "";
      face.style.backgroundImage = url;
      face.style.backgroundSize = `${iw * fit * s}px ${ih * fit * s}px`;
      face.style.backgroundPosition = `${ox - (c * W) / cols}px ${oy - (r * H) / rows}px`;
    });
  }

  function paintNavy(side) {
    cells.forEach(({ r, c, [side]: face }) => {
      face.style.backgroundImage = "none";
      face.style.backgroundColor = (r + c) % 2 ? "var(--color-ink-raised)" : "var(--color-ink)";
    });
  }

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

  function go(to, dir) {
    to = (to + slides.length) % slides.length;
    if (busy) {
      queued = { to, dir };
      return;
    }
    if (to === current) return;
    stopTimer();
    if (gsap) gsap.set(fills, { scaleX: 0 });

    if (!gsap) {
      setCurrent(to);
      startTimer();
      return;
    }

    busy = true;
    const from = imgs[current];
    ready(imgs[to]).then(() => {
      if (!animate) {
        fade(to);
        return;
      }
      build();
      if (drift) drift.kill();
      paint("front", from);
      gsap.set(imgs[to], { scale: ZOOM });
      paint("back", imgs[to]);
      gsap.set(cellEls(), { rotateY: 0, scale: 1 });
      layer.classList.add("is-on");
      setCurrent(to);
      flipCells(dir);
    });
  }

  function flipCells(dir) {
    gsap.to(cellEls(), {
      keyframes: { rotateY: [0, 180], scale: [1, 0.9, 1], easeEach: "none" },
      duration: 1,
      ease: "power2.inOut",
      stagger: { each: 0.05, grid: [rows, cols], from: dir < 0 ? "end" : "start" },
      onComplete: turned,
    });
  }

  // Reduced motion
  function fade(to) {
    const prev = slides[current];
    const next = slides[to];
    gsap.set(prev, { visibility: "visible" });
    gsap.set(next, { zIndex: 1, opacity: 0 });
    setCurrent(to);
    gsap.to(next, {
      opacity: 1,
      duration: 0.8,
      ease: "power1.inOut",
      onComplete: () => {
        gsap.set([prev, next], { clearProps: "visibility,zIndex,opacity" });
        turned();
      },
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
    startDrift();
    startTimer();
  }

  function startDrift() {
    if (drift) drift.kill();
    drift = null;
    if (!animate) return;
    drift = gsap.fromTo(imgs[current], { scale: ZOOM }, { scale: 1, duration: HOLD + 3, ease: "none" });
    hold();
  }

  function stopTimer() {
    if (timer) timer.kill();
    timer = null;
  }

  function startTimer() {
    stopTimer();
    if (!gsap) return;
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
    if (drift) {
      if (stopped || !playing) drift.pause();
      else drift.resume();
    }
    view.setAttribute("aria-live", playing && !stopped ? "off" : "polite");
  }

  function setPlaying(on) {
    playing = on;
    toggle.setAttribute("aria-label", on ? say("Pause the slideshow", "Pausar as fotografias") : say("Play the slideshow", "Retomar as fotografias"));
    toggle.classList.toggle("is-paused", !on);
    if (!busy) startTimer();
  }

  // Controls
  picks.forEach((pick, n) => pick.addEventListener("click", () => go(n, n > current ? 1 : -1)));
  toggle.addEventListener("click", () => setPlaying(!playing));

  controls.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    held.hover = true;
    hold();
  });
  controls.addEventListener("pointerleave", () => {
    held.hover = false;
    hold();
  });

  show.addEventListener("focusin", (e) => {
    held.focus = e.target !== toggle && e.target.matches(":focus-visible");
    hold();
  });
  show.addEventListener("focusout", (e) => {
    if (show.contains(e.relatedTarget)) return;
    held.focus = false;
    hold();
  });

  let startX = null;
  let startY = 0;
  hero.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    startX = e.clientX;
    startY = e.clientY;
  });
  hero.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  hero.addEventListener("pointercancel", () => {
    startX = null;
  });

  new IntersectionObserver(([entry]) => {
    held.away = !entry.isIntersecting;
    hold();
  }).observe(hero);
  document.addEventListener("visibilitychange", () => {
    held.hidden = document.hidden;
    hold();
  });

  // Start
  controls.hidden = false;
  toggle.hidden = !gsap;

  const intro = root.classList.contains("tiles-pending") && animate && !document.hidden;
  if (!intro) {
    root.classList.remove("tiles-pending");
    setPlaying(playing);
    if (animate) startDrift();
    return;
  }

  // Opening animation
  busy = true;
  setPlaying(playing);
  build();
  gsap.set(controls, { autoAlpha: 0, y: 16 });
  paintNavy("front");
  gsap.set(imgs[0], { scale: ZOOM });
  gsap.set(cellEls(), { rotateY: 0 });
  layer.classList.add("is-on");
  root.classList.remove("tiles-pending");

  ready(imgs[0]).then(() => {
    paint("back", imgs[0]);
    flipCells(1);
    gsap.to(controls, {
      autoAlpha: 1,
      y: 0,
      duration: 0.5,
      delay: 0.7,
      ease: "power2.out",
      clearProps: "transform,opacity,visibility",
    });
  });
})();
