/**
 * Shared DOM helpers for calculator components.
 */

/**
 * Clear all field errors inside a container.
 * @param {ParentNode} root
 */
export function clearErrors(root) {
  root.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
    el.hidden = true;
  });
  root.querySelectorAll('.input-wrap.has-error').forEach((el) => {
    el.classList.remove('has-error');
  });
  root.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
    el.removeAttribute('aria-invalid');
  });
}

/**
 * Show an inline field error and associate it with the input.
 * @param {ParentNode} root
 * @param {string} fieldName
 * @param {string} message
 */
export function showFieldError(root, fieldName, message) {
  const errEl = root.querySelector(`[data-error-for="${fieldName}"]`);
  const inputEl = root.querySelector(`[name="${fieldName}"]`);
  if (errEl) {
    errEl.textContent = message;
    errEl.hidden = false;
  }
  if (inputEl) {
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.closest('.input-wrap')?.classList.add('has-error');
  }
}

/**
 * Wire up Copy Result button with accessible status feedback.
 * @param {HTMLButtonElement | null} btn
 * @param {() => string} getText
 */
export function bindCopyButton(btn, getText) {
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const text = getText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => {
        btn.textContent = original;
      }, 1500);
    } catch {
      btn.textContent = 'Copy unavailable';
    }
  });
}
