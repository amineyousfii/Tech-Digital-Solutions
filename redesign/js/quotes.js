// Home page, "What our clients say": one quote at a time, changing on its own every few seconds.
// The row of clients chooses a quote: the one on show has a bright photo and a line that fills up
// (css/home.css does the photo). The lines of the new quote rise out of a mask, like the headings.
//
// With reduced motion (the system setting, unless force-motion is set, as it is on every page) the quotes fade instead.
// The pause button stops it. It also waits while the visitor moves the mouse over a quote or the clients,
// while keyboard focus is on the clients, when the section is off screen and when the tab is hidden.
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

  const HOLD = 8; // seconds each quote stays: enough to read three sentences

  let current = 0;
  let change = null; // the animation from one quote to the next
  let split = null; // the new quote, cut into lines while it rises
  let timer = null; // the progress line above the current client; when it is full, the next quote comes
  let playing = Boolean(gsap) && slides.length > 1; // without the animation library there is no timer
  const held = { hover: false, focus: false, away: true, hidden: document.hidden };

  // End a change at once and leave every quote as plain text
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

    gsap.set(prev, { visibility: "visible" }); // until it has faded out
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
    // Paused: the current client keeps a full line, so it still reads as selected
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
    // Screen readers hear the new quote only when someone changes it, not every few seconds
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

  // Only a mouse that really moves counts: scrolling the section under a resting pointer must not stop it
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

  // Keyboard focus on the clients (not on the play button itself, or play could never start)
  controls.addEventListener("focusin", (e) => {
    held.focus = e.target !== toggle && e.target.matches(":focus-visible");
    hold();
  });
  controls.addEventListener("focusout", (e) => {
    if (controls.contains(e.relatedTarget)) return;
    held.focus = false;
    hold();
  });

  // Swipe sideways on the quote on a touch screen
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
  // A new width breaks the lines in other places
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return; // a phone's address bar sliding away
    width = innerWidth;
    if (split) settle();
  });

  // Start
  view.classList.add("is-live");
  controls.hidden = false;
  toggle.hidden = !playing;
  setPlaying(playing);
})();
