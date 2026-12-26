import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHATBOT_COPY,
  CHATBOT_OPTIONS,
  CHAT_EMAIL_URL,
  CHAT_WHATSAPP_URL,
  getChatbotOptionById,
  getFollowUpOptions,
} from './predefinedChatbot.ts';

test('includes all 8 required predefined menu options in order', () => {
  assert.deepEqual(
    CHATBOT_OPTIONS.map((opt) => opt.label.en),
    [
      'Our Services',
      'Website Development',
      'Mobile App Development',
      'Graphic Designing',
      'E-commerce Solutions',
      'Pricing & Packages',
      'How to Start a Project?',
      'Contact Us',
    ],
  );
});

test('provides the exact English welcome message and Urdu equivalent', () => {
  assert.equal(
    CHATBOT_COPY.en.welcomeMessage,
    'Hello! Welcome to Travix Solutions. How can I help you?',
  );
  assert.ok(CHATBOT_COPY.ur.welcomeMessage.length > 10);
  assert.equal(CHATBOT_COPY.en.backToMenu, 'Back to Main Menu');
  assert.ok(CHATBOT_COPY.ur.backToMenu.length > 0);
});

test('uses exact WhatsApp and email contact links', () => {
  assert.equal(CHAT_WHATSAPP_URL, 'https://wa.me/923426434356');
  assert.equal(CHAT_EMAIL_URL, 'mailto:travixsolutions@gmail.com');
});

test('every option has non-empty English and Urdu answers and highlights', () => {
  for (const opt of CHATBOT_OPTIONS) {
    assert.ok(opt.label.en.trim().length > 0);
    assert.ok(opt.label.ur.trim().length > 0);
    assert.ok(opt.answer.en.trim().length > 15);
    assert.ok(opt.answer.ur.trim().length > 15);
    assert.ok(opt.highlights.en.length >= 2);
    assert.ok(opt.highlights.ur.length >= 2);
  }
});

test('follow-up links resolve to valid predefined options without duplicates', () => {
  for (const opt of CHATBOT_OPTIONS) {
    const resolved = getFollowUpOptions(opt);
    const ids = new Set(resolved.map((r) => r.id));
    assert.equal(ids.size, resolved.length);
    for (const item of resolved) {
      assert.equal(getChatbotOptionById(item.id)?.id, item.id);
    }
  }
});
