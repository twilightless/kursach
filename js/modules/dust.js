(() => {
window.HL = window.HL || {};

function makeParticle(width, height) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.6 + Math.random() * 1.4,
    vy: -(0.05 + Math.random() * 0.15),
    vx: (Math.random() - 0.5) * 0.05,
    a: 0.1 + Math.random() * 0.25,
    phase: Math.random() * Math.PI * 2,
    freq: 0.005 + Math.random() * 0.01,
  };
}

function initCanvas(canvas, density, color) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isLargeViewport = window.innerWidth >= 1920 || window.innerHeight >= 1200;
  const dpr = Math.min(window.devicePixelRatio || 1, isLargeViewport ? 1.5 : 2);
  let width = 0;
  let height = 0;

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    width = parent.clientWidth;
    height = parent.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  const resizeObserver = new ResizeObserver(resize);
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

  const count = isLargeViewport ? Math.round(density * 0.8) : density;
  const particles = Array.from({ length: count }, () => makeParticle(width, height));

  let raf = 0;
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(50, now - last);
    last = now;
    ctx.clearRect(0, 0, width, height);

    for (const particle of particles) {
      particle.phase += particle.freq * dt;
      particle.x += (particle.vx + Math.sin(particle.phase) * 0.2) * (dt / 16);
      particle.y += particle.vy * (dt / 16);

      if (particle.y < -5 || particle.x < -5 || particle.x > width + 5) {
        Object.assign(particle, makeParticle(width, height), { y: height + 5 });
      }

      ctx.beginPath();
      ctx.fillStyle = `rgba(${color}, ${particle.a})`;
      ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = window.requestAnimationFrame(loop);
  };
  raf = window.requestAnimationFrame(loop);

  const onVisibility = () => {
    if (document.hidden) {
      window.cancelAnimationFrame(raf);
    } else {
      last = performance.now();
      raf = window.requestAnimationFrame(loop);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    window.cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

function initDust() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("[data-dust]").forEach((canvas) => {
    const density = Number(canvas.dataset.density || 30);
    initCanvas(canvas, density, "217, 84, 43");
  });
}

window.HL.dust = { initDust };
})();
