import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { refreshProgramme, resetProgramme } from '../src/programme.js';
import { SHOWTIMES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { config, fakeFetch, programmeOf } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[SHOWTIMES_WIDGET];
const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

beforeEach(() => resetProgramme());

test('the empty state is valid and says what is missing', async () => {
  const content = await getContent(normalizeConfig());
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].value.en, 'No cinema configured');
});

test('the content with a programme is valid and lists the films', async () => {
  await refreshProgramme(gladys, config, fakeFetch(programmeOf(['Alpha', 'Beta'])));
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const list = content.components.find((c) => c.type === 'card-list');
  assert.deepEqual(
    list.items.map((i) => i.title),
    ['Alpha', 'Beta'],
  );
});

test('the refresh button action answers a short toast and a bad key fails', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = fakeFetch(programmeOf(['Alpha']));
  try {
    const toast = await widget.action(gladys, { actionKey: 'refresh', params: {}, config });
    assert.ok(toast.en.length <= 200);
  } finally {
    globalThis.fetch = original;
  }
  await assert.rejects(widget.action(gladys, { actionKey: 'x', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
