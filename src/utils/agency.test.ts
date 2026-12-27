import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectLikelyUrdu,
  formatWhatsAppUrl,
  isValidEmail,
  sanitizeDocumentId,
  truncatePreview,
  validateInquiryForm,
} from './validation.ts';
import { buildChatbotSystemInstruction } from './chatbotPrompt.ts';
import { DEFAULT_SITE_CONFIG } from '../data/siteContent.ts';

test('email validation accepts valid emails and rejects malformed ones', () => {
  assert.equal(isValidEmail('client@company.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('missing@domain'), false);
  assert.equal(isValidEmail(''), false);
});

test('inquiry form validation flags missing required fields accurately', () => {
  const invalid = validateInquiryForm({
    fullName: 'A',
    email: 'bad',
    service: '',
    description: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.service);
  assert.ok(invalid.errors.description);

  const valid = validateInquiryForm({
    fullName: 'Nadia Rahman',
    email: 'nadia@example.com',
    phone: '+1 555 0100',
    companyName: 'Studio North',
    service: 'Web Development',
    budget: '$5,000 – $15,000',
    description: 'We need a responsive marketing website with an inquiry form and CMS.',
  });
  assert.equal(valid.valid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('sanitizeDocumentId strips unsafe characters and maintains safe pattern', () => {
  const safe = sanitizeDocumentId('../bad/id with spaces!@#');
  assert.match(safe, /^[a-zA-Z0-9_-]+$/);
  assert.ok(safe.length <= 128);
});

test('formatWhatsAppUrl encodes message and cleans phone digits', () => {
  const url = formatWhatsAppUrl('+1 (555) 019-9000', 'Hello team!');
  assert.equal(url, 'https://wa.me/15550199000?text=Hello%20team!');
});

test('detectLikelyUrdu recognizes Urdu script and Roman Urdu', () => {
  assert.equal(detectLikelyUrdu('مجھے ویب سائٹ بنوانی ہے'), true);
  assert.equal(detectLikelyUrdu('Mujhe website banwana hai'), true);
  assert.equal(detectLikelyUrdu('I need a custom web application'), false);
});

test('truncatePreview collapses whitespace and caps length', () => {
  const short = truncatePreview('  Hello   world  ', 40);
  assert.equal(short, 'Hello world');
  const long = truncatePreview('A'.repeat(200), 50);
  assert.equal(long.length, 50);
  assert.ok(long.endsWith('…'));
});

test('buildChatbotSystemInstruction grounds the assistant strictly in site config', () => {
  const prompt = buildChatbotSystemInstruction(DEFAULT_SITE_CONFIG);
  assert.match(prompt, /TRAVIX SOLUTIONS/);
  assert.match(prompt, /AI Automation/);
  assert.match(prompt, /NEVER invent fixed pricing/);
  assert.match(prompt, /Urdu/);
});
