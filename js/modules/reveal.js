(() => {
window.HL = window.HL || {};

const observed = new WeakMap();

function revealElement(element) {
  element.style.transform = "translate3d(0,0,0)";
  element.style.opacity = "1";
}

function initReveals(scope = document) {
  const elements = scope.querySelectorAll("[data-reveal]");
  elements.forEach((element) => {
    if (observed.has(element)) return;

    if (!("IntersectionObserver" in window)) {
      revealElement(element);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          revealElement(element);
          observer.disconnect();
          break;
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );

    observed.set(element, observer);
    observer.observe(element);
  });
}

function resetReveal(element) {
  const observer = observed.get(element);
  if (observer) {
    observer.disconnect();
    observed.delete(element);
  }
  const delay = element.style.transitionDelay || "0ms";
  const y = element.dataset.revealY || "24";
  element.style.cssText = `transition-delay:${delay};transform:translate3d(0,${y}px,0);opacity:0`;
  initReveals(element.parentElement || document);
}

window.HL.reveal = { revealElement, initReveals, resetReveal };
})();
