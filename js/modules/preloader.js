(() => {
window.HL = window.HL || {};

const KEY = "hl_preloaded";
const MIN_DURATION = 1400;

function initPreloader() {
  const preloader = document.querySelector("[data-preloader]");
  if (!preloader) return;

  let preloaded = false;
  try {
    preloaded = Boolean(sessionStorage.getItem(KEY));
  } catch {
    preloaded = false;
  }

  if (preloaded) {
    preloader.remove();
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    return;
  }

  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  const bar = preloader.querySelector("[data-preloader-progress]");
  const start = Date.now();
  let loaded = document.readyState === "complete";
  let progress = 0;

  const onLoad = () => {
    loaded = true;
  };
  window.addEventListener("load", onLoad);

  const tick = window.setInterval(() => {
    const elapsed = Date.now() - start;
    const timeProgress = Math.min(1, elapsed / MIN_DURATION);
    const target = loaded ? timeProgress : Math.min(timeProgress, 0.9);
    progress = Math.max(progress, target);
    if (bar) bar.style.width = `${progress * 100}%`;

    if (loaded && elapsed >= MIN_DURATION) {
      window.clearInterval(tick);
      if (bar) bar.style.width = "100%";
      preloader.classList.add("opacity-0");
      window.setTimeout(() => {
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {
          // The preloader can still be dismissed without storage access.
        }
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        preloader.remove();
      }, 600);
    }
  }, 40);
}

window.HL.preloader = { initPreloader };
})();
