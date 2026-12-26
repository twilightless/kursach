(() => {
window.HL = window.HL || {};

const SUCCESS_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" height="20" width="20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd"></path></svg>`;

const ERROR_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" height="20" width="20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd"></path></svg>`;

function ensureToaster() {
  let toaster = document.querySelector("[data-sonner-toaster]");
  if (toaster) return toaster;

  toaster = document.createElement("ol");
  toaster.dir = "ltr";
  toaster.tabIndex = -1;
  toaster.dataset.sonnerToaster = "true";
  toaster.dataset.sonnerTheme = "dark";
  toaster.dataset.yPosition = "bottom";
  toaster.dataset.xPosition = "right";
  toaster.style.cssText =
    "--front-toast-height: 53.5px; --width: 356px; --gap: 14px; --offset-top: 24px; --offset-right: 24px; --offset-bottom: 24px; --offset-left: 24px; --mobile-offset-top: 16px; --mobile-offset-right: 16px; --mobile-offset-bottom: 16px; --mobile-offset-left: 16px;";
  document.body.append(toaster);
  return toaster;
}

function showToast(type, message) {
  const toaster = ensureToaster();
  const toast = document.createElement("li");
  toast.tabIndex = 0;
  toast.dataset.sonnerToast = "";
  toast.dataset.styled = "true";
  toast.dataset.mounted = "true";
  toast.dataset.promise = "false";
  toast.dataset.swiped = "false";
  toast.dataset.removed = "false";
  toast.dataset.visible = "true";
  toast.dataset.yPosition = "bottom";
  toast.dataset.xPosition = "right";
  toast.dataset.index = "0";
  toast.dataset.front = "true";
  toast.dataset.swiping = "false";
  toast.dataset.dismissible = "true";
  toast.dataset.type = type;
  toast.dataset.swipeOut = "false";
  toast.dataset.expanded = "false";
  toast.style.cssText = "--index: 0; --toasts-before: 0; --z-index: 1; --offset: 0px; --initial-height: 53.5px;";

  const icon = document.createElement("div");
  icon.dataset.icon = "";
  icon.innerHTML = type === "error" ? ERROR_ICON : SUCCESS_ICON;

  const content = document.createElement("div");
  content.dataset.content = "";
  const title = document.createElement("div");
  title.dataset.title = "";
  title.textContent = message;
  content.append(title);

  toast.append(icon, content);
  toaster.append(toast);

  window.setTimeout(() => {
    toast.dataset.visible = "false";
    toast.dataset.removed = "true";
    window.setTimeout(() => {
      toast.remove();
      if (!toaster.querySelector("[data-sonner-toast]")) toaster.remove();
    }, 350);
  }, 4000);
}

window.HL.toast = { showToast };
})();
