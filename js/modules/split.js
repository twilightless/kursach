(() => {
window.HL = window.HL || {};

const HIDDEN_CHAR = ["opacity-0", "translate-y-[0.4em]", "blur-[6px]"];
const VISIBLE_CHAR = ["opacity-100", "translate-y-0", "blur-0"];
const observed = new WeakSet();

function charsOf(root) {
  return root.querySelectorAll(".will-change-\\[transform\\,opacity\\,filter\\]");
}

function showSplit(root) {
  if (!root) return;
  charsOf(root).forEach((char) => {
    char.classList.remove(...HIDDEN_CHAR);
    char.classList.add(...VISIBLE_CHAR);
  });
}

function hideSplit(root) {
  if (!root) return;
  charsOf(root).forEach((char) => {
    char.classList.remove(...VISIBLE_CHAR);
    char.classList.add(...HIDDEN_CHAR);
  });
}

function restartSplit(root) {
  if (!root) return;
  hideSplit(root);
  void root.offsetWidth;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => showSplit(root));
  });
}

function initSplits(scope = document) {
  const roots = scope.querySelectorAll("[data-split]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  roots.forEach((root) => {
    if (observed.has(root)) return;

    if (reducedMotion) {
      charsOf(root).forEach((char) => {
        char.style.transitionDelay = "0ms";
      });
      showSplit(root);
      observed.add(root);
      return;
    }

    if (!("IntersectionObserver" in window)) {
      showSplit(root);
      observed.add(root);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          showSplit(root);
          observer.disconnect();
          break;
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(root);
    observed.add(root);
  });
}

window.HL.split = { showSplit, hideSplit, restartSplit, initSplits };
})();
