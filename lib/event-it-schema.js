import { events, getAllEventSubSlugs } from '@/lib/event-it-data'

const EVENT_SUBPAGE_SLUGS = new Set(getAllEventSubSlugs())
const eventCanonicalPath = (event) => {
  if (event.link) return event.link
  if (EVENT_SUBPAGE_SLUGS.has(event.slug)) return `/event-it/${event.slug}`
  return '/event-it/portfolio'
}

// What a case study says about the event it covers, as properties of the case study
// (a CreativeWork/Article) and deliberately NOT as an Event node. Google's Event markup is
// for events the public can still book: it asks for "offers" (ticket prices), "organizer"
// and "performer", and IP Care was the IT supplier, with no tickets to sell. Marking these
// finished events up as Event only produced Search Console "Missing field" warnings.
// Never add made-up offers to silence one. Years only: some dates in events are estimates.
export function eventCoverage(ev) {
  const from = ev.startDate.slice(0, 4)
  const to = ev.endDate.slice(0, 4)
  return {
    about: { '@type': 'Thing', name: ev.name },
    temporalCoverage: from === to ? from : `${from}/${to}`,
    contentLocation: {
      '@type': 'Place',
      name: ev.location,
      address: { '@type': 'PostalAddress', addressCountry: 'AE' },
    },
    ...(ev.rightsHolder ? { mentions: { '@type': ev.rightsHolder.type, name: ev.rightsHolder.name } } : {}),
  }
}

// Portfolio ItemList of the event case studies. Render this on the /event-it hub only,
// not in the shared layout, which would repeat the whole list on every sub-page.
export const eventsItemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  '@id': 'https://www.ipcare.ae/event-it#events',
  name: 'Major Events Powered by IP Care Technologies',
  description: 'Event IT infrastructure delivered across UAE and global events since 2003.',
  // Anonymised (NDA) case studies are left out: the list publishes names and years.
  itemListElement: events.filter((ev) => !ev.anonymised).map((ev, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    item: {
      '@type': 'CreativeWork',
      name: ev.name,
      description: ev.tech,
      image: ev.img
        ? ev.img.startsWith('/')
          ? `https://www.ipcare.ae${ev.img}`
          : ev.img
        : `https://www.ipcare.ae/ipcare-logo.png`,
      url: `https://www.ipcare.ae${eventCanonicalPath(ev)}`,
      ...eventCoverage(ev),
    },
  })),
}
