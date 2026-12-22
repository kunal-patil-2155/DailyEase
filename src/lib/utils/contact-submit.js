/**
 * Submits contact form payload to Web3Forms AJAX endpoint with a 15-second timeout,
 * botcheck honeypot guard, and structured error classification.
 *
 * @param {string} endpoint
 * @param {Record<string, unknown>} payload
 * @param {typeof fetch} [fetchImpl]
 * @param {number} [timeoutMs]
 * @returns {Promise<{ ok: boolean, status: 'success' | 'bad_request' | 'rate_limit' | 'server_error' | 'timeout' | 'network_error' | 'unexpected_response' | 'bot_blocked', message: string }>}
 */
export async function submitContactForm(
  endpoint,
  payload,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
) {
  if (payload && payload.botcheck) {
    return {
      ok: false,
      status: 'bot_blocked',
      message: 'Submission blocked by spam protection.',
    };
  }

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (res.status === 400) {
      return {
        ok: false,
        status: 'bad_request',
        message:
          'Please check your form details and try again, or email kunaldev2155@gmail.com directly.',
      };
    }

    if (res.status === 429) {
      return {
        ok: false,
        status: 'rate_limit',
        message:
          'Too many requests right now. Please wait a moment before trying again, or email kunaldev2155@gmail.com directly.',
      };
    }

    if (res.status >= 500) {
      return {
        ok: false,
        status: 'server_error',
        message:
          'The email service is temporarily unavailable. Your text has been preserved — please try again shortly or email kunaldev2155@gmail.com directly.',
      };
    }

    const data = await res.json().catch(() => null);
    if (res.ok && data && (data.success === true || data.success === 'true')) {
      return {
        ok: true,
        status: 'success',
        message: 'Thank you! Your message has been sent. We will reply to your email soon.',
      };
    }

    return {
      ok: false,
      status: 'unexpected_response',
      message:
        'Unable to confirm submission. Your text has been preserved — please try again or email kunaldev2155@gmail.com directly.',
    };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return {
        ok: false,
        status: 'timeout',
        message:
          'The request took too long. Your message may still have reached the email service — please wait before trying again to avoid duplicates, or email kunaldev2155@gmail.com directly.',
      };
    }

    return {
      ok: false,
      status: 'network_error',
      message:
        'Unable to connect to the email service. Your text has been preserved — please check your connection and try again, or email kunaldev2155@gmail.com directly.',
    };
  } finally {
    clearTimeout(timerId);
  }
}
