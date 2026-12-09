import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchProgramme, normalizeProgramme, summarize } from '../src/kinepolis.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ cinema_id: 'lomme', timezone: 'Europe/Paris' });
const RAW = {
  cinema: 'Kinepolis Lomme',
  movies: [
    {
      id: 1,
      title: 'Alpha',
      showtimes: ['2026-12-09T20:15:00+01:00', { start: '2026-12-09T14:00:00+01:00' }],
    },
    { id: 2, title: 'Beta', showtimes: ['2026-12-10T10:00:00+01:00', 'garbage'] },
    { id: 3, title: 'Gone', showtimes: [] },
    { title: '', showtimes: ['2026-12-09T20:00:00+01:00'] },
  ],
};

test('normalizeProgramme keeps films with valid sessions, sorted, and drops the rest', () => {
  const { cinema, movies } = normalizeProgramme(RAW);
  assert.equal(cinema, 'Kinepolis Lomme');
  assert.deepEqual(
    movies.map((m) => m.title),
    ['Alpha', 'Beta'],
  );
  assert.equal(movies[0].sessions[0], '2026-12-09T13:00:00.000Z');
  assert.deepEqual(normalizeProgramme(null), { cinema: '', movies: [] });
});

test('summarize counts what is left today in the configured time zone', () => {
  const now = new Date('2026-12-09T12:00:00Z'); // 13:00 in Paris
  const summary = summarize(normalizeProgramme(RAW), config, now);
  assert.equal(summary.sessionsToday, 2);
  assert.equal(summary.sessionsLeft, 2);
  assert.equal(summary.moviesLeft, 1, 'Beta only plays tomorrow');
  assert.deepEqual(summary.movies[0].times, ['14:00', '20:15']);
  assert.equal(summary.minutesToNext, 60);
});

test('summarize ignores sessions already started and reports no next session', () => {
  const now = new Date('2026-12-09T22:00:00Z');
  const summary = summarize(normalizeProgramme(RAW), config, now);
  assert.equal(summary.sessionsLeft, 0);
  assert.equal(summary.nextSession, null);
  assert.equal(summary.minutesToNext, null);
});

test('an unknown time zone falls back to UTC instead of throwing', () => {
  const summary = summarize(
    normalizeProgramme(RAW),
    { timezone: 'Nope/Nope' },
    new Date('2026-12-09T00:00:00Z'),
  );
  assert.equal(summary.sessionsLeft, 2);
});

test('fetchProgramme calls the cinema endpoint and normalizes the answer', async () => {
  let called;
  const fetchImpl = async (url) => {
    called = url;
    return { ok: true, json: async () => RAW };
  };
  const programme = await fetchProgramme(config, fetchImpl);
  assert.equal(called, 'https://kinepolis.fr/api/cinemas/lomme/showtimes');
  assert.equal(programme.movies.length, 2);
});

test('fetchProgramme fails readably without a cinema or on an HTTP error', async () => {
  await assert.rejects(
    fetchProgramme(normalizeConfig(), async () => {}),
    /No cinema configured/,
  );
  await assert.rejects(
    fetchProgramme(config, async () => ({ ok: false, status: 503 })),
    /HTTP 503/,
  );
});
