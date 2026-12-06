# Flux iCal pour DVHE

Ce projet est développé pour DVHE par un étudiant indépendant. Il récupère un calendrier distant au format iCalendar (`.ics`) et nettoie les titres et les lieux des événements.

## Installation

Depuis le dossier qui contient `package.json`, installe les dépendances.

```bash
npm install
```

## Configuration

Crée un fichier `.env` à la racine du projet et renseigne l’URL complète du flux iCal à traiter.

```dotenv
CALENDAR_URL=https://example.com/calendrier.ics
```

Ajoute `.env` au fichier `.gitignore`, car l’URL du calendrier peut contenir un jeton d’accès privé.

## Utilisation

Si ton fichier d’entrée est `src/index.ts`, exécute le script avec cette commande.

```bash
npx tsx src/index.ts
```

Le script affiche dans la console le titre, le lieu et les dates de début et de fin de chaque événement.

| Champ | Exemple avant nettoyage | Résultat |
| --- | --- | --- |
| Titre | `Cours de maths [Groupe A]` | `Cours de maths` |
| Lieu | `Salle 204 (Bâtiment B)` | `Salle 204` |

## Publier le flux avec Express

Si tu as ajouté la route Express, démarre le serveur et vérifie que la route renvoie le calendrier avec l’en-tête `Content-Type: text/calendar`.

```bash
curl -i http://localhost:3000/calendrier.ics
```

Pour conserver les identifiants, les récurrences et les autres propriétés du calendrier, applique le nettoyage au document `.ics` avec `ical.js` avant de le renvoyer via Express. Une fois la route accessible, utilise son URL pour ajouter un abonnement dans ton application de calendrier.

## Licence

Ce projet est distribué sous licence MIT. Voir le fichier [LICENSE](LICENSE).