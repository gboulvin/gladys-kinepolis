import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { cinema } from '../src/devices/cinema.js';
import { config } from './helpers.js';

const gladys = createFakeGladys();

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, config));
  assert.equal(fresh.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
      assert.ok(feature.min <= feature.max);
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
    }
  }
});

test('the external id is built from the cinema identifier, not its label', () => {
  const other = { ...config, cinema_id: 'brussels' };
  assert.notEqual(cinema.deviceExternalId(gladys, config), cinema.deviceExternalId(gladys, other));
  assert.equal(
    findBlueprintByDevice(gladys, { external_id: cinema.deviceExternalId(gladys, config) }, config),
    cinema,
  );
});

test('the poller reads at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  let reads = 0;
  const pollDevice = createPoller(async () => {
    reads += 1;
  });
  const device = { external_id: cinema.deviceExternalId(gladys, config) };
  const hourly = { ...config, poll_frequency: 3600 };
  assert.equal(await pollDevice(gladys, device, hourly), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, hourly), false);
  t.mock.timers.tick(3600 * 1000);
  assert.equal(await pollDevice(gladys, device, hourly), true);
  assert.equal(reads, 2);
});

test('the poller retries a failed read at the next poll', async () => {
  let fail = true;
  const pollDevice = createPoller(async () => {
    if (fail) throw new Error('down');
  });
  const device = { external_id: cinema.deviceExternalId(gladys, config) };
  await assert.rejects(pollDevice(gladys, device, config), /down/);
  fail = false;
  assert.equal(await pollDevice(gladys, device, config), true);
});

test('the poller ignores a device it does not own', async () => {
  const pollDevice = createPoller(async () => assert.fail('must not read'));
  assert.equal(await pollDevice(gladys, { external_id: 'nope' }, config), false);
});

test('test_connection reports the programme in four languages', async () => {
  const message = await cinema.actions.test_connection(gladys, {
    config,
    refresh: async () => ({ programme: { movies: [1, 2] }, summary: { sessionsLeft: 3 } }),
  });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.match(message[lang], /2/);
});
