import Link from 'next/link'
import { AlignLeft, ArrowRight, Check, Lock, Search, ShieldCheck, User } from 'lucide-react'
import AddToQuoteButton from './AddToQuoteButton'

// Same five tools and wording as the product page image (event-security-add-ons-v2.webp),
// drawn in HTML so it works on navy and stays readable on phones.
const TOOLS = [
  { name: 'FortiAnalyzer', does: 'Central logs and reports', Icon: AlignLeft },
  { name: 'FortiNAC', does: 'Who and what can connect', Icon: ShieldCheck },
  { name: 'FortiNDR', does: 'Watches traffic for threats', Icon: Search },
  { name: 'FortiIdentity', does: 'MFA and single sign-on', Icon: User },
  { name: 'FortiPAM', does: 'Controls and records admin access', Icon: Lock },
]

// 2 columns on phones with the fifth tile full width; 3 over 2 (centred) from sm up.
const TILE_SPAN = ['sm:col-span-2', 'sm:col-span-2', 'sm:col-span-2', 'sm:col-span-2 sm:col-start-2', 'col-span-2']

// Full-row version of ProductCard for the Event Security Add-ons on /rental/networking.
export default function SecurityAddOnsCard({ product, categorySlug }) {
  const href = `/rental/${categorySlug}/${product.slug}`
  return (
    <div
      className="rental-product-card col-span-full grid lg:grid-cols-2 gap-8 lg:gap-12 items-center p-5 sm:p-8 lg:p-10"
      style={{ background: 'linear-gradient(135deg, #0B1A46 0%, #13296B 100%)' }}
    >
      <div role="img" aria-label="Diagram: five security add-ons connected to the event network of firewall, switches and WiFi">
        <div className="mx-auto w-fit rounded-xl bg-white px-6 py-3 text-center">
          <div className="font-bold text-base" style={{ color: '#0B1A46' }}>Event Network</div>
          <div className="text-xs" style={{ color: '#58595B' }}>Firewall, Switches, WiFi</div>
        </div>
        <div className="mx-auto h-6 w-0.5 bg-[#E87722]" />
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 rounded-2xl border-2 border-[#E87722] bg-white/5 p-3 sm:p-4">
          {TOOLS.map(({ name, does, Icon }, i) => (
            <div key={name} className={`rounded-xl border border-white/15 bg-white/10 px-2 py-4 text-center ${TILE_SPAN[i]}`}>
              <Icon size={24} className="mx-auto mb-2 text-[#F28A2E]" />
              <div className="font-semibold text-sm text-white">{name}</div>
              <div className="mx-auto mt-1 max-w-[130px] text-balance text-xs leading-snug text-white/80">{does}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mono inline-block text-[13px] uppercase tracking-widest px-2 py-1 rounded mb-4 text-white bg-[#E87722]">{product.brand}</div>
        <h3 className="font-bold text-2xl md:text-3xl leading-tight mb-3 text-white">
          <Link href={href} className="hover:text-[#F28A2E] transition-colors">{product.model}</Link>
        </h3>
        <p className="text-base leading-relaxed mb-5 text-white/85">
          Add one or all five to your rented firewall. Our engineers set them up and test them before the event.
        </p>
        <ul className="space-y-2 mb-6">
          {product.specs.map((s) => (
            <li key={s} className="text-sm flex items-start gap-2 text-white/85"><Check size={16} className="text-[#F28A2E] mt-0.5 flex-shrink-0" /> {s}</li>
          ))}
        </ul>
        <div className="mb-5 font-bold text-xl text-white">Price on request</div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="sm:flex-1"><AddToQuoteButton product={{ ...product, categorySlug }} /></div>
          <Link href={href} aria-label={`View details: ${product.model}`} className="btn-ghost justify-center text-sm sm:flex-1">
            View details <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  )
}
