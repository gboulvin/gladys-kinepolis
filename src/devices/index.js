// -----------------------------------------------------------------------------
// Device registry. Each device type lives in its own file and exposes:
//   - key, deviceExternalId(gladys, config), buildDevice(gladys, config)
//   - onPoll(gladys, config, refresh) (optional): periodic read
//   - actions (optional): manifest action handlers keyed by the action `key`
// Every feature carries `name`, `min`, `max`, `read_only` and `has_feedback`.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { cinema } from './cinema.js';
import { refreshProgramme } from '../programme.js';

export const DEVICE_BLUEPRINTS = [cinema];

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

/** Find the blueprint owning a device, from its external_id. */
export function findBlueprintByDevice(gladys, device, config) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys, config) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 3600 s interval does not slip to 3660 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: route the poll to the owner blueprint, at
 * the refresh interval the user chose (`poll_frequency`, in seconds). Gladys
 * polls at most once a minute, slower intervals are applied by skipping.
 * Resolves `true` when read, `false` when skipped; a read that throws is
 * retried at the next poll.
 */
export function createPoller(refresh = refreshProgramme) {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device, config);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config, refresh);
    lastReads.set(device.external_id, now);
    return true;
  };
}
