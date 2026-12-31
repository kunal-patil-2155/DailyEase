/**
 * Shared Document Trust Report contract and DOM renderer.
 * Reports measurable source-vs-output facts without fabricating accuracy percentages.
 */

export const TRUST_STATUS = Object.freeze({
  VERIFIED: 'Verified',
  PARTIALLY_VERIFIED: 'Partially Verified',
  NOT_VERIFIED: 'Not Verified',
  WARNING: 'Warning',
});

/**
 * Create a structured, typed-by-contract conversion trust report.
 */
export function createTrustReport({
  status = TRUST_STATUS.NOT_VERIFIED,
  summary = '',
  sourceMetrics = [],
  outputMetrics = [],
  checks = [],
  limitations = [],
} = {}) {
  const validStatuses = Object.values(TRUST_STATUS);
  const safeStatus = validStatuses.includes(status) ? status : TRUST_STATUS.NOT_VERIFIED;
  return {
    status: safeStatus,
    summary: String(summary || ''),
    sourceMetrics: Array.isArray(sourceMetrics) ? sourceMetrics : [],
    outputMetrics: Array.isArray(outputMetrics) ? outputMetrics : [],
    checks: Array.isArray(checks) ? checks : [],
    limitations: Array.isArray(limitations) ? limitations : [],
  };
}

/**
 * Render a trust report into a DocumentTrustReport.astro container element.
 * @param {HTMLElement | null} containerEl
 * @param {ReturnType<typeof createTrustReport>} report
 */
export function renderTrustReport(containerEl, report) {
  if (!containerEl || !report) return;
  const badge = containerEl.querySelector('[data-tr-badge]');
  const summaryEl = containerEl.querySelector('[data-tr-summary]');
  const listEl = containerEl.querySelector('[data-tr-list]');

  if (badge) {
    badge.textContent = report.status;
    badge.dataset.status = report.status.toLowerCase().replace(/\s+/g, '-');
  }
  if (summaryEl) {
    summaryEl.textContent = report.summary;
  }
  if (listEl) {
    listEl.replaceChildren();
    const appendItem = (label, value) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${label}: `;
      li.append(strong, document.createTextNode(String(value)));
      listEl.appendChild(li);
    };
    report.sourceMetrics.forEach((m) => appendItem(`Source (${m.label})`, m.value));
    report.outputMetrics.forEach((m) => appendItem(`Output (${m.label})`, m.value));
    report.checks.forEach((c) => appendItem(c.label, c.detail));
    report.limitations.forEach((lim) => appendItem('Limitation', lim));
  }
  containerEl.hidden = false;
}
