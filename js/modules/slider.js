(() => {
window.HL = window.HL || {};
const { hideSplit, showSplit } = window.HL.split;

const SLIDE_DURATION = 7000;

function initSlider() {
  const slider = document.querySelector("[data-slider]");
  if (!slider) return;

  const slides = [...slider.querySelectorAll("[data-slide]")];
  const buttons = [...slider.querySelectorAll("[data-slide-button]")];
  const progressBars = [...slider.querySelectorAll("[data-slide-progress]")];
  const splitRoots = [...slider.querySelectorAll("[data-slider-split]")];
  if (!slides.length) return;

  let index = 0;
  let progress = 0;
  let startedAt = performance.now();
  let timer = 0;

  const updateBars = () => {
    progressBars.forEach((bar, i) => {
      bar.style.width = i < index ? "100%" : i === index ? `${progress * 100}%` : "0%";
    });
  };

  const updateSlides = () => {
    slides.forEach((slide, i) => {
      if (i === index) {
        slide.classList.remove("pointer-events-none", "opacity-0");
        slide.classList.add("opacity-100");
      } else {
        slide.classList.remove("opacity-100");
        slide.classList.add("pointer-events-none", "opacity-0");
      }
    });

    buttons.forEach((button, i) => {
      if (i === index) {
        button.classList.remove("w-6", "hover:bg-white/40");
        button.classList.add("w-12");
      } else {
        button.classList.remove("w-12");
        button.classList.add("w-6", "hover:bg-white/40");
      }
    });
  };

  const restartTimer = () => {
    window.clearInterval(timer);
    progress = 0;
    startedAt = performance.now();
    updateBars();
    timer = window.setInterval(() => {
      progress = Math.min(1, (performance.now() - startedAt) / SLIDE_DURATION);
      updateBars();
      if (progress >= 1) {
        goTo((index + 1) % slides.length);
      }
    }, 50);
  };

  const restartSplit = () => {
    splitRoots.forEach((root) => hideSplit(root));
    const activeRoot = slides[index]?.querySelector("[data-slider-split]");
    if (!activeRoot) return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => showSplit(activeRoot));
    });
  };

  function goTo(nextIndex) {
    if (nextIndex === index) return;
    index = nextIndex;
    updateSlides();
    restartTimer();
    restartSplit();
  }

  buttons.forEach((button, i) => {
    button.addEventListener("click", () => goTo(i));
  });

  updateSlides();
  restartTimer();
  // The initial slide is animated by the regular SplitText observers.
  slider.dataset.sliderReady = "true";
}

window.HL.slider = { initSlider };
})();
