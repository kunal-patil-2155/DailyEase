import assert from 'node:assert/strict';
import test from 'node:test';
import QRCode from 'qrcode';

test('QRCode.toString generates valid SVG for URL', async () => {
  const svg = await QRCode.toString('https://dailyease-mu.vercel.app/', {
    type: 'svg',
    errorCorrectionLevel: 'M',
    width: 256,
    margin: 2
  });
  assert.ok(svg.includes('<svg'), 'Expected SVG root element');
  assert.ok(svg.includes('</svg>'), 'Expected closing SVG tag');
  assert.ok(svg.includes('<path'), 'Expected QR path data');
});

test('QRCode.create generates valid module matrix for text and error correction levels', () => {
  for (const level of ['L', 'M', 'Q', 'H']) {
    const qr = QRCode.create('DailyEase 2.0', { errorCorrectionLevel: level });
    assert.ok(qr.modules.size >= 21, `Expected valid QR version size (>=21) for level ${level}`);
    assert.ok(qr.modules.data.length === qr.modules.size * qr.modules.size);
  }
});

test('QRCode.toDataURL generates valid PNG data URL', async () => {
  const dataUrl = await QRCode.toDataURL('https://dailyease-mu.vercel.app/', {
    errorCorrectionLevel: 'M',
    width: 256,
    margin: 2
  });
  assert.ok(dataUrl.startsWith('data:image/png;base64,'), 'Expected PNG data URL');
});

import { buildQrPayload } from '../../src/lib/calculators/qr-payload.js';

test('buildQrPayload formats URL, Wi-Fi, vCard, Email, Phone, SMS, WhatsApp, and Geo', () => {
  assert.equal(buildQrPayload('url', { text: 'https://dailyease-mu.vercel.app/' }).payload, 'https://dailyease-mu.vercel.app/');
  assert.equal(buildQrPayload('wifi', { ssid: 'Office', encryption: 'WPA', password: 'secret' }).payload, 'WIFI:T:WPA;S:Office;P:secret;;');
  assert.ok(buildQrPayload('vcard', { name: 'Aarav', phone: '+919876543210' }).payload.includes('BEGIN:VCARD'));
  assert.equal(buildQrPayload('email', { email: 'a@b.com', subject: 'Hi' }).payload, 'mailto:a@b.com?subject=Hi');
  assert.equal(buildQrPayload('phone', { phone: '+91 98765 43210' }).payload, 'tel:+919876543210');
  assert.equal(buildQrPayload('sms', { phone: '+919876543210', message: 'Hi' }).payload, 'SMSTO:+919876543210:Hi');
  assert.equal(buildQrPayload('whatsapp', { phone: '919876543210', message: 'Hi' }).payload, 'https://wa.me/919876543210?text=Hi');
  assert.equal(buildQrPayload('geo', { lat: 19.076, lng: 72.8777 }).payload, 'geo:19.076,72.8777');
});

test('buildQrPayload rejects invalid inputs', () => {
  assert.equal(buildQrPayload('url', { text: '   ' }).ok, false);
  assert.equal(buildQrPayload('email', { email: 'invalid' }).ok, false);
  assert.equal(buildQrPayload('geo', { lat: 999, lng: 0 }).ok, false);
});
