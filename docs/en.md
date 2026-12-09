# Kinepolis

Kinepolis cinema showtimes in Gladys: the films still showing today, the sessions left and the next session of your cinema.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Kinepolis** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in the **cinema identifier** (the one used on the Kinepolis web site), the time zone and the refresh interval (one minute minimum, one hour by default). Click **Test the connection** to check it. The integration is cloud only and meant for Kinepolis countries (BE, FR, ES, NL, LU, CH, PL, CA). The service address is not an official public API: change it in the configuration if Kinepolis moves it.

## Usage

Discover the cinema device in Gladys: it exposes _films left today_, _sessions left today_ and _minutes to next session_.

## Scenes and dashboards

- **Trigger** _New film on the programme_: fired when a film appears on the programme (variables: title, cinema, sessions). The first read after a start only records the programme.
- **Action** _Refresh the showtimes_: reads the programme now and returns the number of films, the sessions left and the next session.
- **Widget** _Today's showtimes_: films still showing today with their times, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-kinepolis/issues).
