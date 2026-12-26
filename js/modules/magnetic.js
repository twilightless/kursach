(() => {
window.HL = window.HL || {};

function initMagnetic() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(pointer: coarse)").matches) return;

  document.querySelectorAll("[data-magnetic]").forEach((element) => {
    let rafId = 0;
    let tx = 0;
    let ty = 0;

    const onMove = (event) => {
      const rect = element.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 100) {
        tx = dx * 0.25;
        ty = dy * 0.25;
      } else {
        tx = 0;
        ty = 0;
      }

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        element.style.transform = `translate(${tx}px, ${ty}px)`;
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(rafId);
      element.style.transform = "translate(0, 0)";
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
  });
}

window.HL.magnetic = { initMagnetic };
})();
