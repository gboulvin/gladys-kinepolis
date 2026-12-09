import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { NEW_MOVIE_TRIGGER, refreshProgramme, resetProgramme } from '../src/programme.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { config, fakeFetch, programmeOf } from './helpers.js';
import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => list.map((entry) => entry.key);

beforeEach(() => resetProgramme());

test('the first refresh seeds the known films without firing the trigger', async () => {
  const gladys = createFakeGladys();
  await refreshProgramme(gladys, config, fakeFetch(programmeOf(['Alpha'])));
  assert.equal(gladys.fake.sceneEvents.length, 0);
  assert.ok(gladys.fake.states.length >= 2, 'states are published');
});

test('a film that appears later fires new_movie once, with declared keys only', async () => {
  const gladys = createFakeGladys();
  await refreshProgramme(gladys, config, fakeFetch(programmeOf(['Alpha'])));
  await refreshProgramme(gladys, config, fakeFetch(programmeOf(['Alpha', 'Beta'])));
  await refreshProgramme(gladys, config, fakeFetch(programmeOf(['Alpha', 'Beta'])));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, NEW_MOVIE_TRIGGER);
  assert.equal(data.title, 'Beta');
  const trigger = manifest.scene_triggers.find((t) => t.key === key);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const k of Object.keys(data)) assert.ok(declared.includes(k), `${k} undeclared`);
});

test('refresh_showtimes returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_showtimes(gladys, {
    config,
    refresh: (g, c) => refreshProgramme(g, c, fakeFetch(programmeOf(['Alpha', 'Beta']))),
  });
  assert.equal(outputs.movies_on_programme, 2);
  assert.equal(outputs.sessions_left, 2);
  const declared = keysOf(manifest.scene_actions[0].outputs);
  for (const k of Object.keys(outputs)) assert.ok(declared.includes(k));
});

test('a failing service makes the refresh throw and publishes nothing', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(
    refreshProgramme(gladys, config, async () => ({ ok: false, status: 500 })),
    /HTTP 500/,
  );
  assert.equal(gladys.fake.states.length, 0);
});
