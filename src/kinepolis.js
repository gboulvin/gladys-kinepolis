// -----------------------------------------------------------------------------
// Kinepolis client: read the programme of ONE cinema and compute what the
// integration shows (today's films, remaining sessions, next session).
//
// The network call is isolated in fetchProgramme (injectable `fetchImpl`, so
// the tests never touch the network); everything else is pure.
//
// Expected response of GET {api_url}/api/cinemas/{cinema_id}/showtimes:
//   { "cinema": "Kinepolis Lomme",
//     "movies": [ { "id": "123", "title": "Film",
//                   "showtimes": [ "2026-12-09T20:15:00+01:00" | { "start": "..." } ] } ] }
// normalizeProgramme is tolerant: anything else is dropped, never thrown on.
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 10_000;

function toTime(entry) {
  const value = typeof entry === 'string' ? entry : (entry?.start ?? entry?.time);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * Turn the raw service answer into `{ cinema, movies: [{ id, title, sessions }] }`
 * where `sessions` are sorted ISO UTC strings. Films without session are kept
 * out: they are not on the programme.
 */
export function normalizeProgramme(raw) {
  const list = Array.isArray(raw?.movies) ? raw.movies : [];
  const movies = list
    .map((movie) => ({
      id: String(movie?.id ?? movie?.title ?? ''),
      title: String(movie?.title ?? '').trim(),
      sessions: (Array.isArray(movie?.showtimes) ? movie.showtimes : [])
        .map(toTime)
        .filter(Boolean)
        .sort(),
    }))
    .filter((movie) => movie.id && movie.title && movie.sessions.length > 0);
  return { cinema: typeof raw?.cinema === 'string' ? raw.cinema : '', movies };
}

/**
 * Fetch the programme of the configured cinema.
 * Throws a readable error when the cinema is not configured or the call fails.
 */
export async function fetchProgramme(config, fetchImpl = globalThis.fetch) {
  if (!config.cinema_id) {
    throw new Error('No cinema configured: fill in the cinema identifier.');
  }
  const url = `${config.api_url}/api/cinemas/${encodeURIComponent(config.cinema_id)}/showtimes`;
  const response = await fetchImpl(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Kinepolis answered HTTP ${response.status}`);
  }
  return normalizeProgramme(await response.json());
}

// Intl formatters hold native memory the GC does not see: build them once per
// time zone and reuse them rather than creating one at every call.
const timezoneChecks = new Map();
const dayFormatters = new Map();
const clockFormatters = new Map();

function safeTimezone(timezone) {
  if (timezoneChecks.has(timezone)) {
    return timezoneChecks.get(timezone);
  }
  let safe;
  try {
    new Intl.DateTimeFormat('en', { timeZone: timezone });
    safe = timezone;
  } catch {
    safe = 'UTC';
  }
  timezoneChecks.set(timezone, safe);
  return safe;
}

function cachedFormatter(cache, locale, timeZone, options) {
  let formatter = cache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { timeZone, ...options });
    cache.set(timeZone, formatter);
  }
  return formatter;
}

const dayOf = (date, timeZone) =>
  cachedFormatter(dayFormatters, 'en-CA', timeZone, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

const clockOf = (date, timeZone) =>
  cachedFormatter(clockFormatters, 'en-GB', timeZone, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);

/**
 * What is left to see today (in the configured time zone).
 * `movies` lists, for each film still showing today, its remaining sessions
 * as `HH:MM` strings.
 */
export function summarize(programme, config, now = new Date()) {
  const timeZone = safeTimezone(config.timezone);
  const today = dayOf(now, timeZone);
  const movies = [];
  let sessionsToday = 0;
  let next = null;
  for (const movie of programme.movies) {
    const ofToday = movie.sessions.filter((s) => dayOf(new Date(s), timeZone) === today);
    sessionsToday += ofToday.length;
    const upcoming = ofToday.filter((s) => new Date(s) > now);
    if (upcoming.length > 0) {
      movies.push({
        id: movie.id,
        title: movie.title,
        times: upcoming.map((s) => clockOf(new Date(s), timeZone)),
      });
      if (next === null || upcoming[0] < next) {
        [next] = upcoming;
      }
    }
  }
  const sessionsLeft = movies.reduce((total, movie) => total + movie.times.length, 0);
  return {
    sessionsToday,
    sessionsLeft,
    moviesLeft: movies.length,
    movies,
    nextSession: next,
    minutesToNext: next === null ? null : Math.max(0, Math.round((new Date(next) - now) / 60_000)),
  };
}
