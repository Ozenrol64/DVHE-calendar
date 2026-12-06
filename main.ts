import dotenv from 'dotenv';
import express from 'express';
import ical from 'node-ical';
import createCalendar from 'ical-generator';

dotenv.config();

const url = process.env.CALENDAR_URL;
if (!url) {
  throw new Error('CALENDAR_URL est manquante dans le fichier .env.');
}

const app = express();
const port = 3000;

function lireTexte(champ: string | { val: string } | undefined): string {
  return typeof champ === 'string' ? champ : (champ?.val ?? '');
}

app.get('/calendar.ics', async (_req, res) => {
  try {
    const source = await ical.async.fromURL(url);
    const calendrier = createCalendar({ name: 'DVHE' });

    for (const evenement of Object.values(source)) {
      if (evenement?.type !== 'VEVENT') continue;

      calendrier.createEvent({
        id: evenement.uid,
        start: evenement.start,
        end: evenement.end ?? null,
        allDay: evenement.datetype === 'date',
        summary: lireTexte(evenement.summary).replace(/\[[^\]]*\]/g, '').trim(),
        location: lireTexte(evenement.location).replace(/\([^)]*\)/g, '').trim(),
        description: lireTexte(evenement.description),
        url: evenement.url ?? null,
      });
    }

    res.set('Content-Type', 'text/calendar; charset=utf-8');
    res.send(calendrier.toString());
  } catch (error) {
    console.error('Erreur lors du traitement du calendrier', error);
    res.status(502).send('Impossible de charger le calendrier.');
  }
});

app.listen(port, () => {
  console.log(`Flux iCal disponible sur http://localhost:${port}/calendar.ics`);
});