(() => {
window.HL = window.HL || {};

let cooldown = 0;
let hideTimer = 0;

const HAT = `
<div class="pointer-events-none fixed inset-0 z-[95] flex flex-col items-center justify-center" aria-hidden="true">
  <div class="hl-howdy-hat">
    <svg viewBox="0 0 200 140" class="h-40 w-56 md:h-56 md:w-80 drop-shadow-[0_10px_30px_rgba(0,0,0,0.7)]">
      <path d="M20,110 C20,105 35,95 55,92 C60,60 75,40 100,40 C125,40 140,60 145,92 C165,95 180,105 180,110 C180,118 155,124 100,124 C45,124 20,118 20,110 Z" fill="#2b1a10" stroke="#d9542b" stroke-width="2"></path>
      <path d="M60,92 C75,88 125,88 140,92" fill="none" stroke="#d9542b" stroke-width="1.5"></path>
      <ellipse cx="100" cy="72" rx="18" ry="6" fill="#d9542b" opacity="0.9"></ellipse>
    </svg>
  </div>
  <p class="mt-6 hl-howdy-text font-display text-lg tracking-[0.3em] text-accent uppercase">Howdy, partner 🤠</p>
</div>`;

function show() {
  const now = Date.now();
  if (now - cooldown < 3000) return;
  cooldown = now;

  document.querySelector("[data-howdy]")?.remove();
  const holder = document.createElement("div");
  holder.innerHTML = HAT;
  const element = holder.firstElementChild;
  if (!element) return;
  element.dataset.howdy = "";
  document.body.append(element);
  window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    document.querySelector("[data-howdy]")?.remove();
  }, 1800);
}

function initEasterEgg() {
  let buffer = "";
  window.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement) {
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
    }
    if (event.key.length !== 1) return;
    buffer = (buffer + event.key.toLowerCase()).slice(-5);
    if (buffer === "howdy") {
      show();
      buffer = "";
    }
  });
}

window.HL.easterEgg = { initEasterEgg };
})();
