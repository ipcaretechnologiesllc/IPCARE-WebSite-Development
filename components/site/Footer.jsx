import Link from 'next/link'
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from 'react-icons/fa'
import { SOCIAL_LINKS, GBP_DIRECTIONS_URL } from '@/lib/social-links'
import Logo from './Logo'
import { UAE_FOOTER_LINKS } from '@/lib/uae-locations'
import { isCaSite } from '@/lib/seo-region'

const MUTED = '#A0AEBF'

const services = [
  { label: 'Managed IT Services', href: '/services/managed-it' },
  { label: 'Cybersecurity', href: '/services/cybersecurity' },
  // The header menu panels are not in the crawled HTML, so this is the advisory hub's only
  // site-wide link.
  { label: 'Cybersecurity Advisory', href: '/cybersecurity-advisory' },
  { label: 'ELV & Physical Security', href: '/services/elv' },
  { label: 'Cloud Services', href: '/services/cloud' },
  { label: 'Event IT Infrastructure', href: '/event-it' },
  { label: 'Equipment Rental', href: '/rental' },
]

const company = [
  { label: 'About Us', href: '/about' },
  { label: 'Industries', href: '/industries' },
  { label: 'Case Studies', href: '/case-studies' },
  // The two product pages were linked only from the /products hub (the header menu is
  // client-rendered, so it is not in the crawled HTML). Hardcoded rather than imported
  // from lib/products-data.js to keep that data module out of this component.
  { label: 'CrewForce360', href: '/products/crewforce360' },
  { label: 'DocPilot', href: '/products/docpilot' },
  { label: 'Partners', href: '/partners' },
  { label: 'Blog', href: '/blog' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
]

// Dubai / Abu Dhabi service pages linked from every page on the .ae build — they had
// one internal link each and sat in "Crawled - currently not indexed". See
// lib/uae-locations.js. The .ca build keeps the original four columns.
const SHOW_UAE_LOCATIONS = !isCaSite()

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer
      className="pt-16 pb-8 px-6"
      style={{ background: '#0B1A46', borderTop: '3px solid #E87722' }}
    >
      <div className="max-w-[1400px] mx-auto">
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12 mb-12 ${SHOW_UAE_LOCATIONS ? 'lg:grid-cols-[26fr_17fr_14fr_22fr_21fr]' : 'lg:grid-cols-[30fr_20fr_20fr_30fr]'}`}>
          {/* Column 1 — Brand */}
          <div>
            <Logo size={56} variant="white" loading="lazy" />
            <p className="mt-5 text-sm leading-relaxed" style={{ color: MUTED }}>
              Enterprise IT solutions, cybersecurity, event infrastructure and equipment rental. Trusted since 2003.
            </p>

            <div className="flex items-center mt-6" style={{ gap: '12px' }}>
              {[
                { Ic: FaFacebookF, href: SOCIAL_LINKS.facebook, label: 'Facebook', bg: '#1877F2' },
                { Ic: FaLinkedinIn, href: SOCIAL_LINKS.linkedin, label: 'LinkedIn', bg: '#0A66C2' },
                { Ic: FaInstagram, href: SOCIAL_LINKS.instagram, label: 'Instagram', bg: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)' },
                { Ic: FaYoutube, href: SOCIAL_LINKS.youtube, label: 'YouTube', bg: '#FF0000' },
              ].map(({ Ic, href, label, bg }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="social-brand inline-flex items-center justify-center text-white"
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '9999px',
                    background: bg,
                  }}
                >
                  <Ic size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 — Services */}
          <div>
            <h4 className="footer-heading">Services</h4>
            <ul className="space-y-2 text-sm" style={{ color: MUTED }}>
              {services.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="footer-link">{s.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Company */}
          <div>
            <h4 className="footer-heading">Company</h4>
            <ul className="space-y-2 text-sm" style={{ color: MUTED }}>
              {company.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="footer-link">{c.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Dubai & Abu Dhabi service pages (.ae only) */}
          {SHOW_UAE_LOCATIONS && (
            <div>
              <h4 className="footer-heading">Dubai &amp; Abu Dhabi</h4>
              <ul className="space-y-2 text-sm" style={{ color: MUTED }}>
                {UAE_FOOTER_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="footer-link">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Column 5 — Get in Touch */}
          <div>
            <h4 className="footer-heading">Get in Touch</h4>
            <p className="text-sm leading-relaxed" style={{ color: MUTED }}>
              Ready to build something enterprise-grade?
            </p>
            <Link href="/contact" className="btn-primary mt-4">
              Contact Us <span aria-hidden="true">→</span>
            </Link>
            {SHOW_UAE_LOCATIONS && (
              <p className="mt-4 text-sm">
                <a href={GBP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="footer-link">
                  Get directions to our Abu Dhabi office
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="pt-6 flex flex-col md:flex-row md:justify-between items-center gap-3 text-center md:text-left text-[12px]"
          style={{ borderTop: '1px solid rgba(255,255,255,0.10)', color: MUTED }}
        >
          <div>&copy; {year} IP Care Technologies. All rights reserved.</div>
          <div className="flex items-center gap-3">
            <Link href="/privacy-policy" className="footer-link">Privacy Policy</Link>
            <span aria-hidden="true">&middot;</span>
            <Link href="/terms" className="footer-link">Terms of Use</Link>
            <span aria-hidden="true">&middot;</span>
            <Link href="/cookie-policy" className="footer-link">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
