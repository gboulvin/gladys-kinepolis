// Shared test fixtures: a fake Kinepolis service, never the network.
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({ cinema_id: 'lomme', timezone: 'Europe/Paris' });

// Sessions are built relative to now so "today" always has something ahead.
export function programmeOf(titles, offsetMinutes = 30) {
  const start = new Date(Date.now() + offsetMinutes * 60_000).toISOString();
  return {
    cinema: 'Kinepolis Lomme',
    movies: titles.map((title, i) => ({ id: String(i + 1), title, showtimes: [start] })),
  };
}

export const fakeFetch = (body) => async () => ({ ok: true, json: async () => body });
