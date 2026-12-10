// FAQ page: a link to one question opens it, and the topic list marks the topic you're reading.
(() => {
  // faq.html#hosting (from another page, the chat or a shared link) opens that question
  const openFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const item = id && document.getElementById(id);
    if (!item || !item.matches("details.faq__item")) return;
    item.open = true;
    item.scrollIntoView();
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  const nav = document.querySelector("[data-faq-topics]");
  if (!nav) return;

  const topics = [...nav.querySelectorAll('a[href^="#"]')]
    .map((link) => ({ link, group: document.getElementById(link.hash.slice(1)) }))
    .filter(({ group }) => group);

  // The current topic is the last one whose heading has passed the top third of the screen
  const update = () => {
    const line = window.innerHeight * 0.3;
    let current = null;
    for (const topic of topics) {
      if (topic.group.getBoundingClientRect().top <= line) current = topic;
    }
    if (current && current.group.getBoundingClientRect().bottom < 0) current = null;
    for (const topic of topics) {
      if (topic === current) topic.link.setAttribute("aria-current", "true");
      else topic.link.removeAttribute("aria-current");
    }
  };

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
})();
