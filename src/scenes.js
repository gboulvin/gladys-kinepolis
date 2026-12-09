// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the action `key`.
// Scene TRIGGERS are fired by the refresh (see src/programme.js).
//
// Never fire a scene event as a consequence of an action received here: a
// scene bound to that event would loop through the integration. (A refresh
// requested by a scene may still announce a film that really is new.)
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshProgramme } from './programme.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the programme now and return what is left today.
  async refresh_showtimes(gladys, { config, refresh = refreshProgramme }) {
    logger.info('Scene action refresh_showtimes');
    const { programme, summary } = await refresh(gladys, config);
    return {
      movies_on_programme: programme.movies.length,
      sessions_left: summary.sessionsLeft,
      next_session: summary.nextSession ?? '',
    };
  },
};
