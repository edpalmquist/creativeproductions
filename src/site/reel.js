// The two exports share the same cuts and timestamps. Select just one before
// requesting any video, and resume at the same frame on device rotation.
export function playReel(video, active = () => true) {
  const portrait = matchMedia("(max-aspect-ratio: 2/3)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.querySelector(".motion-toggle");
  let paused = false;
  let resumeAt = 0;

  function update() {
    toggle.hidden = reduced.matches || !!navigator.connection?.saveData;
    if (toggle.hidden || document.hidden || paused || !active()) {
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
  return update;
}
