// -----------------------------------------------------------------------------
// Dashboard widgets (manifest `widgets`): declarative content rendered by the
// Gladys core. The `showtimes` widget lists the films still showing today.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getSnapshot, refreshProgramme } from './programme.js';

const logger = createLogger({ name: 'widgets' });

export const SHOWTIMES_WIDGET = 'showtimes';
const ACTIONS = { REFRESH: 'refresh' };

const MAX_ITEMS = 8; // card-list `list` display holds 1 to 8 rows

export const WIDGETS = {
  [SHOWTIMES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${SHOWTIMES_WIDGET}`);
      const snapshot = getSnapshot();
      const components = [];
      if (!snapshot) {
        components.push({
          type: 'status',
          items: [
            {
              label: {
                en: 'Programme',
                fr: 'Programme',
                de: 'Programm',
                es: 'Cartelera',
              },
              icon: 'film',
              value: {
                en: config.cinema_id ? 'Not loaded yet' : 'No cinema configured',
                fr: config.cinema_id ? 'Pas encore chargé' : 'Aucun cinéma configuré',
                de: config.cinema_id ? 'Noch nicht geladen' : 'Kein Kino konfiguriert',
                es: config.cinema_id ? 'Aún no cargado' : 'Ningún cine configurado',
              },
              color: WIDGET_COLORS.NEUTRAL,
            },
          ],
        });
      } else {
        const { summary } = snapshot;
        if (summary.movies.length > 0) {
          components.push({
            type: 'card-list',
            display: 'list',
            items: summary.movies.slice(0, MAX_ITEMS).map((movie) => ({
              title: movie.title.slice(0, 60),
              subtitle: movie.times.slice(0, 6).join(' · '),
              badge: { text: String(movie.times.length), color: WIDGET_COLORS.PRIMARY },
            })),
          });
        }
        components.push({
          type: 'status',
          items: [
            {
              label: {
                en: 'Sessions left today',
                fr: "Séances restantes aujourd'hui",
                de: 'Verbleibende Vorstellungen heute',
                es: 'Sesiones restantes hoy',
              },
              icon: 'clock',
              value: String(summary.sessionsLeft),
              color: summary.sessionsLeft > 0 ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
            },
          ],
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      // Safety net: the poll republishes states, and the refresh action drops
      // the cached content.
      return { ttl_seconds: 600, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${SHOWTIMES_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const { summary } = await refreshProgramme(gladys, config);
        return {
          en: `${summary.sessionsLeft} session(s) left today.`,
          fr: `${summary.sessionsLeft} séance(s) restante(s) aujourd'hui.`,
          de: `Noch ${summary.sessionsLeft} Vorstellung(en) heute.`,
          es: `${summary.sessionsLeft} sesión(es) restante(s) hoy.`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (rate-limited core-side). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
