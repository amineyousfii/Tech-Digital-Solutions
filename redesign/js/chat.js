// Chat assistant for the redesign. Same proxy and limits as the live site's app.js.
// Messages go to worker/chat-proxy.js (Cloudflare Workers AI). The worker only accepts requests
// from the origins in its ALLOWED_ORIGINS, so from a local preview it answers "Origin not allowed."
(() => {
  // Leave empty to hide the chat entirely rather than send messages nowhere
  const CHAT_API_URL = "https://tds-chat.techdigitalsolutions.workers.dev";
  const REQUEST_TIMEOUT_MS = 20000;
  const MAX_HISTORY_TURNS = 10;
  // Must stay under MAX_BODY_BYTES in worker/chat-proxy.js once base64-encoded (x 4/3)
  const MAX_FILE_BYTES = 4 * 1024 * 1024;
  // Same list as ALLOWED_IMAGE_TYPES in worker/chat-proxy.js
  const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
  const CHAT_UNAVAILABLE =
    "Sorry, the assistant is unavailable right now. Please use the contact form or email Techdigitalsolutions@gmail.com.";

  const toggle = document.querySelector("[data-chat-toggle]");
  const panel = document.getElementById("chat-panel");
  if (!toggle || !panel || !CHAT_API_URL) return;

  const label = toggle.querySelector("[data-chat-label]");
  const body = panel.querySelector("[data-chat-body]");
  const log = panel.querySelector("[data-chat-log]");
  const suggestions = panel.querySelector("[data-chat-suggestions]");
  const form = panel.querySelector("[data-chat-form]");
  const input = panel.querySelector("[data-chat-input]");
  const send = panel.querySelector("[data-chat-send]");
  const fileInput = panel.querySelector("[data-chat-file]");
  const attachment = panel.querySelector("[data-chat-attachment]");
  const preview = attachment.querySelector("img");

  const phone = matchMedia("(max-width: 37.49rem)");
  const reduceMotion = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.classList.contains("force-motion");

  toggle.hidden = false;

  // Opening and closing
  const outside = [...document.body.children].filter(
    (el) => el !== panel && el !== toggle && el.tagName !== "SCRIPT"
  );
  const isOpen = () => !panel.hidden;

  // On phones the chat covers the page, so the page behind it is made inert and stops scrolling
  const applyFullScreen = () => {
    const covering = isOpen() && phone.matches;
    for (const el of outside) el.inert = covering;
    document.documentElement.classList.toggle("no-scroll", covering);
  };

  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Close chat" : "Ask a question";
    applyFullScreen();
    if (open) {
      input.focus();
      scrollToEnd();
    }
  };

  const close = () => {
    const hadFocus = panel.contains(document.activeElement);
    setOpen(false);
    if (hadFocus || phone.matches) toggle.focus();
  };

  toggle.addEventListener("click", () => (isOpen() ? close() : setOpen(true)));
  panel.querySelector("[data-chat-close]").addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) close();
  });
  phone.addEventListener("change", applyFullScreen);

  // Messages
  const scrollToEnd = () => body.scrollTo({ top: body.scrollHeight, behavior: reduceMotion() ? "auto" : "smooth" });

  const addMessage = (who, text, file) => {
    const msg = document.createElement("div");
    msg.className = `chat-msg chat-msg--${who}`;
    msg.textContent = text;
    if (file) {
      const img = document.createElement("img");
      img.src = `data:${file.mime_type};base64,${file.data}`;
      img.alt = "Image you sent";
      msg.appendChild(img);
    }
    log.appendChild(msg);
    scrollToEnd();
    return msg;
  };

  const addTyping = () => {
    const msg = document.createElement("div");
    msg.className = "chat-msg chat-msg--bot";
    msg.innerHTML =
      '<span class="chat-msg__typing" aria-hidden="true"><span></span><span></span><span></span></span>' +
      '<span class="visually-hidden">The assistant is typing</span>';
    log.appendChild(msg);
    scrollToEnd();
    return msg;
  };

  // The proxy asks for plain text; this catches any Markdown that slips through
  const toPlainText = (text) =>
    text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/^#{1,6}[ \t]+/gm, "")
      .replace(/^[ \t]*[*-][ \t]+/gm, "• ")
      .trim();

  const chatHistory = []; // text-only turns; an attachment is sent once, with its own message
  let awaitingReply = false;
  let pendingFile = null; // { data, mime_type }
  let readingFile = false;
  let fileSelectionId = 0;

  const setBusy = (busy) => {
    awaitingReply = busy;
    send.setAttribute("aria-disabled", String(busy));
  };

  const ask = async (message, file) => {
    const bubble = addTyping();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, file, history: chatHistory.slice(-MAX_HISTORY_TURNS) }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));
      // The worker writes its 400, 413, 429 and 500 errors for visitors; 403 and 405 are only for us
      const visitorError = [400, 413, 429, 500].includes(response.status) && data.error;
      if (!response.ok || typeof data.reply !== "string") throw new Error(visitorError || CHAT_UNAVAILABLE);

      const reply = toPlainText(data.reply);
      bubble.textContent = reply || CHAT_UNAVAILABLE;
      // Only completed, non-empty exchanges enter the history, so one bad turn can't break the next requests
      if (reply) chatHistory.push({ role: "user", text: message }, { role: "model", text: reply });
    } catch (error) {
      // Our own errors carry a message meant for visitors; network and timeout errors don't
      bubble.textContent = error.name === "Error" ? error.message : CHAT_UNAVAILABLE;
      bubble.classList.add("chat-msg--error");
    } finally {
      clearTimeout(timeout);
      setBusy(false);
      scrollToEnd();
    }
  };

  const submit = (text) => {
    const message = text.trim();
    if (!message || awaitingReply || readingFile) return;

    const file = pendingFile;
    clearAttachment();
    suggestions.hidden = true;
    input.value = "";
    autosize();
    setBusy(true);
    addMessage("user", message, file);
    ask(message, file);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  // Enter sends on wider screens; Shift+Enter adds a line. Phones keep Enter for new lines.
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing && !phone.matches) {
      event.preventDefault();
      submit(input.value);
    }
  });

  const autosize = () => {
    input.style.height = "auto";
    input.style.height = `${input.scrollHeight + 2}px`;
  };
  input.addEventListener("input", autosize);

  suggestions.addEventListener("click", (event) => {
    const chip = event.target.closest(".chat__chip");
    if (chip) {
      submit(chip.textContent);
      input.focus();
    }
  });

  // Image attachments
  const clearAttachment = () => {
    fileSelectionId++;
    readingFile = false;
    pendingFile = null;
    attachment.hidden = true;
    preview.src = "data:,";
  };

  panel.querySelector("[data-chat-attach]").addEventListener("click", () => fileInput.click());
  panel.querySelector("[data-chat-remove]").addEventListener("click", () => {
    clearAttachment();
    input.focus();
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type) || file.size > MAX_FILE_BYTES) {
      addMessage("bot", `Please choose a PNG, JPEG or WebP image smaller than ${MAX_FILE_BYTES / 1024 / 1024} MB.`).classList.add("chat-msg--error");
      return;
    }

    const selectionId = ++fileSelectionId;
    readingFile = true;
    const reader = new FileReader();
    reader.onerror = () => {
      if (selectionId !== fileSelectionId) return;
      readingFile = false;
      addMessage("bot", "That image couldn't be read. Please try another one.").classList.add("chat-msg--error");
    };
    reader.onload = () => {
      if (selectionId !== fileSelectionId) return;
      readingFile = false;
      preview.src = reader.result;
      attachment.hidden = false;
      pendingFile = { data: String(reader.result).split(",")[1], mime_type: file.type };
    };
    reader.readAsDataURL(file);
  });
})();
