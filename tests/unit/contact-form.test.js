import test from 'node:test';
import assert from 'node:assert/strict';
import { submitContactForm } from '../../src/lib/utils/contact-submit.js';

const samplePayload = {
  name: 'Test User',
  email: 'test@example.com',
  subject: 'Support',
  message: 'Hello',
};

test('Contact Form: accepts { success: true } and { success: "true" }', async () => {
  const res1 = await submitContactForm('https://example.com', samplePayload, async () => ({
    ok: true,
    status: 200,
    json: async () => ({ success: true }),
  }));
  assert.equal(res1.ok, true);
  assert.equal(res1.status, 'success');

  const res2 = await submitContactForm('https://example.com', samplePayload, async () => ({
    ok: true,
    status: 200,
    json: async () => ({ success: 'true' }),
  }));
  assert.equal(res2.ok, true);
  assert.equal(res2.status, 'success');
});

test('Contact Form: aborts slow request and returns uncertain-delivery message', async () => {
  const slowFetch = (_url, opts) =>
    new Promise((_resolve, reject) => {
      opts.signal.addEventListener('abort', () => {
        const err = new Error('The operation was aborted.');
        err.name = 'AbortError';
        reject(err);
      });
    });

  const res = await submitContactForm('https://example.com', samplePayload, slowFetch, 20);
  assert.equal(res.ok, false);
  assert.equal(res.status, 'timeout');
  assert.match(res.message, /took too long/i);
  assert.match(res.message, /may still have reached/i);
  assert.match(res.message, /kunaldev2155@gmail\.com/i);
});

test('Contact Form: handles HTTP 429 rate limit', async () => {
  const res = await submitContactForm('https://example.com', samplePayload, async () => ({
    ok: false,
    status: 429,
    json: async () => ({}),
  }));
  assert.equal(res.ok, false);
  assert.equal(res.status, 'rate_limit');
  assert.match(res.message, /Too many requests/i);
});

test('Contact Form: handles HTTP 500 server error', async () => {
  const res = await submitContactForm('https://example.com', samplePayload, async () => ({
    ok: false,
    status: 500,
    json: async () => ({}),
  }));
  assert.equal(res.ok, false);
  assert.equal(res.status, 'server_error');
  assert.match(res.message, /temporarily unavailable/i);
});

test('Contact Form: handles network failure', async () => {
  const res = await submitContactForm('https://example.com', samplePayload, async () => {
    throw new TypeError('Failed to fetch');
  });
  assert.equal(res.ok, false);
  assert.equal(res.status, 'network_error');
  assert.match(res.message, /Unable to connect/i);
});

test('Contact Form: handles unexpected or invalid JSON response', async () => {
  const res = await submitContactForm('https://example.com', samplePayload, async () => ({
    ok: true,
    status: 200,
    json: async () => ({ success: false }),
  }));
  assert.equal(res.ok, false);
  assert.equal(res.status, 'unexpected_response');
  assert.match(res.message, /Unable to confirm submission/i);
});

test('Contact Form: handles HTTP 400 bad request', async () => {
  const res = await submitContactForm('https://example.com', samplePayload, async () => ({
    ok: false,
    status: 400,
    json: async () => ({}),
  }));
  assert.equal(res.ok, false);
  assert.equal(res.status, 'bad_request');
  assert.match(res.message, /check your form details/i);
});

test('Contact Form: blocks submission when botcheck honeypot is checked', async () => {
  let called = false;
  const res = await submitContactForm(
    'https://example.com',
    { ...samplePayload, botcheck: true },
    async () => {
      called = true;
      return { ok: true, status: 200, json: async () => ({ success: true }) };
    },
  );
  assert.equal(called, false);
  assert.equal(res.ok, false);
  assert.equal(res.status, 'bot_blocked');
});
