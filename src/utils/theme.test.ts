import assert from 'node:assert/strict';
import test from 'node:test';
import { getNextTheme, isValidTheme, resolveInitialTheme } from './theme';

test('resolveInitialTheme honors stored valid theme over system preference', () => {
  assert.equal(resolveInitialTheme('light', true), 'light');
  assert.equal(resolveInitialTheme('dark', false), 'dark');
});

test('resolveInitialTheme falls back to system preference when unset or invalid', () => {
  assert.equal(resolveInitialTheme(null, true), 'dark');
  assert.equal(resolveInitialTheme(null, false), 'light');
  assert.equal(resolveInitialTheme(undefined, true), 'dark');
  assert.equal(resolveInitialTheme('sepia', false), 'light');
  assert.equal(resolveInitialTheme('', true), 'dark');
});

test('getNextTheme toggles between light and dark', () => {
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(getNextTheme('light'), 'dark');
});

test('isValidTheme accepts only light or dark', () => {
  assert.equal(isValidTheme('light'), true);
  assert.equal(isValidTheme('dark'), true);
  assert.equal(isValidTheme('auto'), false);
  assert.equal(isValidTheme(null), false);
});
