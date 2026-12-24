import Link from 'next/link'
import * as Icons from 'lucide-react'
import { headingId } from '@/lib/heading-id'
import { imgDims, responsive, SIZES } from '@/lib/responsive-image'

// Sections for a rental category sold as a service instead of a list of devices
// (`packages` in lib/rental-data.js; today only event WiFi). Server components: the
// Icons[name] lookup never reaches the browser.

const NAVY = '#0B1A46'
const GREY = '#58595B'

const waLink = (text) => `https://wa.me/971506828290?text=${encodeURIComponent(text)}`

function PackageCard({ pkg, categoryName }) {
  const included = pkg.engineer === 'included'
  return (
    <article className="rental-product-card overflow-hidden flex flex-col h-full">
      <div className="relative h-52 overflow-hidden" style={{ background: NAVY }}>
        <img src={pkg.image} {...responsive(pkg.image, SIZES.third)} {...imgDims(pkg.image)} alt={pkg.alt} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
      </div>
      <div className="flex-1 flex flex-col p-6">
        <h3 className="font-bold text-xl leading-snug mb-1.5" style={{ color: NAVY }}>{pkg.name}</h3>
        <p className="text-sm leading-relaxed mb-4" style={{ color: GREY }}>{pkg.bestFor}</p>
        <ul className="space-y-2 mb-4">
          {pkg.includes.map((item) => (
            <li key={item} className="text-sm flex items-start gap-2" style={{ color: GREY }}>
              <Icons.Check size={16} aria-hidden="true" className="text-[#E87722] mt-0.5 flex-shrink-0" /> {item}
            </li>
          ))}
          <li className="text-sm flex items-start gap-2 font-semibold" style={{ color: NAVY }}>
            {included
              ? <Icons.UserCheck size={16} aria-hidden="true" className="text-[#E87722] mt-0.5 flex-shrink-0" />
              : <Icons.UserPlus size={16} aria-hidden="true" className="text-[#E87722] mt-0.5 flex-shrink-0" />}
            {included ? 'Engineer on site during the event' : 'Engineer on site: optional extra'}
          </li>
        </ul>
        <div className="mt-auto">
          {pkg.proof && (
            <Link href={pkg.proof.href} className="group/proof flex items-start gap-2 text-sm rounded-lg p-3 mb-4 transition-colors hover:bg-[#E9EDF5]" style={{ background: '#F4F6FA', color: NAVY }}>
              <Icons.Award size={16} aria-hidden="true" className="text-[#E87722] mt-0.5 flex-shrink-0" />
              <span><span className="font-semibold">Delivered:</span> <span className="underline underline-offset-2 group-hover/proof:text-[#B4530F]">{pkg.proof.text}</span></span>
            </Link>
          )}
          <a
            href={waLink(`Hi, I'd like a quote for ${categoryName}: ${pkg.name}`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Get a quote on WhatsApp for ${pkg.name}`}
            className="btn-primary w-full justify-center"
          >
            <Icons.MessageCircle size={16} aria-hidden="true" className="mr-2" /> Get a Quote
          </a>
        </div>
      </div>
    </article>
  )
}

export function PackageGrid({ cat }) {
  const h2 = `${cat.name} packages by event type`
  return (
    <section className="px-6 pt-14 pb-14" style={{ background: '#F4F6FA' }} aria-labelledby={headingId(h2)}>
      <div className="max-w-[1300px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 id={headingId(h2)} className="scroll-mt-28 text-2xl md:text-4xl font-bold mb-3" style={{ color: NAVY }}>{h2}</h2>
          <p className="leading-relaxed" style={{ color: GREY }}>Pick the one closest to your event. We adjust it to your venue, dates and guests, then send you a quote.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cat.packages.map((pkg) => <PackageCard key={pkg.name} pkg={pkg} categoryName={cat.name} />)}
        </div>
        {cat.crossLink && (
          <div className="mt-10 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 bg-white" style={{ border: '1px solid rgba(11,26,70,0.12)' }}>
            <div>
              <h2 id={headingId(cat.crossLink.h2)} className="text-xl font-bold mb-1" style={{ color: NAVY }}>{cat.crossLink.h2}</h2>
              <p className="leading-relaxed" style={{ color: GREY }}>{cat.crossLink.body}</p>
            </div>
            <Link href={cat.crossLink.href} className="btn-ghost-light justify-center flex-shrink-0">
              {cat.crossLink.label} <Icons.ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

export function ServiceSteps({ cat }) {
  const { process: steps, internet } = cat
  return (
    <>
      {steps && (
        <section className="py-16 px-6" style={{ background: '#FFFFFF' }} aria-labelledby="how-it-works">
          <div className="max-w-[1300px] mx-auto">
            <h2 id="how-it-works" className="scroll-mt-28 text-2xl md:text-3xl font-bold text-center mb-10" style={{ color: NAVY }}>How it works</h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-8">
              {steps.map((s, i) => {
                const Icon = Icons[s.icon]
                return (
                  <li key={s.t} className="flex lg:flex-col gap-4">
                    <span className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#E87722]/10">
                      <Icon size={22} aria-hidden="true" className="text-[#E87722]" />
                    </span>
                    <div>
                      <h3 className="font-bold text-lg mb-1" style={{ color: NAVY }}>{i + 1}. {s.t}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: GREY }}>{s.d}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>
      )}
      {internet && (
        <section className="py-16 px-6" style={{ background: NAVY }} aria-labelledby={headingId(internet.h2)}>
          <div className="max-w-[1300px] mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 id={headingId(internet.h2)} className="scroll-mt-28 text-2xl md:text-3xl font-bold mb-3 text-white">{internet.h2}</h2>
              <p className="leading-relaxed text-white/85">{internet.intro}</p>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {internet.options.map((o) => {
                const Icon = Icons[o.icon]
                return (
                  <li key={o.t} className="rounded-2xl p-6 border border-white/15 bg-white/5">
                    <Icon size={26} aria-hidden="true" className="text-[#F28A2E] mb-4" />
                    <h3 className="font-bold text-lg mb-2 text-white">{o.t}</h3>
                    <p className="text-sm leading-relaxed text-white/85">{o.d}</p>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
