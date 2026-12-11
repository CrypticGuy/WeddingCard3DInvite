// The review list. The guest versions come from src/config.js (which events each route
// shows); the design drafts are listed here by hand.
// status: 'draft' | 'in review' | 'chosen' | 'live'
import { invite, versions as guestLists } from '../config.js';

const titles = Object.fromEntries(invite.events.map((e) => [e.id, e.title]));

export const versions = [
  ...Object.entries(guestLists).map(([id, ids]) => ({
    id,
    thumb: 'v1',
    title: `Guest invite ${id.toUpperCase()}`,
    status: 'live',
    summary: `${ids.length === invite.events.length ? 'Every event' : `${ids.length} of ${invite.events.length} events`}: ${ids.map((i) => titles[i]).join(', ')}.`,
    notes: ['The tiny planet'],
    pdf: `../pdf/${id}.pdf`,
  })),
  {
    id: 'watercolor',
    title: 'The moving storybook',
    status: 'draft',
    summary: 'The 3D opening dissolves into paint: a watercolour scene for each event, then back out to the globe for the countdown.',
    notes: ['3D opening and finale, painted events', 'Shows every event'],
  },
  {
    id: 'watercolor-tap',
    title: 'The moving storybook, tap to open',
    status: 'draft',
    summary: 'The same storybook and paintings with a simpler opening: one tap turns the sealed envelope over and it opens, and the scenes play on their own.',
    notes: ['Variation of the storybook', 'One tap opens the envelope'],
  },
];
