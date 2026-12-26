(() => {
window.HL = window.HL || {};
const { setBackgroundMuted } = window.HL.sound;

const ACTIVE_THUMB = ["border-accent", "bg-accent/10"];
const INACTIVE_THUMB = ["border-white/10", "bg-white/5"];

let activeDialog = null;

function setThumbState(thumb, active) {
  if (active) {
    thumb.classList.remove(...INACTIVE_THUMB);
    thumb.classList.add(...ACTIVE_THUMB);
  } else {
    thumb.classList.remove(...ACTIVE_THUMB);
    thumb.classList.add(...INACTIVE_THUMB);
  }
}

function attachVideo(video) {
  if (!video || video.dataset.audioBound === "1") return;
  video.dataset.audioBound = "1";
  video.addEventListener("play", () => setBackgroundMuted(true));
  video.addEventListener("pause", () => setBackgroundMuted(false));
  video.addEventListener("ended", () => setBackgroundMuted(false));
}

function removeFullscreen() {
  document.querySelector("[data-devlog-fullscreen]")?.remove();
}

function openFullscreen(image) {
  if (!image) return;
  removeFullscreen();
  const layer = document.createElement("div");
  layer.dataset.devlogFullscreen = "";
  layer.className = "fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4";
  layer.style.pointerEvents = "auto";
  const img = document.createElement("img");
  img.src = image.src;
  img.alt = image.alt || "";
  img.className = "max-h-[95vh] max-w-[95vw] object-contain";
  layer.append(img);
  layer.addEventListener("click", removeFullscreen);
  document.body.append(layer);
}

function restoreBodyScroll(state) {
  if (!state) return;
  document.body.style.overflow = state.overflow;
  document.body.style.marginRight = state.marginRight;
  document.body.style.position = state.position;
  document.body.style.pointerEvents = state.pointerEvents;
  delete document.body.dataset.scrollLocked;
}

function lockBodyScroll() {
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  const state = {
    overflow: document.body.style.overflow,
    marginRight: document.body.style.marginRight,
    position: document.body.style.position,
    pointerEvents: document.body.style.pointerEvents,
  };
  if (scrollbar > 0) document.body.style.marginRight = `${scrollbar}px`;
  document.body.style.position = "relative";
  document.body.style.overflow = "hidden";
  document.body.style.pointerEvents = "none";
  document.body.dataset.scrollLocked = "1";
  return state;
}

function closeDialog() {
  if (!activeDialog) return;
  const dialog = activeDialog;
  activeDialog = null;
  removeFullscreen();
  setBackgroundMuted(false);

  const layer = dialog.layer;
  layer.querySelectorAll("[data-state='open']").forEach((element) => {
    element.setAttribute("data-state", "closed");
  });

  window.setTimeout(() => {
    layer.remove();
    restoreBodyScroll(dialog.scrollState);
    dialog.keyHandler && document.removeEventListener("keydown", dialog.keyHandler);
  }, 220);
}

function setSelectedMedia(dialog, index) {
  const media = dialog.media[index];
  if (!media) return;
  const current = dialog.layer.querySelector("[data-main-media]");
  if (!current) return;
  const holder = document.createElement("div");
  holder.innerHTML = media;
  const next = holder.firstElementChild;
  if (!next) return;
  current.replaceWith(next);
  dialog.index = index;

  dialog.thumbs.forEach((thumb, i) => setThumbState(thumb, i === index));
  removeFullscreen();
  next.querySelectorAll("video").forEach(attachVideo);
  next.querySelectorAll("video").forEach((video) => {
    if (!video.paused) setBackgroundMuted(true);
  });
}

function openDialog(updateIndex) {
  if (activeDialog) closeDialog();
  const source = window.HL_DATA?.devlogTemplates?.[updateIndex];
  const media = window.HL_DATA?.devlogMedia?.[updateIndex] || [];
  if (!source) return;

  const holder = document.createElement("div");
  holder.innerHTML = source;
  const layer = holder.firstElementChild;
  if (!layer) return;
  document.body.append(layer);

  const overlay = layer.querySelector("div.fixed.inset-0.z-50");
  const dialog = layer.querySelector("[role='dialog']");
  const thumbs = [...layer.querySelectorAll("[data-devlog-thumb]")];
  const closeButtons = [...layer.querySelectorAll("[data-devlog-close]")];

  const state = {
    layer,
    media,
    thumbs,
    index: 0,
    scrollState: lockBodyScroll(),
    keyHandler: null,
  };
  activeDialog = state;

  overlay?.addEventListener("click", closeDialog);
  closeButtons.forEach((button) => button.addEventListener("click", closeDialog));

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener("click", () => setSelectedMedia(state, index));
  });

  layer.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-devlog-close]")) return;
    const imageButton = target.closest("[data-main-media] button");
    if (imageButton) {
      const image = imageButton.querySelector("img");
      if (image) openFullscreen(image);
    }
  });

  layer.querySelectorAll("[data-main-media] video").forEach(attachVideo);
  layer.querySelectorAll("[data-main-media] video").forEach((video) => {
    if (!video.paused) setBackgroundMuted(true);
  });

  state.keyHandler = (event) => {
    if (event.key === "Escape") {
      closeDialog();
      return;
    }
    if (event.key !== "Tab" || !dialog) return;

    const focusable = [
      ...dialog.querySelectorAll("a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex='-1'])"),
    ].filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener("keydown", state.keyHandler);

  const focusTarget = layer.querySelector("[data-main-media] button, [data-main-media] video") || dialog;
  focusTarget?.focus();
}

function initDevlogs() {
  document.querySelectorAll("[data-devlog-card]").forEach((card) => {
    card.addEventListener("click", () => openDialog(Number(card.dataset.devlogCard)));
  });
}

window.HL.devlogs = { initDevlogs };
})();
