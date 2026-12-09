// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json`. This module provides the defaults and
// normalizes the received object so the rest of the code never meets
// `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the manifest `default` values.
export const DEFAULT_CONFIG = {
  // Base URL of the Kinepolis web service (overridable, the service is not a
  // documented public API).
  api_url: 'https://kinepolis.fr',
  // Identifier of the cinema, as used by the Kinepolis web site. No default:
  // the user picks their cinema.
  cinema_id: '',
  // IANA time zone used to decide what "today" and "tonight" mean.
  timezone: 'Europe/Paris',
  // Seconds between two reads of the programme. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 3600,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const poll = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    api_url: String(raw.api_url || DEFAULT_CONFIG.api_url).replace(/\/+$/, ''),
    cinema_id: String(raw.cinema_id ?? DEFAULT_CONFIG.cinema_id).trim(),
    timezone: String(raw.timezone || DEFAULT_CONFIG.timezone).trim(),
    poll_frequency: Number.isFinite(poll) && poll >= 60 ? poll : DEFAULT_CONFIG.poll_frequency,
  };
}
