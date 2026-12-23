// The two exports share the same cuts and timestamps. Select just one before
// requesting any video, and resume at the same frame on device rotation.
function playReel(video) {
  const portrait = matchMedia("(max-aspect-ratio: 2/3)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.querySelector(".motion-toggle");
  let paused = false;
  let resumeAt = 0;

  function update() {
    toggle.hidden = reduced.matches || !!navigator.connection?.saveData;
    if (toggle.hidden || document.hidden || paused) {
      video.pause();
      return;
    }
    const src = portrait.matches ? "/hero-portrait.mp4" : "/hero.mp4";
    if (video.getAttribute("src") !== src) {
      resumeAt = video.currentTime || resumeAt;
      video.classList.remove("playing");
      video.src = src;
    }
    video.muted = true;
    video.play().catch(() => { /* Keep the still if autoplay is unavailable. */ });
  }

  video.addEventListener("loadedmetadata", () => {
    if (resumeAt) video.currentTime = resumeAt;
    resumeAt = 0;
  });
  video.addEventListener("playing", () => video.classList.add("playing"));
  video.addEventListener("error", () => video.classList.remove("playing"));
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.textContent = paused ? "Resume background motion" : "Pause background motion";
    update();
  });
  portrait.addEventListener("change", update);
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pageshow", update);
  update();
}

function setupContact(form) {
  const response = document.querySelector(".response");
  const button = form.querySelector("button");
  const message = form.elements.namedItem("message");
  message.addEventListener("input", () => {
    message.setCustomValidity(message.value.trim() ? "" : "Tell us a little about the project.");
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    // Netlify adds form-name when it detects this static form at deploy time.
    // Local previews and sites awaiting detection must not claim delivery.
    if (!form.elements.namedItem("form-name")) {
      response.textContent = "This form isn’t connected yet. Please email us directly.";
      return;
    }
    button.disabled = true;
    button.textContent = "Sending…";
    response.textContent = "";
    try {
      const result = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)),
      });
      if (!result.ok) throw new Error("Form submission failed");
      form.hidden = true;
      form.reset();
      response.textContent = "Thanks for getting in touch. We’ll get back to you by email.";
      response.focus();
    } catch {
      response.textContent = "We couldn’t send your message. Please try again or email us directly.";
    } finally {
      button.disabled = false;
      button.textContent = "Send us a message";
    }
  });
}

const video = document.querySelector(".film video");
const contact = document.querySelector('form[name="contact"]');
if (video) {
  const oldLinks = { "#intro": "/about/", "#about": "/about/", "#bid": "/contact/", "#contact": "/contact/" };
  if (oldLinks[location.hash]) location.replace(oldLinks[location.hash]);
  else playReel(video);
}
if (contact) setupContact(contact);
