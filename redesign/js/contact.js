// Contact form: plan and need pre-select, field checks, sending through Web3Forms, sent and failed states.
// Without this script the form still posts to Web3Forms with the browser's own required-field checks.
(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const EMAIL = "Techdigitalsolutions@gmail.com";
  const ERROR_ICON =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

  const section = document.getElementById("contact");
  const title = document.getElementById("contact-title");
  const success = document.getElementById("contact-success");
  const status = form.querySelector(".contact-form__status");
  const submit = form.querySelector(".contact-form__submit");
  const planSelect = form.querySelector("#cf-plan");
  const needSelect = form.querySelector("#cf-need");

  form.noValidate = true;

  // Pre-select the plan and what the visitor needs: from ?plan= and ?need= in the address,
  // and from links on this page that carry data-plan or data-need ("Choose Basic", "Ask about support")
  const pick = (select, attr, key) => {
    if (!select || !key) return;
    const option = select.querySelector(`option[${attr}="${CSS.escape(key.toLowerCase())}"]`);
    if (option) select.value = option.value;
  };

  const params = new URLSearchParams(location.search);
  pick(planSelect, "data-plan", params.get("plan"));
  pick(needSelect, "data-need", params.get("need"));

  const reduceMotion = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.classList.contains("force-motion");

  document.querySelectorAll("a[data-plan], a[data-need]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const query = new URLSearchParams();
      const { plan, need } = link.dataset;
      if (plan) {
        pick(planSelect, "data-plan", plan);
        query.set("plan", plan);
      }
      if (need) {
        pick(needSelect, "data-need", need);
        query.set("need", need);
      }
      history.replaceState(null, "", `?${query}#contact`);
      // With Lenis running (motion.js), its own link handling scrolls to #contact
      if (!window.lenis) section.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" });
      title.focus({ preventScroll: true });
    });
  });

  // Field checks
  const checks = [
    { input: form.querySelector("#cf-name"), valid: (v) => v.trim().length > 0 },
    { input: form.querySelector("#cf-email"), valid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) },
    { input: form.querySelector("#cf-message"), valid: (v) => v.trim().length > 0 },
  ];

  const setInvalid = (input, invalid) => {
    const field = input.closest(".field");
    const errorId = field.querySelector(".field__error").id;
    const describedBy = (input.getAttribute("aria-describedby") || "").split(" ").filter((id) => id && id !== errorId);
    if (invalid) describedBy.push(errorId);

    field.classList.toggle("is-invalid", invalid);
    if (invalid) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    if (describedBy.length) input.setAttribute("aria-describedby", describedBy.join(" "));
    else input.removeAttribute("aria-describedby");
  };

  let triedOnce = false;
  const validate = () => {
    const invalid = [];
    checks.forEach(({ input, valid }) => {
      const bad = !valid(input.value);
      setInvalid(input, bad);
      if (bad) invalid.push(input);
    });
    return invalid;
  };

  // After the first try, errors clear as soon as a field is fixed
  checks.forEach(({ input, valid }) => {
    input.addEventListener("input", () => {
      if (triedOnce && valid(input.value)) setInvalid(input, false);
    });
  });

  // Sending
  let sending = false;
  const setSending = (on) => {
    sending = on;
    submit.setAttribute("aria-disabled", String(on));
    submit.textContent = on ? say("Sending…", "A enviar…") : say("Send message", "Enviar mensagem");
  };

  const showError = () => {
    const heading = say("Your message wasn't sent.", "A sua mensagem não foi enviada.");
    const help = say(
      "Check your connection and try again, or email us at",
      "Verifique a sua ligação e tente novamente, ou escreva para"
    );
    status.innerHTML =
      `<div class="notice notice--error">${ERROR_ICON}<span><strong>${heading}</strong> ` +
      `${help} <a href="mailto:${EMAIL}">${EMAIL}</a>.</span></div>`;
  };

  const showSuccess = () => {
    const name = form.querySelector("#cf-name").value.trim().split(/\s+/)[0];
    success.querySelector("[data-success-name]").textContent = name ? `, ${name}` : "";
    success.querySelector("[data-success-email]").textContent = form.querySelector("#cf-email").value.trim();
    form.hidden = true;
    success.hidden = false;
    success.querySelector("h3").focus();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    triedOnce = true;
    status.innerHTML = "";
    const invalid = validate();
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    setSending(true);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) throw new Error(data.message || `HTTP ${response.status}`);
      showSuccess();
    } catch {
      showError();
    } finally {
      setSending(false);
    }
  });

  // "Send another message"
  success.querySelector("[data-contact-reset]").addEventListener("click", () => {
    const plan = planSelect.value;
    form.reset();
    planSelect.value = plan;
    triedOnce = false;
    checks.forEach(({ input }) => setInvalid(input, false));
    success.hidden = true;
    form.hidden = false;
    form.querySelector("#cf-name").focus();
  });
})();
