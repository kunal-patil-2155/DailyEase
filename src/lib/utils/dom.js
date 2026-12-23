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

/**
 * Wire up Share Result button to copy a shareable URL with query parameters.
 * @param {HTMLButtonElement | null} btn
 * @param {() => string} getQueryString
 */
export function bindShareButton(btn, getQueryString) {
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const query = getQueryString();
    const url = query
      ? `${window.location.origin}${window.location.pathname}?${query}`
      : `${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(url);
      const original = btn.textContent;
      btn.textContent = 'Link Copied!';
      setTimeout(() => {
        btn.textContent = original;
      }, 1500);
    } catch {
      btn.textContent = 'Copy unavailable';
    }
  });
}

/**
 * Wire up Print Result button.
 * @param {HTMLButtonElement | null} btn
 */
export function bindPrintButton(btn) {
  if (!btn) return;
  btn.addEventListener('click', () => {
    window.print();
  });
}

/**
 * Build a URLSearchParams query string from a plain object, omitting empty values.
 * @param {Record<string, string | number | boolean | null | undefined>} params
 * @returns {string}
 */
export function buildQueryString(params) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      sp.set(k, String(v));
    }
  }
  return sp.toString();
}

/**
 * Read safe query parameters from window.location.search for allowed keys.
 * @param {string[]} allowedKeys
 * @returns {Record<string, string>}
 */
export function readQueryParams(allowedKeys) {
  if (typeof window === 'undefined' || !window.location.search) return {};
  const sp = new URLSearchParams(window.location.search);
  const out = {};
  for (const key of allowedKeys) {
    if (sp.has(key)) {
      const val = sp.get(key);
      const maxLen = key === 'rows' ? 2000 : 200;
      if (val !== null && val.length <= maxLen) {
        out[key] = val;
      }
    }
  }
  return out;
}

/**
 * Debounced live recalculation helper.
 * @param {HTMLFormElement} form
 * @param {() => void} onRecalc
 * @param {number} [delayMs=180]
 */
export function bindLiveRecalc(form, onRecalc, delayMs = 180) {
  let timer = null;
  const trigger = () => {
    clearTimeout(timer);
    timer = setTimeout(onRecalc, delayMs);
  };
  form.addEventListener('input', trigger);
  form.addEventListener('change', trigger);
}
