import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mirror pure logic from index.html to verify WhatsApp URL building and form validation
function sanitizeDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function buildWhatsappUrl(phoneNumber, message) {
  const digits = sanitizeDigits(phoneNumber);
  const text = encodeURIComponent(String(message || '').trim());
  return 'https://wa.me/' + digits + (text ? '?text=' + text : '');
}

function validateContactPayload(data) {
  const errors = {};
  if (!data.tutorName || data.tutorName.trim().length < 2) {
    errors.tutorName = 'Informe seu nome completo ou primeiro nome.';
  }
  const phoneDigits = sanitizeDigits(data.tutorPhone);
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    errors.tutorPhone = 'Informe um número de WhatsApp válido com DDD.';
  }
  if (!data.petInfo || data.petInfo.trim().length < 2) {
    errors.petInfo = 'Informe o nome e o porte do seu pet.';
  }
  if (!data.serviceType || !data.serviceType.trim()) {
    errors.serviceType = 'Selecione o serviço desejado.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

test('buildWhatsappUrl sanitizes phone digits and encodes Portuguese message', () => {
  const url = buildWhatsappUrl('+55 (41) 99999-0000', 'Olá! Quero agendar Banho e tosa.');
  assert.equal(
    url,
    'https://wa.me/5541999990000?text=Ol%C3%A1!%20Quero%20agendar%20Banho%20e%20tosa.'
  );
});

test('validateContactPayload rejects empty fields and invalid phone numbers', () => {
  const result = validateContactPayload({
    tutorName: 'A',
    tutorPhone: '123',
    petInfo: '',
    serviceType: '',
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.tutorName);
  assert.ok(result.errors.tutorPhone);
  assert.ok(result.errors.petInfo);
  assert.ok(result.errors.serviceType);
});

test('validateContactPayload accepts valid Brazilian phone and required fields', () => {
  const result = validateContactPayload({
    tutorName: 'Ana Paula',
    tutorPhone: '(41) 99999-0000',
    petInfo: 'Thor, Golden porte grande',
    serviceType: 'Banho e tosa',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('index.html is single-file pure HTML/CSS/JS without React or build scripts', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(!html.includes('/src/main.tsx'));
  assert.ok(html.includes('<style>'));
  assert.ok(html.includes('<script>'));
  assert.ok(html.includes('SITE_CONFIG'));
});
