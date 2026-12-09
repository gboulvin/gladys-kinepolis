# Kinepolis

Séances Kinepolis dans Gladys : les films encore à l'affiche aujourd'hui, les séances restantes et la prochaine séance de votre cinéma.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Kinepolis** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez l'**identifiant du cinéma** (celui du site Kinepolis), le fuseau horaire et l'intervalle de rafraîchissement (une minute minimum, une heure par défaut). Cliquez sur **Tester la connexion** pour vérifier. L'intégration passe par le cloud et vise les pays de Kinepolis (BE, FR, ES, NL, LU, CH, PL, CA). L'adresse du service n'est pas une API publique officielle : modifiez-la dans la configuration si Kinepolis la déplace.

## Utilisation

Retrouvez l'appareil cinéma dans Gladys : il expose les _films restants aujourd'hui_, les _séances restantes aujourd'hui_ et les _minutes avant la prochaine séance_.

## Scènes et tableaux de bord

- **Déclencheur** _Nouveau film à l'affiche_ : émis quand un film apparaît à l'affiche (variables : titre, cinéma, séances). La première lecture après un démarrage enregistre seulement le programme.
- **Action** _Actualiser les séances_ : lit le programme maintenant et renvoie le nombre de films, les séances restantes et la prochaine séance.
- **Widget** _Séances du jour_ : films encore à l'affiche aujourd'hui avec leurs horaires, et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-kinepolis/issues).
