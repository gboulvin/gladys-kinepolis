// -----------------------------------------------------------------------------
// Device type: CINEMA. One device per configured Kinepolis cinema, with
// read-only sensors refreshed by polling.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

const DEVICE_TYPE = 'cinema';
const logger = createLogger({ name: DEVICE_TYPE });

// External ids are forever: the platform id is the cinema identifier given by
// Kinepolis, never its label. Another cinema is another device.
const platformId = (config) => config.cinema_id || 'unconfigured';

const FEATURE = {
  MOVIES_LEFT: 'movies-left',
  SESSIONS_LEFT: 'sessions-left',
  MINUTES_TO_NEXT: 'minutes-to-next',
};

export const cinema = {
  key: DEVICE_TYPE,

  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, platformId(config)).device;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    const sensor = (key, name, category, unit, max) => ({
      name,
      external_id: ids.feature(key),
      category,
      type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
      ...(unit ? { unit } : {}),
      min: 0,
      max,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    });
    return {
      name: `Kinepolis ${config.cinema_id || ''}`.trim(),
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        sensor(
          FEATURE.MOVIES_LEFT,
          'Films left today',
          DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
          undefined,
          200,
        ),
        sensor(
          FEATURE.SESSIONS_LEFT,
          'Sessions left today',
          DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
          undefined,
          2000,
        ),
        sensor(
          FEATURE.MINUTES_TO_NEXT,
          'Minutes to next session',
          DEVICE_FEATURE_CATEGORIES.DURATION,
          DEVICE_FEATURE_UNITS.MINUTES,
          1440,
        ),
      ],
    };
  },

  /** Publish the states computed by summarize(). */
  async publish(gladys, config, summary) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    const states = [
      { device_feature_external_id: ids.feature(FEATURE.MOVIES_LEFT), state: summary.moviesLeft },
      {
        device_feature_external_id: ids.feature(FEATURE.SESSIONS_LEFT),
        state: summary.sessionsLeft,
      },
    ];
    if (summary.minutesToNext !== null) {
      states.push({
        device_feature_external_id: ids.feature(FEATURE.MINUTES_TO_NEXT),
        state: Math.min(summary.minutesToNext, 1440),
      });
    }
    logger.info(`Publishing ${summary.sessionsLeft} session(s) left`);
    await gladys.publishStates(states);
  },

  async onPoll(gladys, config, refresh) {
    await refresh(gladys, config);
  },

  // Manifest actions owned by this device type.
  actions: {
    async test_connection(gladys, { config, refresh }) {
      const { programme, summary } = await refresh(gladys, config);
      return {
        en: `Kinepolis OK: ${programme.movies.length} film(s) on the programme, ${summary.sessionsLeft} session(s) left today.`,
        fr: `Kinepolis OK : ${programme.movies.length} film(s) à l'affiche, ${summary.sessionsLeft} séance(s) restante(s) aujourd'hui.`,
        de: `Kinepolis OK: ${programme.movies.length} Film(e) im Programm, noch ${summary.sessionsLeft} Vorstellung(en) heute.`,
        es: `Kinepolis OK: ${programme.movies.length} película(s) en cartelera, ${summary.sessionsLeft} sesión(es) restante(s) hoy.`,
      };
    },
  },
};
