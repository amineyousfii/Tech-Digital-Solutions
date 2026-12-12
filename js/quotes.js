(() => {
  const view = document.querySelector(".quotes__slides");
  if (!view) return;

  const { gsap, SplitText } = window;
  const motion =
    document.documentElement.classList.contains("force-motion") ||
    !matchMedia("(prefers-reduced-motion: reduce)").matches;

  const section = view.closest(".quotes");
  const controls = section.querySelector(".quotes__controls");
  const toggle = section.querySelector(".show-toggle");
  const slides = [...view.querySelectorAll(".quotes__slide")];
  const picks = [...section.querySelectorAll(".quotes__pick")];
  const fills = picks.map((pick) => pick.querySelector(".show-bar__fill"));

  const HOLD = 8;

  let current = 0;
  let change = null;
  let split = null;
  let timer = null;
  let playing = Boolean(gsap) && slides.length > 1;
  const held = { hover: false, focus: false, away: true, hidden: document.hidden };

  function settle() {
    if (change) change.kill();
    if (split) split.revert();
    change = split = null;
    if (gsap) gsap.set([...slides, ...view.querySelectorAll(".quotes__who")], { clearProps: "opacity,transform,visibility" });
  }

  function go(to) {
    to = (to + slides.length) % slides.length;
    if (to === current) return;
    settle();

    const prev = slides[current];
    const next = slides[to];
    current = to;
    slides.forEach((slide, n) => slide.classList.toggle("is-current", n === to));
    picks.forEach((pick, n) => {
      if (n === to) pick.setAttribute("aria-current", "true");
      else pick.removeAttribute("aria-current");
    });
    startTimer();
    if (!gsap) return;

    gsap.set(prev, { visibility: "visible" });
    change = gsap.timeline({ onComplete: settle });

    if (!motion || !SplitText) {
      change
        .to(prev, { opacity: 0, duration: 0.3, ease: "power1.in" })
        .from(next, { opacity: 0, duration: 0.5, ease: "power1.out" });
      return;
    }

    split = SplitText.create(next.querySelector(".quotes__text p"), {
      type: "lines",
      mask: "lines",
      linesClass: "motion-line",
    });
    change
      .to(prev, { opacity: 0, y: -20, duration: 0.35, ease: "power2.in" })
      .from(split.lines, { yPercent: 125, duration: 1, ease: "power4.out", stagger: 0.08 }, 0.3)
      .from(next.querySelector(".quotes__who"), { opacity: 0, y: 16, duration: 0.7, ease: "power3.out" }, 0.6);
  }

  function startTimer() {
    if (timer) timer.kill();
    timer = null;
    if (!gsap) return;
    fills.forEach((fill, n) => gsap.set(fill, { scaleX: n === current && !playing ? 1 : 0 }));
    if (playing) {
      timer = gsap.fromTo(
        fills[current],
        { scaleX: 0 },
        { scaleX: 1, duration: HOLD, ease: "none", onComplete: () => go(current + 1) }
      );
    }
    hold();
  }

  function hold() {
    const stopped = held.hover || held.focus || held.away || held.hidden;
    if (timer) timer.paused(stopped);
    view.setAttribute("aria-live", playing && !stopped ? "off" : "polite");
  }

  function setPlaying(on) {
    playing = on;
    toggle.setAttribute("aria-label", on ? say("Pause the quotes", "Pausar os testemunhos") : say("Play the quotes", "Retomar os testemunhos"));
    toggle.classList.toggle("is-paused", !on);
    startTimer();
  }

  picks.forEach((pick, n) => pick.addEventListener("click", () => go(n)));
  toggle.addEventListener("click", () => setPlaying(!playing));

  for (const area of [view, controls]) {
    area.addEventListener("pointermove", (e) => {
      if (held.hover || e.pointerType !== "mouse" || !(e.movementX || e.movementY)) return;
      held.hover = true;
      hold();
    });
    area.addEventListener("pointerleave", () => {
      held.hover = false;
      hold();
    });
  }

  controls.addEventListener("focusin", (e) => {
    held.focus = e.target !== toggle && e.target.matches(":focus-visible");
    hold();
  });
  controls.addEventListener("focusout", (e) => {
    if (controls.contains(e.relatedTarget)) return;
    held.focus = false;
    hold();
  });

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
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(current + (dx < 0 ? 1 : -1));
  });
  view.addEventListener("pointercancel", () => {
    startX = null;
  });

  new IntersectionObserver(
    ([entry]) => {
      held.away = !entry.isIntersecting;
      hold();
    },
    { threshold: 0.5 }
  ).observe(view);
  document.addEventListener("visibilitychange", () => {
    held.hidden = document.hidden;
    hold();
  });
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return;
    width = innerWidth;
    if (split) settle();
  });

  // Start
  view.classList.add("is-live");
  controls.hidden = false;
  toggle.hidden = !playing;
  setPlaying(playing);
})();
