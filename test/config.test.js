import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values, trims them and drops a trailing slash', () => {
  const config = normalizeConfig({
    cinema_id: ' lomme ',
    api_url: 'https://example.test/',
    poll_frequency: '900',
  });
  assert.equal(config.cinema_id, 'lomme');
  assert.equal(config.api_url, 'https://example.test');
  assert.equal(config.poll_frequency, 900);
});

test('normalizeConfig falls back to the default interval when it is invalid or too short', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 3600);
  assert.equal(normalizeConfig({ poll_frequency: 10 }).poll_frequency, 3600);
});
