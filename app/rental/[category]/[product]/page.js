import Link from 'next/link'
import { notFound } from 'next/navigation'
import * as Icons from 'lucide-react'
import Header from '@/components/site/Header'
import Footer from '@/components/site/Footer'
import ProductDetailClient from './ProductDetailClient'
import ProductCard from '@/components/rental/ProductCard'
import QuickEnquiry from '@/components/site/QuickEnquiry'
import { getProduct, getAllProductParams, getRelatedProducts, resolveProductRefs, productSeo, UNBRANDED } from '@/lib/rental-data'
import { isCaSite, RENTAL_REGION } from '@/lib/seo-region'
import { ORG_REF, schemaImage } from '@/lib/schema'
import { OG_IMAGES } from '@/lib/og'
import { headingId } from '@/lib/heading-id'

export const revalidate = 3600

export async function generateStaticParams() {
  return getAllProductParams()
}

export const dynamicParams = false

export async function generateMetadata(props) {
  const params = await props.params;
  const p = getProduct(params.category, params.product)
  if (!p) return {}
  // "<Product> Rental Dubai & Abu Dhabi | IP Care" when it fits the ~60-character snippet,
  // otherwise "<Product> Rental UAE | IP Care". The old "Rental UAE & Canada | IP Care
  // Technologies" suffix alone was 44 characters, so long model names were cut off.
  const name = `${p.brand} ${p.model}`
  const cityTitle = `${name} Rental Dubai & Abu Dhabi | IP Care`
  const templateTitle = isCaSite()
    ? `${name} Rental UAE & Canada | IP Care Technologies`
    : cityTitle.length <= 60 ? cityTitle : `${name} Rental UAE | IP Care`
  const seo = productSeo[params.product] || {}
  const title = seo.title || templateTitle
  // Day-rate-only products must not advertise weekly/monthly rates in the snippet Google
  // shows — the page no longer offers them.
  // Quote-only products (rates: null in lib/rental-data.js) have no published price.
  const rateLine = !p.rates
    ? 'Price on request.'
    : p.rates.monthly != null
      ? 'Daily, weekly and monthly rates.'
      : `Day rate AED ${p.rates.daily}.`
  // Google cuts snippets at ~160 characters, so fall back to shorter wordings (short region
  // name, then only the spec's first clause, then no spec) until the sentence fits.
  const leadSpec = p.specs[0].split(/ · | — |, /)[0]
  const setupLine = p.rates ? ' Setup included.' : ''
  const descriptions = [
    `Rent ${name} in ${RENTAL_REGION.prose}. ${p.specs[0]}. ${rateLine}${setupLine}`,
    `Rent ${name} in ${RENTAL_REGION.short}. ${p.specs[0]}. ${rateLine}${setupLine}`,
    `Rent ${name} in ${RENTAL_REGION.short}. ${leadSpec}. ${rateLine}${setupLine}`,
    `Rent ${name} in ${RENTAL_REGION.short}. ${rateLine}${setupLine}`,
  ]
  const description = seo.description || descriptions.find((d) => d.length <= 160) || descriptions.at(-1)
  return {
    title,
    description,
    alternates: { canonical: `/rental/${params.category}/${params.product}` },
    openGraph: { title, description, url: `/rental/${params.category}/${params.product}`, type: 'website', images: [p.images ? p.images[0] : p.image + '?w=1200&q=85'] },
  }
}

export default async function ProductDetailPage(props) {
  const params = await props.params;
  const product = getProduct(params.category, params.product)
  if (!product) notFound()
  // A product filed outside its natural family (the iMac under laptops) names its own
  // related items, so its page links to other Macs rather than the first Dell and HP.
  const related = product.content?.related
    ? resolveProductRefs(product.content.related)
    : getRelatedProducts(params.category, params.product, 3)

  // "Pairs well with" entries whose target product exists; see pairsWith in lib/rental-data.js.
  const pairs = (product.content?.pairsWith || [])
    .map((p) => ({ ...p, item: getProduct(p.category, p.slug) }))
    .filter((p) => p.item)

  const BASE = (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae')
  const productUrl = `${BASE}/rental/${params.category}/${params.product}`

  // rates: null means the product is quoted per project and shows no price anywhere.
  const quoteOnly = !product.rates

  // Only the rental bands this product is actually priced for. Testing instruments are
  // day-rate only; everything else carries all three. Drives both the schema below and
  // keeps it consistent with the duration selector the visitor sees.
  const ratedBands = [
    { key: 'daily',   days: 1,  name: 'Daily rental rate' },
    { key: 'weekly',  days: 7,  name: 'Weekly rental rate' },
    { key: 'monthly', days: 30, name: 'Monthly rental rate' },
  ].filter((b) => product.rates?.[b.key] != null)
    .map((b) => ({ ...b, price: product.rates[b.key] }))
  const areaServed = [
    { '@type': 'City', name: 'Dubai' },
    { '@type': 'City', name: 'Abu Dhabi' },
    { '@type': 'Country', name: 'United Arab Emirates' },
    ...(isCaSite() ? [{ '@type': 'Country', name: 'Canada' }] : []),
  ]
  // Google rejects a Product without offers, reviews or ratings, and a quote-only item has
  // no price to publish, so those pages describe the rental as a Service instead.
  const productSchema = quoteOnly ? {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${product.brand} ${product.model} rental`,
    serviceType: `${product.categoryName} rental`,
    description: product.specs.join('. '),
    image: (product.images || [product.image]).map(schemaImage),
    url: productUrl,
    provider: ORG_REF,
    areaServed,
  } : {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.brand} ${product.model}`,
    ...(product.brand !== UNBRANDED ? { brand: { '@type': 'Brand', name: product.brand }, mpn: product.model } : {}),
    description: product.specs.join('. '),
    image: (product.images || [product.image]).map(schemaImage),
    sku: product.slug,
    category: product.categoryName,
    url: productUrl,
    offers: {
      '@type': 'AggregateOffer',
      businessFunction: 'https://schema.org/LeaseOut',
      priceCurrency: 'AED',
      // Day-rate-only products (testing instruments) have no weekly/monthly figure, so
      // derive these from whatever bands actually exist rather than assuming all three.
      // Publishing highPrice from an undefined monthly rate would emit invalid markup.
      lowPrice: ratedBands[0].price,
      highPrice: ratedBands[ratedBands.length - 1].price,
      offerCount: ratedBands.length,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: productUrl,
      seller: ORG_REF,
      areaServed,
      priceSpecification: ratedBands.map((b) => ({
        '@type': 'UnitPriceSpecification',
        price: b.price,
        priceCurrency: 'AED',
        referenceQuantity: { '@type': 'QuantitativeValue', value: b.days, unitCode: 'DAY' },
        name: b.name,
      })),
    },
  }

  // Single source for the FAQs: rendered below AND fed to FAQPage schema. Previously
  // this schema existed with four questions that appeared nowhere on the page, which
  // breaches Google's requirement that marked-up content be visible to users.
  const includedFaq = {
    q: `What's included when I rent the ${product.brand} ${product.model}?`,
    a: `Rental of the ${product.brand} ${product.model} includes setup across ${isCaSite() ? 'the UAE and Canada' : 'Dubai, Abu Dhabi and the wider UAE'}, plus standard accessories and configuration to your requirements. Technical support is included for the duration of the rental. Delivery and pick-up are charged separately and confirmed on your quote. MDM enrolment, locked stands and tethers, standby spare units, a dedicated on-site engineer and damage waiver are quoted separately.`,
  }
  const minimumPeriodFaq = {
    q: 'What is the minimum rental period?',
    a: quoteOnly
      ? 'We agree the period with you and quote for it, from a single event to several months. Send your dates, site and network size, and the quote will list the equipment, setup, delivery and pick-up separately, excluding VAT.'
      : product.rates.monthly != null
      ? 'One day. Daily, weekly and monthly rates are available, and the weekly and monthly bands offer better value on anything running beyond a few days. Rates shown are indicative, per unit and exclude VAT.'
      : 'One day, and this item is quoted on a day rate. For longer commissioning or handover phases, contact us and we will price the full period against your project rather than billing day by day. Rates shown are indicative, per unit and exclude VAT.',
  }
  const deliveryFaq = {
    q: 'How quickly can this be delivered?',
    a: quoteOnly
      ? 'Security equipment is configured and tested to your design before it leaves us, so the lead time depends on the scope. We confirm it on your quote. Share your event or go-live date early. Delivery and pick-up are charged separately.'
      : 'Plan on one to two days between confirmed order and delivery across the UAE. That window is the pre-delivery configuration work: imaging, enrolment and lockdown are completed before dispatch rather than at your site. Larger quantities or upcountry locations may need longer, so share your dates early. Delivery and pick-up are charged separately and confirmed on your quote.',
  }
  const supportFaq = {
    q: 'Is technical support included during the rental period?',
    a: 'Yes. Setup and ongoing technical support are included for all rental equipment, with replacement options available in case of a fault. A dedicated on-site engineer for the duration of an event is available and quoted separately.',
  }
  // Every product page carried the same four FAQs, which made sibling pages (iPad Pro vs
  // iPad Air) near-duplicates. Products with their own FAQs lead with them and keep only
  // the two generic answers that still differ per item: rental period and lead time.
  const faqs = product.content?.faqs?.length
    ? [...product.content.faqs, minimumPeriodFaq, deliveryFaq]
    : [includedFaq, minimumPeriodFaq, deliveryFaq, supportFaq]

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae') + '/' },
      { '@type': 'ListItem', position: 2, name: 'Rental Hub', item: (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae') + '/rental' },
      { '@type': 'ListItem', position: 3, name: product.categoryName, item: (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae') + `/rental/${params.category}` },
      { '@type': 'ListItem', position: 4, name: `${product.brand} ${product.model}`, item: (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.ipcare.ae') + `/rental/${params.category}/${params.product}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header />
      <main id="main-content">
        <div className="px-6 pt-6" style={{ background: '#F4F6FA' }}>
          <nav className="max-w-[1400px] mx-auto text-xs flex items-center gap-1.5 flex-wrap" aria-label="Breadcrumb" style={{ color: '#58595B' }}>
            <Link href="/" className="hover:text-[#E87722]">Home</Link>
            <Icons.ChevronRight size={12}/>
            <Link href="/rental" className="hover:text-[#E87722]">Rental Hub</Link>
            <Icons.ChevronRight size={12}/>
            <Link href={`/rental/${params.category}`} className="hover:text-[#E87722]">{product.categoryName}</Link>
            <Icons.ChevronRight size={12}/>
            <span style={{ color: '#0B1A46' }}>{product.model}</span>
          </nav>
        </div>

        <ProductDetailClient product={product} categorySlug={params.category}/>

        <QuickEnquiry variant="rental" source="rental-product" context={`${product.brand} ${product.model}`} equipment={`${product.brand} ${product.model}`} />

        {/* Deployment detail + FAQs. The prose block renders only for products that
            define content in lib/rental-data.js; the FAQs render for every product,
            since their schema was already being emitted with nothing visible. */}
        <section className="py-14 md:py-16 px-6" style={{ background: '#FFFFFF' }}>
          <div className="max-w-[820px] mx-auto">
            {product.content && (
              <>
                <h2 id={headingId(`Renting the ${product.brand} ${product.model}`)} className="text-2xl font-bold mb-5" style={{ color: '#0B1A46' }}>
                  Renting the {product.brand} {product.model}
                </h2>
                {product.content.body?.map((p, i) => (
                  <p key={i} className="leading-relaxed mb-4" style={{ color: '#58595B' }}>{p}</p>
                ))}

                {/* Other sizes or configurations of the same item that don't have their own page. */}
                {product.content.options && (
                  <div className="mt-8 mb-6">
                    <h2 id={headingId(product.content.options.h2)} className="text-2xl font-bold mb-4" style={{ color: '#0B1A46' }}>{product.content.options.h2}</h2>
                    <div className="overflow-x-auto rounded-lg" style={{ border: '1px solid #E2E6EE' }} role="region" aria-label={product.content.options.h2} tabIndex={0}>
                      <table className="w-full min-w-[560px] text-sm text-left">
                        <caption className="sr-only">{product.content.options.h2}</caption>
                        <thead style={{ background: '#F4F6FA', color: '#0B1A46' }}>
                          <tr>
                            {product.content.options.columns.map((c) => <th key={c} scope="col" className="px-4 py-3 font-semibold">{c}</th>)}
                          </tr>
                        </thead>
                        <tbody style={{ color: '#58595B' }}>
                          {product.content.options.rows.map((row) => (
                            <tr key={row[0]} style={{ borderTop: '1px solid #E2E6EE' }}>
                              {row.map((cell, i) => i === 0
                                ? <th key={i} scope="row" className="px-4 py-3 font-semibold" style={{ color: '#0B1A46' }}>{cell}</th>
                                : <td key={i} className="px-4 py-3">{cell}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {product.content.options.note && <p className="mt-3 text-sm" style={{ color: '#58595B' }}>{product.content.options.note}</p>}
                  </div>
                )}

                {product.content.usedFor?.length > 0 && (
                  <div className="mt-8 mb-6">
                    <h2 id="typical-deployments" className="text-2xl font-bold mb-4" style={{ color: '#0B1A46' }}>Typical deployments</h2>
                    <ul className="space-y-2">
                      {product.content.usedFor.map((u) => (
                        <li key={u} className="flex items-start gap-2.5" style={{ color: '#58595B' }}>
                          <Icons.Check size={16} className="text-[#E87722] mt-1 flex-shrink-0"/>
                          <span>{u}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Deep-dive article for this specific product, where one exists. Several
                    testing-equipment items have a dedicated blog post that previously had
                    no link from the rental page it belongs to. */}
                {product.content.readMore && (
                  <div className="mb-10 rounded-lg p-5" style={{ background: '#F4F6FA', borderLeft: '3px solid #E87722' }}>
                    <div className="mono text-[11px] uppercase tracking-widest mb-2" style={{ color: '#58595B' }}>Further reading</div>
                    <ul className="space-y-2">
                      {[].concat(product.content.readMore).map(({ href, label }) => (
                        <li key={href}>
                          <Link href={href} className="font-semibold hover:underline inline-flex items-center gap-1.5" style={{ color: '#0B1A46' }}>
                            {label}
                            <Icons.ArrowRight size={15} className="text-[#E87722] flex-shrink-0"/>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            <h2 id="frequently-asked-questions" className="text-2xl font-bold mb-6" style={{ color: '#0B1A46' }}>Frequently asked questions</h2>
            {faqs.map(({ q, a }) => (
              <details key={q} className="mb-3 rounded-lg p-4" style={{ background: '#F4F6FA' }}>
                <summary className="font-semibold cursor-pointer" style={{ color: '#0B1A46' }}>{q}</summary>
                <p className="leading-relaxed mt-3" style={{ color: '#58595B' }}>{a}</p>
              </details>
            ))}

            {pairs.length > 0 && (
              <div className="mt-10">
                <h2 id="pairs-well-with" className="text-2xl font-bold mb-4" style={{ color: '#0B1A46' }}>Pairs well with</h2>
                <ul className="space-y-3">
                  {pairs.map(({ category, slug, note, item }) => (
                    <li key={slug} className="leading-relaxed" style={{ color: '#58595B' }}>
                      <Link href={`/rental/${category}/${slug}`} className="font-semibold hover:underline" style={{ color: '#0B1A46' }}>
                        {item.brand} {item.model}
                      </Link>
                      {': '}{note}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-8 text-sm" style={{ color: '#58595B' }}>
              See all{' '}
              <Link href={`/rental/${params.category}`} className="text-[#E87722] hover:underline">
                {product.categoryName.toLowerCase()} available for rental
              </Link>
              , or{' '}
              <Link href="/contact" className="text-[#E87722] hover:underline">talk to our team</Link>{' '}
              about a specific deployment.
            </p>
          </div>
        </section>

        {/* Related products */}
        <section className="py-16 md:py-20 px-6" style={{ background: '#F4F6FA' }}>
          <div className="max-w-[1400px] mx-auto">
            <div className="mb-10">
              <div className="mono text-[#E87722] text-xs uppercase tracking-[0.25em] mb-3">Frequently Rented Together</div>
              <h2 id="related-products" className="text-2xl md:text-3xl font-bold" style={{ color: '#0B1A46' }}>Related Products</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((r) => (
                <ProductCard key={r.slug} product={r} categorySlug={r.categorySlug}/>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
