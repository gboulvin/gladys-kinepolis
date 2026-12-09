// -----------------------------------------------------------------------------
// Shared programme state: one refresh path used by the poll, the manifest
// action, the scene action and the widget, so they never disagree.
//
// A refresh fetches the programme, publishes the device states and fires the
// `new_movie` scene trigger for every film that was not on the programme at
// the previous refresh. The first refresh only seeds the known films (a
// restart must not announce the whole programme).
// -----------------------------------------------------------------------------

import { fetchProgramme, summarize } from './kinepolis.js';
import { cinema } from './devices/cinema.js';

export const NEW_MOVIE_TRIGGER = 'new_movie';

const state = { programme: null, summary: null, knownIds: null, fetchedAt: null };

/** Latest snapshot (null before the first successful refresh). */
export function getSnapshot() {
  return state.programme ? { ...state } : null;
}

/** Forget everything (tests). */
export function resetProgramme() {
  Object.assign(state, { programme: null, summary: null, knownIds: null, fetchedAt: null });
}

export async function refreshProgramme(gladys, config, fetchImpl) {
  const programme = await fetchProgramme(config, fetchImpl);
  const now = new Date();
  const summary = summarize(programme, config, now);

  const previous = state.knownIds;
  const fresh = previous ? programme.movies.filter((movie) => !previous.has(movie.id)) : [];
  Object.assign(state, {
    programme,
    summary,
    knownIds: new Set(programme.movies.map((movie) => movie.id)),
    fetchedAt: now,
  });

  await cinema.publish(gladys, config, summary);
  for (const movie of fresh) {
    // Keys must be declared in the manifest `fields`/`variables`.
    await gladys.publishSceneEvent(NEW_MOVIE_TRIGGER, {
      cinema: config.cinema_id,
      title: movie.title,
      sessions: movie.sessions.length,
    });
  }
  return { programme, summary, newMovies: fresh };
}
