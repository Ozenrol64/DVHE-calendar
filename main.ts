import ical from 'node-ical';

const url = '';
const events = await ical.async.fromURL(url);