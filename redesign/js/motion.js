// Site motion, on every page: smooth scrolling (Lenis) and the entrances that play once as each
// part of the page comes into view (GSAP with ScrollTrigger and SplitText). The hero slideshow is in hero.js,
// the change from one client quote to the next in quotes.js.
//
// Everything here is extra. With reduced motion (the system setting, unless ?motion), or if a library
// doesn't load, this script stops at the top and the pages show complete and still.
// Waiting parts are only made transparent, never removed, so screen readers, the Tab key and
// the browser's "find on page" reach them at any time.
(() => {
  const root = document.documentElement;
  const { gsap, ScrollTrigger, SplitText, Lenis } = window;
  const forced = root.classList.contains("force-motion");
  const motion = forced || !matchMedia("(prefers-reduced-motion: reduce)").matches;

  // <html class="motion-pending"> hides the content until its starting state is set (see base.css).
  // If it is already gone, the page has been on screen for a while: don't hide what the visitor is reading.
  const late = !root.classList.contains("motion-pending");
  const show = () => root.classList.remove("motion-pending");

  if (!motion || !gsap || !ScrollTrigger || !SplitText) {
    show();
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const all = (selector, within = document) => [...within.querySelectorAll(selector)];
  const wide = matchMedia("(min-width: 64rem)");
  const tablet = matchMedia("(min-width: 48rem)");

  /* Smooth scrolling: the mouse wheel and links to a part of the same page. Touch keeps the phone's own scrolling. */
  if (Lenis) {
    const lenis = new Lenis({
      lerp: 0.11,
      anchors: { duration: 1.3, easing: (t) => 1 - Math.pow(1 - t, 4) },
      stopInertiaOnNavigate: true,
      respectReducedMotion: !forced, // Lenis checks the system setting too; ?motion overrules it
      // The open phone menu and the full-screen chat lock the page (html.no-scroll); leave scrolling to the browser then
      virtualScroll: () => !root.classList.contains("no-scroll"),
      // These scroll by themselves
      prevent: (node) =>
        node.classList.contains("chat__body") || (node.tagName === "TEXTAREA" && node.scrollHeight > node.clientHeight),
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(() => lenis.raf(performance.now()), false, true);
    window.lenis = lenis; // contact.js uses it for "Choose Basic" and "Ask about support"
  }

  /* Entrances: each waits, paused at its starting state, until its element comes into view */
  const waiting = new Map(); // element → { play, finish }
  let queue = [];

  function enter(el, entrance, start = "top 86%") {
    if (late && el.getBoundingClientRect().top < innerHeight) {
      entrance.finish();
      return;
    }
    entrance.trigger = ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => run(el) });
    waiting.set(el, entrance);
  }

  function take(el) {
    const entrance = waiting.get(el);
    waiting.delete(el);
    if (entrance) entrance.trigger.kill();
    return entrance;
  }

  // Parts that come into view together follow each other, top to bottom
  function run(el) {
    const entrance = take(el);
    if (!entrance) return;
    queue.push({ el, entrance });
    if (queue.length === 1) requestAnimationFrame(flush);
  }

  function flush() {
    const batch = queue;
    queue = [];
    let n = 0;
    for (const { el, entrance } of batch) {
      // Already scrolled past (a link further down the page): nothing to see, so just show it
      if (el.getBoundingClientRect().bottom < 0) entrance.finish();
      else gsap.delayedCall(Math.min(n++ * 0.09, 0.7), entrance.play);
    }
  }

  // An entrance made of a GSAP tween or timeline
  const from = (animation) => ({ play: () => animation.play(), finish: () => animation.progress(1) });

  // Headings: the lines rise out of a mask, one after the other. The heading is split only when its turn comes,
  // so the line breaks are right for the screen, and put back as plain text afterwards.
  function heading(el) {
    gsap.set(el, { opacity: 0 });
    enter(el, {
      finish: () => gsap.set(el, { clearProps: "opacity" }),
      play: () => {
        const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "motion-line" });
        gsap.set(el, { clearProps: "opacity" });
        gsap.from(split.lines, {
          yPercent: 125,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.1,
          onComplete: () => split.revert(),
        });
      },
    });
  }

  // Text, cards and rows: a short rise
  function rise(selector, y = 32, duration = 0.9, start) {
    all(selector).forEach((el) => {
      enter(
        el,
        from(gsap.from(el, { opacity: 0, y, duration, ease: "power3.out", paused: true, clearProps: "opacity,transform" })),
        start
      );
    });
  }

  // Project screenshots: the browser window unrolls from its top bar while the picture settles.
  // The end of the mask reaches past the window, so its shadow is never cut.
  function project(el) {
    const shot = el.querySelector(".project__shot");
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(
      shot,
      { clipPath: "inset(0% 0% 100% 0%)" },
      { clipPath: "inset(-20% -20% -30% -20%)", duration: 1.3, ease: "power3.inOut", clearProps: "clipPath" }
    )
      .from(shot.querySelector("img"), { scale: 1.2, duration: 1.6, ease: "power3.out", clearProps: "transform" }, 0.1)
      .from(
        el.querySelector(".project__body").children,
        { opacity: 0, y: 24, duration: 0.8, ease: "power3.out", stagger: 0.08, clearProps: "opacity,transform" },
        0.55
      );
    enter(el, from(tl), "top 80%");
  }

  // Services: the icon tile turns over like the tiles in the hero, then its icon draws itself
  function service(el) {
    const tile = el.querySelector(".service__tile");
    const icon = tile.querySelector("svg");
    const strokes = [...icon.children];
    strokes.forEach((stroke) => stroke.setAttribute("pathLength", "1"));

    const tl = gsap.timeline({ paused: true });
    tl.from(tile, {
      rotateY: -180,
      scale: 0.7,
      opacity: 0,
      transformPerspective: 700,
      duration: 1,
      ease: "power2.inOut",
      clearProps: "transform,opacity",
    })
      .from(icon, { opacity: 0, duration: 0.15, clearProps: "opacity" }, 0.6)
      .fromTo(
        strokes,
        { strokeDasharray: 1, strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 0.9,
          ease: "power2.inOut",
          stagger: 0.12,
          onComplete: () => {
            gsap.set(strokes, { clearProps: "strokeDasharray,strokeDashoffset" });
            strokes.forEach((stroke) => stroke.removeAttribute("pathLength"));
          },
        },
        0.6
      )
      .from(
        el.querySelectorAll(".service__title, .service__text"),
        { opacity: 0, y: 28, duration: 0.9, ease: "power3.out", stagger: 0.1, clearProps: "opacity,transform" },
        0.2
      )
      .from(
        el.querySelectorAll(".service__list li"),
        { opacity: 0, y: 20, duration: 0.7, ease: "power3.out", stagger: 0.07, clearProps: "opacity,transform" },
        0.4
      );
    enter(el, from(tl), "top 78%");
  }

  // Client quotes: for each client the line draws itself, the photo opens, then the name appears
  function clientRow(controls) {
    const tl = gsap.timeline({ paused: true });
    controls.querySelectorAll(".quotes__pick").forEach((pick, i) => {
      const at = i * 0.15;
      tl.from(pick.querySelector(".show-bar"), { scaleX: 0, transformOrigin: "left", duration: 0.9, ease: "power3.inOut", clearProps: "transform,transformOrigin" }, at)
        .from(pick.querySelector(".quotes__photo"), { scale: 0, duration: 0.9, ease: "back.out(1.4)", clearProps: "transform" }, at + 0.25)
        .from(pick.querySelector(".quotes__name"), { opacity: 0, x: -16, duration: 0.7, ease: "power3.out", clearProps: "opacity,transform" }, at + 0.45);
    });
    tl.from(controls.querySelector(".show-toggle"), { opacity: 0, duration: 0.5, clearProps: "opacity" }, 0.9);
    enter(controls, from(tl), "top 92%");
  }

  // How we work: each number turns into place, then the dashed line runs on to the next one
  function step(el, i) {
    const inRow = wide.matches ? i : tablet.matches ? i % 2 : 0;
    const tl = gsap.timeline({ paused: true, delay: inRow * 0.3 });
    tl.from(el.querySelector(".step__num"), {
      opacity: 0,
      scale: 0.3,
      rotate: -135,
      duration: 0.8,
      ease: "back.out(1.5)",
      clearProps: "opacity,transform",
    })
      .from(
        el.querySelector(".step__body").children,
        { opacity: 0, y: 20, duration: 0.7, ease: "power3.out", stagger: 0.08, clearProps: "opacity,transform" },
        0.2
      )
      .fromTo(el, { "--line": "100%" }, { "--line": "0%", duration: 0.7, ease: "power2.inOut", clearProps: "--line" }, 0.4);
    enter(el, from(tl), "top 82%");
  }

  // About: the photo opens from the bottom up
  function photo(frame) {
    const round = `round ${getComputedStyle(frame).borderTopLeftRadius}`;
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(
      frame,
      { clipPath: `inset(100% 0% 0% 0% ${round})` },
      { clipPath: `inset(0% 0% 0% 0% ${round})`, duration: 1.2, ease: "power2.inOut", clearProps: "clipPath" }
    );
    enter(frame.parentElement, from(tl), "top 90%"); // just before the text beside it
  }

  // Page not found: the tiles turn over one by one, around the missing one
  function tiles(grid) {
    enter(
      grid,
      from(
        gsap.from(grid.children, {
          rotateY: -180,
          scale: 0.7,
          opacity: 0,
          transformPerspective: 700,
          duration: 1,
          ease: "power2.inOut",
          stagger: 0.12,
          paused: true,
          clearProps: "transform,opacity",
        })
      )
    );
  }

  // Desktop only: the hero photo and the team photo move a little slower than the page
  function parallax() {
    gsap.matchMedia().add("(min-width: 64rem)", () => {
      if (document.querySelector(".hero")) {
        gsap.to(".hero-show__slides", {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: 0, end: "bottom top", scrub: true },
        });
      }
      if (document.querySelector(".about__frame")) {
        gsap.fromTo(
          ".about__frame img",
          { yPercent: -3, scale: 1.07 },
          {
            yPercent: 3,
            scale: 1.07,
            ease: "none",
            scrollTrigger: { trigger: ".about__frame", start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      }
    });
  }

  // From one section to the next: the new section slides over the last one like a sheet of paper. Its top edge rises
  // into rounded corners and lies flat again once it lands, while the text it covers lags behind and fades.
  // Only the text moves, never the section itself, so links to #about or #plans still land in the right place.
  function sheets() {
    all("main > section").forEach((section) => {
      const next = section.nextElementSibling;
      if (!next) return;

      const edge = document.createElement("span");
      edge.className = "section-edge";
      next.prepend(edge);
      gsap
        .timeline({ scrollTrigger: { trigger: next, start: "clamp(top bottom)", end: "top 15%", scrub: true } })
        .fromTo(edge, { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: "sine.out" })
        .to(edge, { scaleY: 0, duration: 0.6, ease: "sine.in" });

      // The topic links on the FAQ page jump to places inside this text, so there it has to stay put
      if (section.querySelector("[data-faq-topics]")) return;
      const text = all(":scope > .container", section);
      // No further than the empty space under the text, so the last line isn't covered before it has been read
      const lag = () => parseFloat(getComputedStyle(section).paddingBottom);
      gsap.fromTo(
        text,
        { y: 0 },
        {
          y: lag,
          ease: "none",
          scrollTrigger: { trigger: section, start: "clamp(bottom bottom)", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        }
      );
      gsap.fromTo(
        text,
        { opacity: 1 },
        { opacity: 0.2, ease: "none", scrollTrigger: { trigger: section, start: "clamp(bottom 45%)", end: "bottom 5%", scrub: true } }
      );
    });
  }

  // Questions open and close smoothly. <details> still does the work, so the keyboard and screen readers are unaffected.
  function accordion(item) {
    const summary = item.querySelector("summary");
    const answer = item.querySelector(".faq__answer");
    const ease = "power3.inOut";
    const now = () => ({ height: answer.offsetHeight, paddingBottom: getComputedStyle(answer).paddingBottom });

    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const closing = item.classList.contains("is-closing");
      const start = item.open ? now() : { height: 0, paddingBottom: 0 };
      gsap.killTweensOf(answer);
      gsap.set(answer, { clearProps: "height,paddingBottom,overflow" });

      if (item.open && !closing) {
        item.classList.add("is-closing");
        gsap.fromTo(
          answer,
          { ...start, overflow: "hidden" },
          {
            height: 0,
            paddingBottom: 0,
            duration: 0.4,
            ease,
            onComplete: () => {
              item.open = false;
              item.classList.remove("is-closing");
              gsap.set(answer, { clearProps: "height,paddingBottom,overflow" });
            },
          }
        );
        return;
      }

      item.classList.remove("is-closing");
      item.open = true;
      gsap.from(answer, {
        ...start,
        overflow: "hidden",
        duration: 0.45,
        ease,
        onComplete: () => gsap.set(answer, { clearProps: "height,paddingBottom,overflow" }),
      });
    });
  }

  function start() {
    // First screen of the home page, in reading order
    all(".hero__title").forEach(heading);
    rise(".hero__intro, .hero__actions, .hero__facts li", 24);

    all(
      ".page-intro h1, .section-head h2, .about__copy h2, .quotes h2, .faq__head h2, .faq-group > h2, .contact__intro h2"
    ).forEach(heading);
    rise(".section-head__intro, .about__copy > :not(h2), .faq__head > :not(h2), .contact__intro > :not(h2)", 24);

    all(".about__frame").forEach(photo);
    all(".service").forEach(service);
    all(".project").forEach(project);
    all(".quotes__controls").forEach(clientRow);
    all(".step").forEach(step);
    all(".not-found__tiles").forEach(tiles);

    rise(".plan, .contact__card", 56, 1);
    rise(".quotes__slides", 40, 1);
    rise(".support, .plans__notes, .faq-topics, .privacy__summary");
    rise(".not-found__text > :not(h1)", 24);
    rise(".faq__item", 20, 0.7);
    rise(".compare__table tbody tr", 0, 0.7, "top 98%"); // early, so the table never ends in an empty box

    parallax();
    sheets();
    show();

    // Whatever is on the first screen starts now, even if only its top edge is in view
    for (const el of [...waiting.keys()]) {
      if (el.getBoundingClientRect().top < innerHeight) run(el);
    }
  }

  all(".faq__item").forEach(accordion);

  // The headings are split by line, so wait for the font (at most 0.8 seconds)
  Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 800))]).then(start);

  /* Nothing may stay hidden */

  // Tab into a part that is still waiting: show it at once
  document.addEventListener("focusin", ({ target }) => {
    for (const el of [...waiting.keys()]) {
      if (el !== target && el.contains(target)) take(el).finish();
    }
  });

  // The end of the page is reached: the last parts may never get as high as their starting line
  addEventListener(
    "scroll",
    () => {
      if (waiting.size && innerHeight + scrollY >= root.scrollHeight - 4) [...waiting.keys()].forEach(run);
    },
    { passive: true }
  );

  // Printing shows the whole page
  addEventListener("beforeprint", () => {
    for (const el of [...waiting.keys()]) take(el).finish();
  });

  // Opening a question or an error message changes the page height: measure the waiting parts again
  let measure = 0;
  new ResizeObserver(() => {
    clearTimeout(measure);
    measure = setTimeout(() => ScrollTrigger.refresh(true), 200);
  }).observe(document.body);

  // ?motion is for testing with the system setting off. Carry it to the other pages through the links,
  // so nothing is stored in the browser.
  if (forced) {
    const home = new URL(document.querySelector(".logo")?.href || location.href).pathname;
    all("a[href]").forEach((link) => {
      const url = new URL(link.href);
      const here = /^[#?]/.test(link.getAttribute("href"));
      if (here || url.origin !== location.origin || !url.pathname.startsWith(home)) return;
      url.search += `${url.search ? "&" : "?"}motion`;
      link.href = url.href;
    });
  }
})();
