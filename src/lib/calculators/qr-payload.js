/**
 * Pure QR payload formatters for DailyEase Advanced QR Studio.
 */

const escWifi = (v) => String(v || '').replace(/([\\;,:"])/g, '\\$1');

/**
 * Build a standards-compliant QR payload string for the given content type.
 * @param {string} type
 * @param {Record<string, any>} data
 * @returns {{ ok: boolean, payload?: string, error?: string }}
 */
export function buildQrPayload(type, data = {}) {
  switch (type) {
    case 'url':
    case 'text': {
      const val = String(data.text || '').trim();
      if (!val) return { ok: false, error: 'Enter text or a URL to generate.' };
      return { ok: true, payload: val };
    }
    case 'email': {
      const to = String(data.email || '').trim();
      if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
        return { ok: false, error: 'Enter a valid email address.' };
      }
      const params = new URLSearchParams();
      if (data.subject) params.set('subject', String(data.subject).trim());
      if (data.body) params.set('body', String(data.body).trim());
      const qs = params.toString();
      return { ok: true, payload: `mailto:${to}${qs ? `?${qs}` : ''}` };
    }
    case 'phone': {
      const phone = String(data.phone || '').replace(/[^\d+]/g, '');
      if (phone.length < 7) return { ok: false, error: 'Enter a valid phone number.' };
      return { ok: true, payload: `tel:${phone}` };
    }
    case 'sms': {
      const phone = String(data.phone || '').replace(/[^\d+]/g, '');
      if (phone.length < 7) return { ok: false, error: 'Enter a valid phone number for SMS.' };
      const msg = String(data.message || '').trim();
      return { ok: true, payload: `SMSTO:${phone}:${msg}` };
    }
    case 'wifi': {
      const ssid = String(data.ssid || '').trim();
      if (!ssid) return { ok: false, error: 'Enter a Wi-Fi network name (SSID).' };
      const auth = data.encryption || 'WPA';
      const pass = auth === 'nopass' ? '' : String(data.password || '');
      const hidden = data.hidden ? 'H:true;' : '';
      return { ok: true, payload: `WIFI:T:${auth};S:${escWifi(ssid)};P:${escWifi(pass)};${hidden};` };
    }
    case 'whatsapp': {
      const phone = String(data.phone || '').replace(/\D/g, '');
      if (phone.length < 7) return { ok: false, error: 'Enter a valid WhatsApp number with country code.' };
      const msg = String(data.message || '').trim();
      return {
        ok: true,
        payload: `https://wa.me/${phone}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`,
      };
    }
    case 'vcard': {
      const name = String(data.name || '').trim();
      if (!name) return { ok: false, error: 'Enter a contact name for vCard.' };
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${name}`];
      if (data.phone) lines.push(`TEL:${String(data.phone).trim()}`);
      if (data.email) lines.push(`EMAIL:${String(data.email).trim()}`);
      if (data.org) lines.push(`ORG:${String(data.org).trim()}`);
      lines.push('END:VCARD');
      return { ok: true, payload: lines.join('\n') };
    }
    case 'geo': {
      const lat = Number(data.lat);
      const lng = Number(data.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return { ok: false, error: 'Enter valid latitude (-90 to 90) and longitude (-180 to 180).' };
      }
      return { ok: true, payload: `geo:${lat},${lng}` };
    }
    default:
      return { ok: false, error: 'Unsupported QR content type.' };
  }
}
