'use client'

import { useState } from 'react'
import * as Icons from 'lucide-react'
import AddToQuoteButton from '@/components/rental/AddToQuoteButton'
import { srcSetFor } from '@/lib/responsive-image'
import { RENTAL_REGION } from '@/lib/seo-region'

// Gallery sizes: the main image fills 3/5 of the 1300px grid on desktop, full width
// (minus padding) below lg; thumbnails are a third of that.
const MAIN_SIZES = '(min-width: 1024px) 740px, calc(100vw - 48px)'
const THUMB_SIZES = '(min-width: 1024px) 240px, 30vw'

const DURATIONS = [
  { key: 'daily', label: 'Daily', sub: '24 hours' },
  { key: 'weekly', label: 'Weekly', sub: '7 days' },
  { key: 'monthly', label: 'Monthly', sub: '30 days' },
]

export default function ProductDetailClient({ product, categorySlug }) {
  // Some products are day-rate only (testing instruments), so weekly/monthly may not
  // exist. Default to weekly where it does, otherwise the first band that's priced —
  // a hardcoded 'weekly' would otherwise be sent to the quote cart as a duration the
  // product has no rate for.
  // Quote-only products (rates: null) offer every duration and show "On request" for the price.
  const quoteOnly = !product.rates
  const availableDurations = quoteOnly ? DURATIONS : DURATIONS.filter((d) => product.rates[d.key] != null)
  const [duration, setDuration] = useState(
    availableDurations.some((d) => d.key === 'weekly') ? 'weekly' : (availableDurations[0]?.key || 'daily')
  )
  const [qty, setQty] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  // The three gallery slots are tonal variants of one photo, made with Unsplash's `sat`/`sharp`
  // params. Local /public images ignore those params, so adding them there only published
  // extra duplicate image URLs (flagged as "more than three parameters in URL") for the same
  // file. Local images keep their clean path; only remote Unsplash photos get the variants.
  const images = product.images
    ? product.images
    : product.image.startsWith('http')
      ? [`${product.image}?w=1200&fm=webp&q=82`, `${product.image}?w=1200&fm=webp&q=82&sat=-20`, `${product.image}?w=1200&fm=webp&q=82&sharp=20`]
      : [product.image, product.image, product.image]

  return (
    <section className="py-10 md:py-14 px-6" style={{ background: '#F4F6FA' }}>
      <div className="max-w-[1300px] mx-auto grid lg:grid-cols-5 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-3">
          <div className="overflow-hidden aspect-[4/3] relative mb-4 rounded-2xl" style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.08)', boxShadow: '0 8px 32px rgba(10,26,70,0.10)' }}>
            <img src={images[activeImage]} srcSet={srcSetFor(images[activeImage])} sizes={MAIN_SIZES} alt={`${product.brand} ${product.model}`} className="w-full h-full object-contain p-6"/>
            <span className="absolute top-4 left-4 mono text-[11px] uppercase tracking-widest px-2.5 py-1 rounded" style={{ background: '#E87722', color: '#fff' }}>{product.brand}</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {images.map((img, i) => (
              <button key={i} onClick={() => setActiveImage(i)} className={`aspect-[4/3] rounded-lg overflow-hidden transition ${activeImage === i ? 'ring-2 ring-[#E87722]' : 'opacity-70 hover:opacity-100'}`} style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.08)' }}>
                <img src={img} srcSet={srcSetFor(img)} sizes={THUMB_SIZES} alt="" loading="lazy" className="w-full h-full object-contain p-2"/>
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2">
          <div className="mono text-xs uppercase tracking-widest mb-2" style={{ color: '#58595B' }}>{product.brand}</div>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight" style={{ color: '#0B1A46' }}>{product.model}</h1>
          <ul className="mt-5 space-y-2">
            {product.specs.map((s, i) => (
              <li key={i} className="text-sm flex items-start gap-2" style={{ color: '#58595B' }}><Icons.Check size={14} className="text-[#E87722] mt-0.5 flex-shrink-0"/>{s}</li>
            ))}
          </ul>

          {/* Duration selector */}
          <div className="mt-8">
            <div className="mono text-[11px] uppercase tracking-widest mb-3" style={{ color: '#58595B' }}>Rental Duration</div>
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, availableDurations.length)}, minmax(0, 1fr))` }}>
              {availableDurations.map((d) => (
                <button key={d.key} onClick={() => setDuration(d.key)} className={`px-3 py-3 rounded-lg text-center transition ${duration === d.key ? 'bg-[#E87722] border-[#E87722] text-white' : ''}`} style={duration === d.key ? {} : { background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.12)', color: '#0B1A46' }}>
                  <div className="text-sm font-semibold">{d.label}</div>
                  {/* The rate was previously sent to Google in Product/AggregateOffer JSON-LD but
                      never rendered, so the page marked up a price no visitor could see. That
                      breaches Google's structured-data guidelines (marked-up content must be
                      visible) and left searchers on "…rental price" queries with no answer —
                      these pages sit at position 28-30 with near-zero clicks. */}
                  {product.rates?.[d.key] != null && (
                    <div className="mono text-[13px] font-bold mt-1">AED {product.rates[d.key].toLocaleString('en-AE')}</div>
                  )}
                  {quoteOnly && <div className="text-[13px] font-bold mt-1">On request</div>}
                  <div className="mono text-[10px] opacity-75">{d.sub}</div>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed" style={{ color: '#58595B' }}>
              {quoteOnly
                ? 'Priced per project. Your quote lists the equipment, setup, delivery and pick-up separately, excluding VAT.'
                : 'Indicative rates per unit, excluding VAT, delivery and pick-up. Setup is included. Final pricing is scoped per project and confirmed on your quote.'}
            </p>
            <details className="mt-3">
              <summary className="mono text-[11px] text-[#E87722] cursor-pointer uppercase tracking-widest hover:underline">Custom date range ↗</summary>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <input type="date" className="px-3 py-2 rounded-lg text-sm" style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.12)', color: '#0B1A46' }}/>
                <input type="date" className="px-3 py-2 rounded-lg text-sm" style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.12)', color: '#0B1A46' }}/>
              </div>
            </details>
          </div>

          {/* Quantity */}
          <div className="mt-6">
            <div className="mono text-[11px] uppercase tracking-widest mb-3" style={{ color: '#58595B' }}>Quantity</div>
            <div className="flex items-center gap-3">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.12)', color: '#0B1A46' }}><Icons.Minus size={14}/></button>
              <div className="min-w-[60px] text-center font-semibold text-xl mono" style={{ color: '#0B1A46' }}>{qty}</div>
              <button onClick={() => setQty(qty + 1)} className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.12)', color: '#0B1A46' }}><Icons.Plus size={14}/></button>
            </div>
          </div>

          {/* Add to quote */}
          <div className="mt-8">
            <AddToQuoteButton product={{ ...product, categorySlug }} duration={duration} quantity={qty} size="md"/>
          </div>

          {/* Delivery note */}
          <div className="mt-6 p-4 rounded-xl space-y-2" style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.08)', boxShadow: '0 8px 32px rgba(10,26,70,0.08)' }}>
            <div className="text-sm flex items-start gap-2" style={{ color: '#0B1A46' }}><Icons.Truck size={14} className="text-[#E87722] mt-0.5"/>Available <strong>{RENTAL_REGION.short}</strong></div>
            <div className="text-sm flex items-start gap-2" style={{ color: '#0B1A46' }}><Icons.Wrench size={14} className="text-[#E87722] mt-0.5"/><span>{quoteOnly ? <><strong>Setup</strong>, delivery and pick-up quoted separately</> : <><strong>Setup</strong> included, delivery and pick-up extra</>}</span></div>
            <div className="text-sm flex items-start gap-2" style={{ color: '#0B1A46' }}><Icons.Headphones size={14} className="text-[#E87722] mt-0.5"/><strong>Technical Support</strong> during rental</div>
          </div>
        </div>
      </div>

      {/* Specs table */}
      <div className="max-w-[1300px] mx-auto mt-14">
        <div className="p-7 md:p-9 rounded-2xl" style={{ background: '#FFFFFF', border: '1px solid rgba(11,26,70,0.06)', boxShadow: '0 8px 32px rgba(10,26,70,0.10)' }}>
          <h2 id="full-specifications" className="text-2xl font-bold mb-6" style={{ color: '#0B1A46' }}>Full Specifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3">
            {Object.entries(product.fullSpecs).map(([k, v]) => (
              <div key={k} className="flex items-start justify-between py-2 border-b gap-4" style={{ borderColor: 'rgba(11,26,70,0.08)' }}>
                <span className="mono text-[11px] uppercase tracking-wider" style={{ color: '#58595B' }}>{k.replace(/_/g, ' ')}</span>
                <span className="text-sm text-right font-medium" style={{ color: '#0B1A46' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
