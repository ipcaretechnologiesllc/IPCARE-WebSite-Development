import Link from 'next/link'
import { notFound } from 'next/navigation'
import * as Icons from 'lucide-react'
import Header from '@/components/site/Header'
import Footer from '@/components/site/Footer'
import ProductCard from '@/components/rental/ProductCard'
import SecurityAddOnsCard from '@/components/rental/SecurityAddOnsCard'
import QuickEnquiry from '@/components/site/QuickEnquiry'
import { PackageGrid, ServiceSteps } from '@/components/rental/ServicePackages'
import { getCategory, getAllCategorySlugs, getCrossListedProducts, UNBRANDED } from '@/lib/rental-data'
import { RENTAL_REGION } from '@/lib/seo-region'
import { ORG_REF, schemaImage, serviceCountries } from '@/lib/schema'
import { OG_IMAGES } from '@/lib/og'
import { headingId } from '@/lib/heading-id'

export const revalidate = 3600

export async function generateStaticParams() {
  return getAllCategorySlugs().map((category) => ({ category }))
}

export const dynamicParams = false

export async function generateMetadata(props) {
  const params = await props.params;
  const cat = getCategory(params.category)
  if (!cat) return {}
  return {
    title: cat.title,
    description: cat.metaDescription,
    alternates: { canonical: `/rental/${params.category}` },
    openGraph: { title: cat.title, description: cat.metaDescription, url: `/rental/${params.category}`, type: 'website', images: OG_IMAGES },
  }
}

export default async function CategoryPage(props) {
  const params = await props.params;
  const cat = getCategory(params.category)
  if (!cat) notFound()

  const BASE = (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae')
  // Every product shown on this page, as { product, categorySlug }: the category's own,
  // then any cross-listed from elsewhere (e.g. the iMac on /rental/macbooks), which keep
  // their home category so cards and schema point at the one canonical product URL.
  const all = [
    ...cat.products.map((product) => ({ product, categorySlug: params.category })),
    ...getCrossListedProducts(params.category).map((product) => ({ product, categorySlug: product.categorySlug })),
  ]
  // Categories with `groups` show one headed grid per equipment type. Products no group
  // names go in a last "More equipment" group, so a new product is never silently hidden.
  const grouped = new Set(cat.groups?.flatMap((g) => g.slugs))
  const groups = cat.groups ? [
    ...cat.groups.map((g) => ({ name: g.name, note: g.note, items: g.slugs.map((slug) => all.find(({ product }) => product.slug === slug)).filter(Boolean) })),
    { name: 'More equipment', items: all.filter(({ product }) => !grouped.has(product.slug)) },
  ].filter((g) => g.items.length > 0) : null
  // Schema positions and the enquiry form options follow the order shown on the page.
  const listed = groups ? groups.flatMap((g) => g.items) : all
  const productGrid = (items) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {items.map(({ product, categorySlug }) => {
        // The security add-ons get a highlighted card across the whole row.
        const Card = product.slug === 'event-security-add-ons' ? SecurityAddOnsCard : ProductCard
        return <Card key={`${categorySlug}/${product.slug}`} product={product} categorySlug={categorySlug}/>
      })}
    </div>
  )
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Rental Hub', item: BASE + '/rental' },
      { '@type': 'ListItem', position: 3, name: cat.name, item: BASE + `/rental/${params.category}` },
    ],
  }
  // A category with `packages` (event WiFi) sells a service, not devices: it publishes a
  // Service with its packages and no price, because every package is quoted per event.
  const listingSchema = cat.packages ? {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${cat.h1 || cat.name}, ${RENTAL_REGION.short}`,
    serviceType: `${cat.name} rental`,
    description: cat.description,
    url: `${BASE}/rental/${params.category}`,
    provider: ORG_REF,
    areaServed: serviceCountries(),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${cat.name} packages by event type`,
      itemListElement: cat.packages.map((p) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: `${cat.name}: ${p.name}`, description: `${p.bestFor}. ${p.includes.join('. ')}.` },
      })),
    },
  } : {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${cat.name} for rent in ${RENTAL_REGION.short}`,
    itemListOrder: 'https://schema.org/ItemListUnordered',
    numberOfItems: listed.length,
    itemListElement: listed.map(({ product: p, categorySlug }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${BASE}/rental/${categorySlug}/${p.slug}`,
      // Quote-only products publish no price, and a Product without offers is invalid for
      // Google, so they are listed by name and URL only.
      ...(!p.rates ? { name: `${p.brand} ${p.model}` } : { item: {
        '@type': 'Product',
        name: `${p.brand} ${p.model}`,
        ...(p.brand !== UNBRANDED ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
        image: schemaImage(p.image),
        url: `${BASE}/rental/${categorySlug}/${p.slug}`,
        offers: {
          '@type': 'AggregateOffer',
          businessFunction: 'https://schema.org/LeaseOut',
          priceCurrency: 'AED',
          // Day-rate-only products have no monthly figure — fall back through the bands
          // that exist rather than emitting an undefined highPrice.
          lowPrice: p.rates.daily,
          highPrice: p.rates.monthly ?? p.rates.weekly ?? p.rates.daily,
          offerCount: [p.rates.daily, p.rates.weekly, p.rates.monthly].filter((r) => r != null).length,
          availability: 'https://schema.org/InStock',
          seller: ORG_REF,
        },
      } }),
    })),
  }

  // FAQ schema is generated from the same cat.content.faqs the page renders below, so the
  // markup can never describe content that isn't visible — the mismatch that had these
  // pages sending prices to Google that no visitor could see.
  const faqSchema = cat.content?.faqs?.length ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cat.content.faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  } : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listingSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <Header />
      <main id="main-content">
        <div className="max-w-[1400px] mx-auto px-6 pt-6">
          <nav className="text-xs text-white/50 flex items-center gap-1.5 flex-wrap" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white">Home</Link>
            <Icons.ChevronRight size={12}/>
            <Link href="/rental" className="hover:text-white">Rental Hub</Link>
            <Icons.ChevronRight size={12}/>
            <span className="text-white/80">{cat.name}</span>
          </nav>
        </div>

        {/* Hero */}
        <section className="py-14 md:py-16 px-6">
          <div className="max-w-[1200px] mx-auto text-center">
            <div className="mono text-[#E87722] text-xs uppercase tracking-[0.25em] mb-3">{cat.keyword}</div>
            {/* `h1` overrides the generated "<name> Rental" wording where the category's
                display name doesn't match how people search for it (see rental-data.js). */}
            <h1 className="text-white text-3xl md:text-5xl font-bold leading-tight max-w-3xl mx-auto">{cat.h1 || `${cat.name} Rental`}, <span className="text-[#E87722]">{RENTAL_REGION.short}</span></h1>
            <p className="body-text mt-5 max-w-2xl mx-auto">{cat.description}</p>
            {/* Above-the-fold contact route. The site-wide click listener in Analytics.jsx
                counts these as whatsapp_click / phone_click with this page as the topic. */}
            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center items-center">
              <a
                href={`https://wa.me/971506828290?text=${encodeURIComponent(`Hi, I'd like a rental quote for: ${cat.name}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary whitespace-nowrap"
              >
                <Icons.MessageCircle size={16} className="mr-2" /> Get a quote on WhatsApp
              </a>
              <a href="tel:+971506828290" className="btn-ghost whitespace-nowrap">
                <Icons.Phone size={14} className="mr-2" /> Call +971 50 6828290
              </a>
            </div>
          </div>
        </section>

        {cat.packages && <PackageGrid cat={cat} />}

        {/* Products */}
        {!cat.packages && <section className="pb-14 px-6" style={{ background: '#F4F6FA', paddingTop: '56px' }}>
          <div className="max-w-[1400px] mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div className="mono text-xs" style={{ color: '#58595B' }}>{listed.length} products</div>
              <div className="flex gap-2">
                <Link href="/rental" className="filter-pill-light" style={{ background: '#E87722', borderColor: '#E87722', color: '#ffffff' }}>All Categories</Link>
              </div>
            </div>
            {groups ? (
              <>
                <nav aria-label="Equipment types" className="flex flex-wrap gap-2 mb-10">
                  {groups.map((g) => (
                    <a key={g.name} href={`#${headingId(g.name)}`} className="filter-pill-light min-h-[44px]">{g.name} ({g.items.length})</a>
                  ))}
                </nav>
                <div className="space-y-14">
                  {groups.map((g) => (
                    <section key={g.name} aria-labelledby={headingId(g.name)}>
                      <h2 id={headingId(g.name)} className="scroll-mt-28 text-2xl font-bold mb-5 pb-3" style={{ color: '#0B1A46', borderBottom: '2px solid #E87722' }}>{g.name}</h2>
                      {g.note && (
                        <p className="mb-5" style={{ color: '#58595B' }}>
                          {g.note.text}{' '}
                          <Link href={g.note.href} className="font-semibold underline underline-offset-2 hover:text-[#B4530F]" style={{ color: '#0B1A46' }}>{g.note.label}</Link>
                        </p>
                      )}
                      {productGrid(g.items)}
                    </section>
                  ))}
                </div>
              </>
            ) : productGrid(listed)}
          </div>
        </section>}

        {/* Call-back form for visitors who'd rather describe the job than build a quote cart.
            Rental category pages are the site's main organic entry point. */}
        <QuickEnquiry variant="rental" source="rental-category" context={cat.name} equipmentOptions={cat.packages ? cat.packages.map((p) => p.name) : [...new Set(listed.map(({ product }) => `${product.brand} ${product.model}`))]} labels={cat.enquiry} sectionStyle={{ paddingTop: 0, paddingBottom: '72px' }} />

        <ServiceSteps cat={cat} />

        {/* Long-form category content — rendered only for categories that define it. */}
        {cat.content && (
          <section className="py-16 px-6" style={{ background: '#FFFFFF' }}>
            <div className="max-w-[820px] mx-auto">
              {cat.content.intro && (
                <p className="text-lg leading-relaxed mb-10" style={{ color: '#0B1A46' }}>{cat.content.intro}</p>
              )}

              {cat.content.sections?.map((s) => (
                <div key={s.h2} className="mb-10">
                  <h2 id={headingId(s.h2)} className="text-2xl font-bold mb-4" style={{ color: '#0B1A46' }}>{s.h2}</h2>
                  {s.body.map((p, i) => (
                    <p key={i} className="leading-relaxed mb-4" style={{ color: '#58595B' }}>{p}</p>
                  ))}
                  {s.link && (
                    <p className="leading-relaxed mb-4" style={{ color: '#58595B' }}>
                      {s.link.text}{' '}
                      <Link href={s.link.href} className="font-semibold underline underline-offset-4" style={{ color: '#0B1A46' }}>{s.link.label}</Link>.
                    </p>
                  )}
                  {s.table && (
                    <div className="overflow-x-auto mt-6 rounded-lg" style={{ border: '1px solid #E2E6EE' }}>
                      <table className="w-full min-w-[640px] text-sm text-left">
                        {s.table.caption && <caption className="sr-only">{s.table.caption}</caption>}
                        <thead style={{ background: '#F4F6FA', color: '#0B1A46' }}>
                          <tr>
                            {s.table.columns.map((c) => <th key={c} scope="col" className="px-4 py-3 font-semibold">{c}</th>)}
                          </tr>
                        </thead>
                        <tbody style={{ color: '#58595B' }}>
                          {s.table.rows.map((row) => (
                            <tr key={row[0]} style={{ borderTop: '1px solid #E2E6EE' }}>
                              {row.map((cell, i) => i === 0
                                ? <th key={i} scope="row" className="px-4 py-3 font-semibold" style={{ color: '#0B1A46' }}>{cell}</th>
                                : <td key={i} className="px-4 py-3">{cell}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}

              {cat.content.caseStudy && (
                <div className="mb-10 rounded-xl p-6 md:p-8" style={{ background: '#F4F6FA', borderLeft: '3px solid #E87722' }}>
                  <h2 id={headingId(cat.content.caseStudy.h2)} className="text-2xl font-bold mb-4" style={{ color: '#0B1A46' }}>{cat.content.caseStudy.h2}</h2>
                  <p className="leading-relaxed mb-4" style={{ color: '#58595B' }}>{cat.content.caseStudy.body}</p>
                  {cat.content.caseStudy.links?.length > 0 && (
                    <ul className="flex flex-wrap gap-2 mb-5">
                      {cat.content.caseStudy.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="filter-pill-light">{l.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {cat.content.caseStudy.href && (
                    <Link href={cat.content.caseStudy.href} className="mono text-[12px] uppercase tracking-widest text-[#E87722] hover:underline inline-flex items-center gap-1">
                      {cat.content.caseStudy.linkLabel || 'Read more'} <Icons.ArrowRight size={13}/>
                    </Link>
                  )}
                </div>
              )}

              {cat.content.faqs?.length > 0 && (
                <div>
                  <h2 id="frequently-asked-questions" className="text-2xl font-bold mb-6" style={{ color: '#0B1A46' }}>Frequently asked questions</h2>
                  {cat.content.faqs.map(({ q, a }) => (
                    <details key={q} className="mb-3 rounded-lg p-4" style={{ background: '#F4F6FA' }}>
                      <summary className="font-semibold cursor-pointer" style={{ color: '#0B1A46' }}>{q}</summary>
                      <p className="leading-relaxed mt-3" style={{ color: '#58595B' }}>{a}</p>
                    </details>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Related categories */}
        <section className="py-12 px-6" style={{ background: '#F4F6FA' }}>
          <div className="max-w-[1300px] mx-auto text-center">
            <h2 id="explore-other-categories" className="text-2xl font-bold mb-6" style={{ color: '#0B1A46' }}>Explore Other Categories</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {getAllCategorySlugs().filter(s => s !== params.category).map(s => {
                const c = getCategory(s)
                return <Link key={s} href={`/rental/${s}`} className="filter-pill-light">{c.name}</Link>
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
