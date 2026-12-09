# Kinepolis

Kinepolis-Vorstellungen in Gladys: die heute noch laufenden Filme, die verbleibenden Vorstellungen und die nächste Vorstellung Ihres Kinos.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Kinepolis** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie die **Kino-Kennung** (wie auf der Kinepolis-Website), die Zeitzone und das Aktualisierungsintervall ein (mindestens eine Minute, standardmäßig eine Stunde). Mit **Verbindung testen** prüfen Sie die Einstellungen. Die Integration nutzt die Cloud und richtet sich an die Kinepolis-Länder (BE, FR, ES, NL, LU, CH, PL, CA). Die Dienstadresse ist keine offizielle öffentliche API: Ändern Sie sie in der Konfiguration, falls Kinepolis sie verschiebt.

## Verwendung

Das Kino-Gerät erscheint in Gladys: Es liefert _Filme heute noch_, _Vorstellungen heute noch_ und _Minuten bis zur nächsten Vorstellung_.

## Szenen und Dashboards

- **Auslöser** _Neuer Film im Programm_: wird ausgelöst, wenn ein Film im Programm erscheint (Variablen: Titel, Kino, Vorstellungen). Das erste Lesen nach einem Start merkt sich nur das Programm.
- **Aktion** _Vorstellungen aktualisieren_: liest das Programm sofort und liefert Filmanzahl, verbleibende Vorstellungen und die nächste Vorstellung.
- **Widget** _Heutige Vorstellungen_: heute noch laufende Filme mit Uhrzeiten und eine Aktualisieren-Taste.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-kinepolis/issues).
