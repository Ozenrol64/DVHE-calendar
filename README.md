# DVHE - proxy de calendrier iCal

Ce service Node.js récupère un calendrier iCalendar (`.ics`) depuis une URL distante, nettoie les titres et lieux des événements, puis expose le calendrier retravaillé sur une route HTTP.

Il est conçu pour être lancé comme un petit service Docker derrière un réseau proxy.

## Fonctionnement

À chaque appel de `/calendar.ics`, le service :

1. lit l’URL source depuis `CALENDAR_URL` ;
2. télécharge et analyse le calendrier avec `node-ical` ;
3. conserve uniquement les événements de type `VEVENT` ;
4. supprime les éléments entre crochets dans les titres ;
5. supprime les éléments entre parenthèses dans les lieux ;
6. génère un nouveau calendrier iCalendar avec `ical-generator` ;
7. renvoie le résultat avec le type MIME `text/calendar`.

Exemples de nettoyage :

| Champ source | Résultat |
| --- | --- |
| `Cours de maths [Groupe A]` | `Cours de maths` |
| `Salle 204 (Bâtiment B)` | `Salle 204` |

Les propriétés conservées pour chaque événement sont l’identifiant, les dates de début et de fin, le caractère journée entière, le titre, le lieu, la description et l’URL.

## Prérequis

- Node.js 24 ou supérieur ;
- npm ;
- une URL `.ics` accessible depuis l’application ;
- Docker et Docker Compose pour l’exécution conteneurisée.

## Configuration

Créez un fichier `.env` à la racine du projet à partir du modèle fourni :

```bash
cp .env.example .env
```

Puis renseignez l’URL complète du calendrier source :

```dotenv
CALENDAR_URL=https://example.com/calendrier.ics
```

L’URL est obligatoire : le démarrage échoue avec un message explicite si `CALENDAR_URL` est absente.

> [!IMPORTANT]
> Le fichier `.env` peut contenir un jeton d’accès privé ou une URL personnelle. Il est déjà exclu par `.gitignore` et ne doit jamais être ajouté au dépôt.

## Installation et lancement local

Depuis la racine du dépôt :

```bash
npm install
node main.ts
```

Le serveur écoute sur le port `3000`. Vérifiez le flux avec :

```bash
curl -i http://localhost:3000/calendar.ics
```

Une réponse réussie contient notamment :

```text
Content-Type: text/calendar; charset=utf-8
```

Si l’application ne parvient pas à charger ou traiter la source distante, elle répond avec le statut HTTP `502` et le message `Impossible de charger le calendrier.`.

## Exécution avec Docker Compose

Le fichier `compose.yml` construit l’application avec `dockerfile`, configure le redémarrage automatique et utilise un réseau Docker externe nommé `proxy`.

Créez `.env`, puis créez le réseau partagé s’il n’existe pas encore :

```bash
docker network create proxy
docker compose up --build
```

Le réseau `proxy` peut par exemple être celui utilisé par un reverse proxy. La configuration Compose ne publie aucun port sur la machine hôte ; le service reste joignable depuis les conteneurs du réseau `proxy`, sur le port `3000`.

Pour publier une URL accessible depuis l’extérieur, ajoutez au fichier `compose.yml` les réglages de votre reverse proxy (adresse, routage et TLS), puis démarnez le service :

```bash
docker compose up -d --build
```

Pour voir les journaux :

```bash
docker compose logs -f dvhe-ical
```

> [!NOTE]
> Le `Dockerfile` utilise `npm ci` et attend un `package-lock.json`. À ce jour, ce fichier est volontairement exclu par `.gitignore`. Générer puis conserver le fichier avec `npm install` est nécessaire avant de construire l’image avec cette configuration.

## Construction Docker autonome

Après génération du fichier `package-lock.json`, construisez et lancez l’image avec :

```bash
npm install
docker build -t dvhe-ical .
docker run --rm --env-file .env -p 3000:3000 dvhe-ical
```

L’accès local est alors disponible à l’adresse `http://localhost:3000/calendar.ics`.

## API

### `GET /calendar.ics`

Retourne le flux iCalendar reconstruit.

| Situation | Statut HTTP | Réponse |
| --- | --- | --- |
| Calendrier chargé et généré | `200` | Flux iCalendar |
| Échec de lecture ou de traitement | `502` | `Impossible de charger le calendrier.` |

## Structure du projet

| Fichier | Rôle |
| --- | --- |
| `main.ts` | Serveur Express, téléchargement et génération du calendrier |
| `package.json` | Dépendances npm et métadonnées du projet |
| `tsconfig.json` | Configuration TypeScript |
| `.env.example` | Modèle de configuration |
| `compose.yml` | Déploiement Docker Compose sur le réseau `proxy` |
| `dockerfile` | Image Node.js 24 du service |
| `licence.md` | Texte de la licence MIT |

## Dépendances principales

- [`express`](https://expressjs.com/) : serveur HTTP ;
- [`node-ical`](https://github.com/jens-maus/node-ical) : lecture des fichiers iCalendar ;
- [`ical-generator`](https://www.npmjs.com/package/ical-generator) : génération du calendrier ;
- [`dotenv`](https://www.npmjs.com/package/dotenv) : chargement de `.env`.

## Licence

Ce projet est distribué sous licence MIT. Consultez [licence.md](licence.md).