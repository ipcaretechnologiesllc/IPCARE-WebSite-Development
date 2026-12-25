import { notFound } from 'next/navigation'
import Header from '@/components/site/Header'
import Footer from '@/components/site/Footer'
import ServicePageTemplate from '@/components/site/ServicePageTemplate'
import { getAllEventSubSlugs, getEventSubpage, eventServices, events } from '@/lib/event-it-data'
import { ORG_REF, serviceCountries } from '@/lib/schema'
import { eventCoverage } from '@/lib/event-it-schema'

export const revalidate = 3600

export async function generateStaticParams() {
  return getAllEventSubSlugs().map((slug) => ({ slug }))
}

// Any slug not returned by generateStaticParams returns a 404 at the framework
// level - no page code runs, no risk of a 5xx from an unrecognised slug.
export const dynamicParams = false

export async function generateMetadata(props) {
  const params = await props.params;
  const sub = getEventSubpage(params.slug)
  if (!sub) return {}

  // Pull the event's own hero image for the og:image - the `events` array
  // (already imported below for the page component) holds per-event img paths.
  // Fall back to the site default if the slug is a service sub-page (event-cctv etc.)
  // that has no matching entry in the events portfolio array.
  const event = (events || []).find((e) => e.slug === params.slug)
  const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae'
  // A subpage may set its own 1200x630 JPEG share image (ogImage); LinkedIn and some
  // chat apps don't reliably preview WebP, and the declared size must be the real one.
  const ogPath = sub.ogImage || event?.img
  const imgSrc = ogPath
    ? ogPath.startsWith('http')
      ? ogPath
      : `${BASE}${ogPath}`
    : `${BASE}/opengraph-image.png`
  const ogImages = [{ url: imgSrc, width: 1200, height: 630, alt: `${sub.h1}, Event IT by IP Care` }]

  return {
    title: sub.title,
    description: sub.metaDescription,
    alternates: { canonical: `/event-it/${params.slug}` },
    openGraph: {
      title: sub.title,
      description: sub.metaDescription,
      url: `/event-it/${params.slug}`,
      type: 'website',
      images: ogImages,
    },
  }
}

export default async function EventSubPage(props) {
  const params = await props.params;
  const sub = getEventSubpage(params.slug)
  if (!sub) notFound()

  // Look up the matching event in the events array so we can render its hero
  // image alongside the case study content. Service sub-pages
  // (temporary-data-centres, event-cctv) will not match - that's expected.
  const event = (events || []).find((e) => e.slug === params.slug)

  // Related = other event services
  const relatedServices = eventServices
    .filter((s) => s.slug !== params.slug && ['event-wifi', 'temporary-data-centres', 'event-cctv'].includes(s.slug))
    .slice(0, 3)
    .map((s) => ({ slug: `event-it/${s.slug}`, href: s.href || `/event-it/${s.slug}`, name: s.name, short: s.short, icon: s.icon }))

  // A concert case study also links to the next concert case study in the list (wrapping
  // round), so each one is reachable from a sibling and not only from the /event-it hub.
  // Ahrefs flagged /event-it/eid-al-fitr-concert-2023 for having a single internal link.
  const concerts = (events || []).filter((e) => e.category === 'Concerts' && getEventSubpage(e.slug))
  const concertIdx = concerts.findIndex((e) => e.slug === params.slug)
  const nextConcert = concertIdx >= 0 && concerts.length > 1 ? concerts[(concertIdx + 1) % concerts.length] : null
  const related = nextConcert
    ? [
        ...relatedServices,
        {
          slug: `event-it/${nextConcert.slug}`,
          href: `/event-it/${nextConcert.slug}`,
          name: `${nextConcert.name} ${nextConcert.year}`,
          short: getEventSubpage(nextConcert.slug).metaDescription,
          icon: 'Music',
        },
      ]
    : relatedServices

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (sub.faqs || []).map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae') + '/' },
      { '@type': 'ListItem', position: 2, name: 'Event IT', item: (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae') + '/event-it' },
      { '@type': 'ListItem', position: 3, name: sub.h1, item: (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae') + `/event-it/${params.slug}` },
    ],
  }
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: sub.h1,
    description: sub.metaDescription,
    provider: ORG_REF,
    areaServed: serviceCountries(),
  }

  // Case-study sub-pages (those with a matching `events` portfolio entry) get an
  // Article schema carrying the event's name, year, venue and rights holder for AI/LLM
  // citation. It is not an Event node on purpose: see eventCoverage().
  const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae'
  const imgSrc = event?.img
    ? (event.img.startsWith('http') ? event.img : `${BASE}${event.img}`)
    : `${BASE}/opengraph-image.png`
  const caseStudySchema = event ? {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: sub.h1,
    description: sub.metaDescription,
    image: [imgSrc],
    author: ORG_REF,
    publisher: ORG_REF,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE}/event-it/${params.slug}` },
    // An anonymised (NDA) case study must not publish the event's name, year or venue.
    ...(event.anonymised ? {} : eventCoverage(event)),
  } : sub.caseStudy ? {
    // Product case studies with no events-portfolio entry (lib/fortinet-case-studies.js):
    // an Article with no event details, since they are anonymised under the client NDA.
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: sub.h1,
    description: sub.metaDescription,
    image: [`${BASE}${sub.ogImage}`],
    ...(sub.datePublished ? { datePublished: sub.datePublished, dateModified: sub.dateModified || sub.datePublished } : {}),
    author: ORG_REF,
    publisher: ORG_REF,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE}/event-it/${params.slug}` },
  } : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      {caseStudySchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(caseStudySchema) }} />}
      {/* Preload the hero image so the browser fetches it before parsing body */}
      {event?.img && <link rel="preload" as="image" href={event.img} fetchPriority="high" />}
      <Header />
      <main id="main-content">
        <ServicePageTemplate
          data={event?.img ? { ...sub, heroImage: event.img, heroImageAlt: sub.heroImageAlt || `${sub.h1}, event IT delivery by IP Care` } : sub}
          related={related}
          breadcrumb={[
            { label: 'Event IT', href: '/event-it' },
            { label: sub.h1 },
          ]}
        />
      </main>
      <Footer />
    </>
  )
}
