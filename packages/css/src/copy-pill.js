// The behaviour of the copy pill (primitives/copy-pill.css): a button carrying the text to copy in data-copy. After a
// click it shows a tick for a moment (data-copied) and tells screen readers it was copied.
//
//   import { initCopyPills } from "@fishjam-cloud/design-system/copy-pill.js";
//   initCopyPills(); // every [data-copy] in the document

const COPIED_MS = 1600;

/** Copies text: the async Clipboard API, falling back to a hidden textarea. Call it before any other await. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const fallback = document.createElement("textarea");
    fallback.value = text;
    fallback.style.position = "fixed";
    fallback.style.opacity = "0";
    document.body.appendChild(fallback);
    fallback.select();
    document.execCommand("copy");
    fallback.remove();
  }
}

/**
 * Starts one pill. `signal` (optional) removes its timer when the page is torn down.
 * @param {HTMLElement} button
 * @param {AbortSignal} [signal]
 */
export function initCopyPill(button, signal) {
  const label = button.getAttribute("aria-label");
  const status = button.querySelector("[data-copy-status]");
  let timer;

  button.addEventListener(
    "click",
    async () => {
      await copyText(button.dataset.copy ?? "");
      button.dataset.copied = "true";
      button.setAttribute("aria-label", "Copied");
      if (status) status.textContent = "Copied";
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.dataset.copied = "false";
        if (label) button.setAttribute("aria-label", label);
        if (status) status.textContent = "";
      }, COPIED_MS);
    },
    { signal },
  );

  signal?.addEventListener("abort", () => clearTimeout(timer));
}

/** Starts every pill ([data-copy]) inside `root`. */
export function initCopyPills(root = document, signal) {
  for (const button of root.querySelectorAll("[data-copy]"))
    initCopyPill(button, signal);
}
