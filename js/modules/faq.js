(() => {
window.HL = window.HL || {};
const { initReveals } = window.HL.reveal;

const ACTIVE_BUTTON = ["border-accent", "bg-accent/5"];
const INACTIVE_BUTTON = ["border-white/5", "bg-[#111112]", "hover:border-accent/40"];
const ACTIVE_ICON = ["text-accent"];
const INACTIVE_ICON = ["text-accent/80", "group-hover:text-accent"];

function prepareItems(scope) {
  scope.querySelectorAll("li").forEach((item) => {
    if (!item.firstElementChild || item.firstElementChild.tagName !== "BUTTON") return;
    item.dataset.faqItem = "";
    const button = item.firstElementChild;
    const content = item.querySelector(":scope > div.grid");
    const chevron = button.querySelector("svg");
    if (content) content.dataset.faqAnswer = "";
    if (chevron) chevron.dataset.faqChevron = "";
  });
}

function setItemOpen(item, open) {
  const button = item.firstElementChild;
  const content = item.querySelector(":scope > [data-faq-answer]");
  const chevron = item.querySelector("[data-faq-chevron]");
  if (!button || !content) return;

  if (open) {
    button.classList.remove("border-white/5", "hover:border-white/15");
    button.classList.add("border-accent/50");
    content.classList.remove("grid-rows-[0fr]", "opacity-0");
    content.classList.add("mt-2", "grid-rows-[1fr]", "opacity-100");
    chevron?.classList.add("rotate-180");
  } else {
    button.classList.remove("border-accent/50");
    button.classList.add("border-white/5", "hover:border-white/15");
    content.classList.remove("mt-2", "grid-rows-[1fr]", "opacity-100");
    content.classList.add("grid-rows-[0fr]", "opacity-0");
    chevron?.classList.remove("rotate-180");
  }
}

function openFirst(items) {
  const list = [...items];
  list.forEach((item) => setItemOpen(item, false));
  if (list[0]) setItemOpen(list[0], true);
}

function initFaq() {
  const content = document.querySelector("[data-faq-content]");
  const heading = document.querySelector("[data-faq-heading]");
  if (!content) return;

  const buttons = [...document.querySelectorAll("[data-faq-category]")];
  if (!buttons.length) return;

  let current = buttons.find((button) => button.classList.contains("border-accent"))?.dataset.faqCategory || "gameplay";
  const gameplayHtml = content.innerHTML;
  prepareItems(content);
  initReveals(content);

  const items = () => content.querySelectorAll("[data-faq-item]");

  const updateCategories = (key) => {
    buttons.forEach((button) => {
      const active = button.dataset.faqCategory === key;
      const icon = button.querySelector("svg");
      if (active) {
        button.classList.remove(...INACTIVE_BUTTON);
        button.classList.add(...ACTIVE_BUTTON);
        icon?.classList.remove(...INACTIVE_ICON);
        icon?.classList.add(...ACTIVE_ICON);
      } else {
        button.classList.remove(...ACTIVE_BUTTON);
        button.classList.add(...INACTIVE_BUTTON);
        icon?.classList.remove(...ACTIVE_ICON);
        icon?.classList.add(...INACTIVE_ICON);
      }
    });
  };

  const activate = (key) => {
    const button = buttons.find((item) => item.dataset.faqCategory === key);
    if (!button) return;
    updateCategories(key);

    const label = button.querySelector("span.font-display")?.textContent?.trim();
    if (heading && label) heading.textContent = label;

    if (key !== current) {
      const html = key === "gameplay" ? gameplayHtml : window.HL_DATA?.faq?.[key];
      if (html) {
        content.innerHTML = html;
        prepareItems(content);
        initReveals(content);
      }
      current = key;
    }

    openFirst(items());
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => activate(button.dataset.faqCategory));
  });

  content.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-faq-item] > button") : null;
    if (!button) return;
    const item = button.closest("[data-faq-item]");
    if (!item) return;
    const answer = item.querySelector("[data-faq-answer]");
    if (!answer) return;
    const isOpen = answer.classList.contains("grid-rows-[1fr]");
    if (isOpen) {
      setItemOpen(item, false);
      return;
    }
    items().forEach((other) => setItemOpen(other, false));
    setItemOpen(item, true);
  });
}

window.HL.faq = { initFaq };
})();
