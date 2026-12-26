(() => {
window.HL = window.HL || {};

const STORAGE_KEY = "hl_sound_enabled";

const VOLUME_ON = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume2 lucide-volume-2 h-5 w-5" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><path d="M16 9a5 5 0 0 1 0 6"></path><path d="M19.364 18.364a9 9 0 0 0 0-12.728"></path></svg>`;

const VOLUME_OFF = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x h-5 w-5" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><line x1="22" x2="16" y1="9" y2="15"></line><line x1="16" x2="22" y1="9" y2="15"></line></svg>`;

let enabled = false;
let audioContext = null;
let backgroundAudio = null;
let lastHover = 0;
let listenersAttached = false;

function ensureContext() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function updateButton() {
  const button = document.querySelector("[data-sound-toggle]");
  if (!button) return;
  button.setAttribute("aria-label", enabled ? "Выключить звук" : "Включить звук");
  button.innerHTML = enabled ? VOLUME_ON : VOLUME_OFF;
}

function startBackgroundAudio() {
  if (!backgroundAudio) {
    backgroundAudio = new Audio("assets/media/audio/background/placeholder.mp3");
    backgroundAudio.loop = true;
    backgroundAudio.volume = 0.4;
    backgroundAudio.muted = false;
    backgroundAudio.play().catch(() => {});
  } else {
    backgroundAudio.muted = false;
    backgroundAudio.play().catch(() => {});
  }
}

function stopBackgroundAudio() {
  if (!backgroundAudio) return;
  backgroundAudio.pause();
  backgroundAudio.muted = true;
}

function playClick() {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.05);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.15));
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 2200;
  bandpass.Q.value = 2;
  const gain = ctx.createGain();
  gain.gain.value = 0.17;
  source.connect(bandpass).connect(gain).connect(ctx.destination);
  source.start(now);
  source.stop(now + 0.08);

  const oscillator = ctx.createOscillator();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(140, now);
  oscillator.frequency.exponentialRampToValueAtTime(60, now + 0.08);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.12, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  oscillator.connect(oscGain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.1);
}

function playHover() {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHover < 80) return;
  lastHover = now;

  const ctx = ensureContext();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * 0.18);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize;
    data[i] = (Math.random() * 2 - 1) * (1 - t) * (1 - t);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 420;
  bandpass.Q.value = 4;
  const gain = ctx.createGain();
  gain.gain.value = 0.08;
  source.connect(bandpass).connect(gain).connect(ctx.destination);
  const nowCtx = ctx.currentTime;
  source.start(nowCtx);
  source.stop(nowCtx + 0.2);
}

function setBackgroundMuted(muted) {
  if (backgroundAudio) backgroundAudio.muted = muted;
}

function toggleSound() {
  enabled = !enabled;
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // localStorage can be unavailable in restricted browser contexts.
  }
  updateButton();
  if (enabled) {
    ensureContext();
    startBackgroundAudio();
  } else {
    stopBackgroundAudio();
  }
}

function attachGlobalSounds() {
  if (listenersAttached) return;
  listenersAttached = true;

  window.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest("button, a, [role='button']") : null;
      if (target && !target.closest("[data-sound-toggle]")) playClick();
    },
    true,
  );

  window.addEventListener(
    "mouseover",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest("button, a, [role='button']") : null;
      if (target && !target.closest("[data-sound-toggle]")) playHover();
    },
    true,
  );
}

function initSound() {
  try {
    enabled = localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    enabled = true;
  }

  updateButton();
  ensureContext();
  if (enabled) startBackgroundAudio();
  attachGlobalSounds();
}

window.HL.sound = { playClick, playHover, setBackgroundMuted, toggleSound, initSound };
})();
