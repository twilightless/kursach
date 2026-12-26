(() => {
window.HL = window.HL || {};
const { initReveals } = window.HL.reveal;
const { showToast } = window.HL.toast;

const NORMAL_BORDER = ["border-border", "hover:border-accent/40"];
const HIGHLIGHT_BORDER = ["border-accent", "shadow-[0_0_0_2px_rgba(217,84,43,0.4)]"];

function prepareRuleList(list) {
  list.querySelectorAll('[id^="rule-"]').forEach((element) => {
    if (!element.classList.contains("group/rule")) return;
    element.dataset.rule = "";

    const header = element.firstElementChild;
    const toggle = header?.querySelector("button");
    if (toggle) toggle.dataset.ruleToggle = "";

    const content = element.querySelector(":scope > div.grid");
    if (content) content.dataset.ruleContent = "";

    element
      .querySelectorAll('button[aria-label="Скопировать ссылку на правило"], button[aria-label="Скопировать ссылку"]')
      .forEach((button) => {
        button.dataset.copyRule = "";
      });
  });
}

function setRuleOpen(rule, open) {
  const content = rule.querySelector(":scope > [data-rule-content]");
  const toggle = rule.querySelector("[data-rule-toggle]");
  const chevron = toggle?.querySelector("svg");
  if (!content || !toggle) return;

  if (open) {
    content.classList.remove("grid-rows-[0fr]", "opacity-0");
    content.classList.add("grid-rows-[1fr]", "opacity-100");
    chevron?.classList.add("rotate-180", "text-accent");
  } else {
    content.classList.remove("grid-rows-[1fr]", "opacity-100");
    content.classList.add("grid-rows-[0fr]", "opacity-0");
    chevron?.classList.remove("rotate-180", "text-accent");
  }
}

function highlightRule(rule, enabled) {
  if (enabled) {
    rule.classList.remove(...NORMAL_BORDER);
    rule.classList.add(...HIGHLIGHT_BORDER);
  } else {
    rule.classList.remove(...HIGHLIGHT_BORDER);
    rule.classList.add(...NORMAL_BORDER);
  }
}

function copyRule(id) {
  if (!id) return;
  if (!navigator.clipboard?.writeText) {
    showToast("error", "Не удалось скопировать");
    return;
  }
  const url = `${window.location.origin}${window.location.pathname}#${id}`;
  navigator.clipboard.writeText(url).then(
    () => showToast("success", "Ссылка скопирована"),
    () => showToast("error", "Не удалось скопировать"),
  );
}

function initRules() {
  const list = document.querySelector("[data-rules-list]");
  const tabs = document.querySelector("[data-rules-tabs]");
  if (!list || !tabs) return;

  const tabButtons = [...tabs.querySelectorAll("[data-rule-tab]")];
  let generalHtml = list.innerHTML;
  let current = tabButtons.find((button) => button.classList.contains("text-accent"))?.dataset.ruleTab || "general";

  prepareRuleList(list);
  initReveals(list);

  const updateTabs = (key) => {
    tabButtons.forEach((button) => {
      const active = button.dataset.ruleTab === key;
      const underline = button.querySelector("span");
      if (active) {
        button.classList.remove("text-muted-foreground", "hover:text-foreground");
        button.classList.add("text-accent");
        underline?.classList.remove("scale-x-0");
        underline?.classList.add("scale-x-100");
      } else {
        button.classList.remove("text-accent");
        button.classList.add("text-muted-foreground", "hover:text-foreground");
        underline?.classList.remove("scale-x-100");
        underline?.classList.add("scale-x-0");
      }
    });
  };

  const activate = (key) => {
    if (key === current) return false;
    const html = key === "general" ? generalHtml : window.HL_DATA?.rules?.[key];
    if (!html) return false;
    current = key;
    updateTabs(key);
    list.innerHTML = html;
    prepareRuleList(list);
    initReveals(list);
    return true;
  };

  tabs.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-rule-tab]") : null;
    if (button) activate(button.dataset.ruleTab);
  });

  list.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const copyButton = target.closest("[data-copy-rule]");
    if (copyButton) {
      event.preventDefault();
      event.stopPropagation();
      copyRule(copyButton.closest('[id^="rule-"]')?.id);
      return;
    }

    const toggle = target.closest("[data-rule-toggle]");
    if (!toggle) return;
    const rule = toggle.closest("[data-rule]");
    const content = rule?.querySelector(":scope > [data-rule-content]");
    if (!rule || !content) return;
    const isOpen = content.classList.contains("grid-rows-[1fr]");
    setRuleOpen(rule, !isOpen);
  });

  const hash = window.location.hash.replace("#", "");
  if (hash.startsWith("rule-")) {
    const key = hash.split("-")[1];
    if (key && key !== current) activate(key);

    window.setTimeout(() => {
      const target = document.getElementById(hash);
      if (!target) return;
      const rule = target.closest("[data-rule]");
      if (rule) {
        setRuleOpen(rule, true);
        highlightRule(rule, true);
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => highlightRule(rule, false), 2000);
      }
    }, 400);
  }

}

window.HL.rules = { initRules };
})();
