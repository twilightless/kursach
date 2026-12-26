(() => {
window.HL = window.HL || {};
const { toggleSound } = window.HL.sound;

const SHOWN = ["translate-y-0", "opacity-100", "bg-black/70", "backdrop-blur-md", "border-b", "border-white/5"];
const HIDDEN = ["pointer-events-none", "-translate-y-full", "opacity-0"];

function initHeader() {
  const header = document.querySelector("[data-site-header]");
  if (!header) return;

  const update = () => {
    const scrolled = window.scrollY > 40;
    if (scrolled) {
      header.classList.remove(...HIDDEN);
      header.classList.add(...SHOWN);
    } else {
      header.classList.remove(...SHOWN);
      header.classList.add(...HIDDEN);
    }
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("load", update);

  const soundToggle = document.querySelector("[data-sound-toggle]");
  soundToggle?.addEventListener("click", toggleSound);

  const menu = document.querySelector("[data-mobile-menu]");
  if (!menu) return;

  const menuLinks = [...menu.querySelectorAll("nav a")];
  const overlay = menu.querySelector("[data-menu-overlay]");
  const closeButton = menu.querySelector("[data-menu-close]");
  const openButton = document.querySelector("[data-menu-open]");
  let previousOverflow = "";

  const setLinks = (open) => {
    menuLinks.forEach((link, index) => {
      link.style.transitionDelay = open ? `${100 + index * 60}ms` : "0ms";
      link.style.transform = open ? "translateX(0)" : "translateX(-20px)";
      link.style.opacity = open ? "1" : "0";
      link.style.transitionProperty = "opacity, transform, color";
      link.style.transitionDuration = "500ms";
    });
  };

  const open = () => {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menu.classList.remove("opacity-0", "pointer-events-none");
    menu.classList.add("opacity-100", "pointer-events-auto");
    setLinks(true);
  };

  const close = () => {
    menu.classList.remove("opacity-100", "pointer-events-auto");
    menu.classList.add("opacity-0", "pointer-events-none");
    setLinks(false);
    document.body.style.overflow = previousOverflow;
  };

  openButton?.addEventListener("click", open);
  closeButton?.addEventListener("click", close);
  overlay?.addEventListener("click", close);
  menuLinks.forEach((link) => link.addEventListener("click", close));
}

window.HL.header = { initHeader };
})();
