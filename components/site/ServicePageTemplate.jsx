'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import * as Icons from 'lucide-react'
import { usePathname } from 'next/navigation'
import CTAPhoneButtons from './CTAPhoneButtons'
import CertificationsBand from './CertificationsBand'
import QuickEnquiry, { serviceForPath } from './QuickEnquiry'
import { responsive, SIZES } from '@/lib/responsive-image'
import { ICONS } from '@/lib/icon-map'
import { headingId, nodeText } from '@/lib/heading-id'

/* ── Icon helper ─────────────────────────────────────────────────────────── */
const Ic = ({ name, ...rest }) => {
  const C = ICONS[name] || Icons.Check
  return <C {...rest} />
}

/* ── Scroll-reveal hook ──────────────────────────────────────────────────── */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target) }
        })
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/* ── Design tokens (light sections) ─────────────────────────────────────── */
// Headings on light bg
const T_NAV   = '#0B1A46'
// Body text on light bg
const T_BODY  = '#4B5563'
// Section backgrounds — alternating
const BG_WHITE = '#FFFFFF'
const BG_GREY  = '#F4F6FA'

/* ── Reusable section-eyebrow (light version) ────────────────────────────── */
function Eyebrow({ children }) {
  return (
    <p style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '4px', textTransform: 'uppercase', color: '#B25409', marginBottom: '12px' }}>
      {children}
    </p>
  )
}

/* ── Light H2 with orange accent bar ────────────────────────────────────── */
function SectionHeading({ children, centered = true, idSuffix }) {
  const id = headingId(nodeText(children)) + (idSuffix ? `-${idSuffix}` : '')
  return (
    <div className={centered ? 'text-center' : ''}>
      <h2 id={id} style={{ color: T_NAV, fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
        {children}
      </h2>
      <div
        style={{
          width: '56px', height: '3px', background: '#E87722', borderRadius: '3px',
          marginTop: '14px', ...(centered ? { margin: '14px auto 0' } : { marginTop: '14px' }),
        }}
        aria-hidden="true"
      />
    </div>
  )
}

/* ── Feature card — matches home .service-card exactly ──────────────────── */
/* When href is provided the whole card becomes a spoke link.               */
function FeatureCard({ icon, title, desc, delay = 0, href }) {
  const body = (
    <>
      <div
        className="w-11 h-11 rounded-lg flex items-center justify-center mb-4"
        style={{ background: 'rgba(232,119,34,0.10)' }}
      >
        <Ic name={icon} size={20} className="text-[#E87722]" />
      </div>
      <h3 className="service-card__title text-base mb-2">{title}</h3>
      <p className="service-card__desc text-sm leading-relaxed">{desc}</p>
      {href && (
        <span className="service-card__cta inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 mt-4">
          Learn more <Icons.ArrowRight size={13} />
        </span>
      )}
    </>
  )
  if (href) {
    return (
      <Link
        href={href}
        className="service-card p-7 reveal block"
        style={{ transitionDelay: `${delay}ms` }}
      >
        {body}
      </Link>
    )
  }
  return (
    <div
      className="service-card p-7 reveal"
      style={{ transitionDelay: `${delay}ms` }}
    >
      {body}
    </div>
  )
}

/* Wraps the first occurrence of `accent` within `h1` in an orange span;
   falls back to plain text when accent is absent or not a substring. */
// Turns "[label](/path)" inside data-file text into internal links, so authority
// copy can link related pages in context. "[label](https://...)" becomes an outside
// link in a new tab (vendor sources, tools). Plain text passes through unchanged.
function renderInline(text) {
  if (typeof text !== 'string' || !text.includes('](')) return text
  const out = []
  const re = /\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g
  let last = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const cls = 'font-semibold text-[#B25409] underline underline-offset-2 hover:text-[#E87722]'
    out.push(m[2].startsWith('/')
      ? <Link key={m.index} href={m[2]} className={cls}>{m[1]}</Link>
      : <a key={m.index} href={m[2]} target="_blank" rel="noopener noreferrer" className={cls}>{m[1]}</a>)
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function renderH1(h1, accent) {
  if (!accent || !h1.includes(accent)) return h1
  const i = h1.indexOf(accent)
  return (
    <>
      {h1.slice(0, i)}
      <span style={{ color: '#E87722' }}>{accent}</span>
      {h1.slice(i + accent.length)}
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════ */
// afterHero: optional server-rendered node placed between the hero and the overview.
export default function ServicePageTemplate({ data, related, breadcrumb, spokeGrid, afterHero }) {
  useReveal()
  const pathname = usePathname()

  const {
    h1, hero, overview, features, benefits, process, industries, faqs, icon,
    // Optional fields — all backwards-compatible (undefined = graceful no-op)
    h1Accent,       // Optional substring of h1 to render in orange (#E87722)
    eyebrow,        // Hero pill label; default 'IP Care Enterprise Service'
    overviewTitle,  // Overview H2; default 'Overview'
    phonePrimary,   // '+971 50 6828290', phone button in hero + bottom CTA
    heroImage,      // /public path or URL, full-bleed background behind the hero section
    heroImageAlt,   // Descriptive alt text (kept on the <img>, not aria-hidden)
    heroFullBleed,  // When true + heroImage set: centered content over a radial scrim
                    // (matches About/Services/Contact), instead of the default
                    // left-aligned content with a left-to-right linear scrim.
    sectionImage,   // Photo for the image+text split section
    sectionImageAlt,// Descriptive alt for sectionImage
    sectionContent, // { eyebrow, heading, body, checklist[] }, drives the split section copy
    ctaHeading,     // Bottom CTA H2; default 'Ready to Get Started?'
    ctaSubtext,     // Bottom CTA body; default neutral consultation copy
    ctaButton,      // Hero CTA button label; default 'Get a Free Quote'
    region,         // 'canada' | undefined — drives region-specific credentials, phone and CTA copy
    menuGroup,      // 'digital-solutions' | undefined — switches credentials band to capability tiles
    caseStudies,    // [{ href, tag, title, summary, linkLabel? }] — narrative proof for this service,
                    // sourced from lib/case-studies-data.js. Omit for no section.
    heroIsDrawing,  // true when heroImage is an illustration: fades it behind the text below 1280px
    caseStudiesHeading, // Proof section H2; default 'Case Studies'
    eventTimeline,  // { eyebrow, heading, intro, groups: [{ year, items: [{ name, date, venue, latest }] }] }
                    // — year-grouped delivery record for recurring event series (e.g. UFC UAE).
    photoGallery,   // { eyebrow, heading, intro, layout?: 'single' (one uncropped 1200x630 image), photos: [{ src, alt, caption, pos }] }
                    // — on-site delivery photos (e.g. UFC 333). Omit for no section.
    localProof,     // Dubai / Abu Dhabi pages only — built by lib/local-proof.js:
                    // { cityName, heading, intro, projects[], office, siblings[], otherCity }
    // Authority sections (section 6.5), all optional — rendered after the process steps:
    engagementModels, // { heading, intro, models: [{ name, tag, summary, points[] }], note }
    regulations,      // { heading, intro, items: [{ name, body }] }, only frameworks we deliver against
    guide,            // { eyebrow, heading, intro, sections: [{ h, p: [] }] }; paragraphs may hold [label](/path) links
  } = data

  // Section 6.5 alternates grey/white after the white process section; the industries
  // band then takes whichever colour keeps the alternation (the navy certifications band follows it).
  const authoritySections = [
    engagementModels?.models?.length > 0 && 'models',
    regulations?.items?.length > 0 && 'regulations',
    guide?.sections?.length > 0 && 'guide',
  ].filter(Boolean)
  const authorityBg = (key) => (authoritySections.indexOf(key) % 2 === 0 ? BG_GREY : BG_WHITE)
  const industriesBg = authoritySections.length % 2 === 1 ? BG_WHITE : BG_GREY

  const isCanada = region === 'canada'
  const effectivePhone = isCanada ? '+1 416 786 0782' : phonePrimary
  const ctaText = ctaSubtext || "Talk to our UAE-based team for a free consultation and a tailored proposal, typically within 48 hours."
  const effectiveCtaText = isCanada ? ctaText.replace('Talk to our UAE-based team', 'Talk to our Toronto team') : ctaText

  return (
    <>
      {/* ──────────────────────────────────────────────────────────────────
          BREADCRUMB, sits inside the navy hero zone
      ────────────────────────────────────────────────────────────────── */}
      {breadcrumb && (
        /* Full-width outer wrapper carries the background so it covers
           the entire viewport on any screen size, even beyond max-w-[1400px].
           Previously the background was on the inner constrained div, which
           left the body's #1E3A8A bleeding through at the corners on wide
           displays (>1400 px), producing the hard bright-blue rectangle. */
        <div style={{ background: '#1E3A8A' }}>
          <div className="max-w-[1400px] mx-auto px-6 pt-5">
            <nav
              className="text-xs text-white/50 flex items-center gap-1.5 flex-wrap"
              aria-label="Breadcrumb"
            >
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <Icons.ChevronRight size={12} />
              <Link href="/services" className="hover:text-white transition-colors">Services</Link>
              {breadcrumb.map((b, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  <Icons.ChevronRight size={12} />
                  {b.href
                    ? <Link href={b.href} className="hover:text-white transition-colors">{b.label}</Link>
                    : <span className="text-white/80">{b.label}</span>
                  }
                </span>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          1. HERO
          When heroImage is set: full-bleed background image behind content.
          Layers (back→front):
            1. <img> absolute, inset-0, object-fit:cover (LCP, eager + high priority)
            2a. Mobile flat scrim, brand-blue #1E3A8A dominant wash, same
                tone the About hero reads as
            2b. Desktop gradient scrim, brand blue #1E3A8A is the dominant
                colour across the whole hero incl. behind the H1 (navy
                rgba(11,26,70) only ever deepens the far-left edge), fading
                in opacity left→right so the photo reads through on the right
            3. Orange glow blotch (existing, kept)
            4. Grid texture (existing, kept)
            5. Content, left-aligned inside max-w-[700px]
          When heroImage is unset: plain navy, centered content (unchanged).
          Orange 3px bottom border retained in both cases.
          White H1 on rgba(11,26,70,0.92)≈#0C1B49 → contrast ratio ≈15:1 ✓ WCAG AA
      ────────────────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ background: '#1E3A8A', borderBottom: '3px solid #E87722' }}
      >
        {/* ── Layer 1: full-bleed image (only when set) ─────────────────── */}
        {heroImage && (
          <img
            src={heroImage} {...responsive(heroImage, SIZES.full)}
            alt={heroImageAlt || h1}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover', objectPosition: 'center',
              zIndex: 0,
            }}
          />
        )}

        {/* ── Layer 2: scrim ─────────────────────────────────────────────
               heroFullBleed: radial navy scrim centred behind the content,
               matching the About/Services/Contact full-bleed hero — image
               stays visible at the edges.
               default: mobile flat scrim + desktop left-to-right gradient
               so the photo reads through on the right (right-weighted). ── */}
        {heroImage && heroFullBleed && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse 65% 75% at 50% 45%, rgba(30,58,138,0.82) 0%, rgba(30,58,138,0.55) 55%, rgba(30,58,138,0.30) 100%)',
              zIndex: 1,
            }}
            aria-hidden="true"
          />
        )}
        {heroImage && !heroFullBleed && (
          <div
            className="sm:hidden absolute inset-0 pointer-events-none"
            style={{ background: 'rgba(30,58,138,0.82)', zIndex: 1 }}
            aria-hidden="true"
          />
        )}
        {heroImage && !heroFullBleed && (
          <div
            className="hidden sm:block absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, rgba(30,58,138,0.92) 0%, rgba(30,58,138,0.85) 30%, rgba(30,58,138,0.65) 65%, rgba(30,58,138,0.35) 100%)',
              zIndex: 1,
            }}
            aria-hidden="true"
          />
        )}

        {/* Illustrations have hard lines that clash with the text once the column
            overlaps them, so below xl they fade to a faint texture. */}
        {heroImage && heroIsDrawing && (
          <div
            className="xl:hidden absolute inset-0 pointer-events-none"
            style={{ background: 'rgba(30,58,138,0.72)', zIndex: 1 }}
            aria-hidden="true"
          />
        )}

        {/* ── Layer 3: orange glow blotch ──────────────────────────────── */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ zIndex: 2 }} aria-hidden="true">
          <div
            className="absolute -top-32 left-1/4 w-[600px] h-[500px] rounded-full blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #E87722 0%, transparent 70%)' }}
          />
        </div>

        {/* ── Layer 4: grid texture ────────────────────────────────────── */}
        <div
          className="pointer-events-none absolute inset-0 premium-grid opacity-60"
          style={{ zIndex: 2 }}
          aria-hidden="true"
        />

        {/* ── Layer 5: content ─────────────────────────────────────────── */}
        <div
          className="relative max-w-[1400px] mx-auto px-6"
          style={{ paddingTop: '80px', paddingBottom: '80px', zIndex: 3 }}
        >
          {/*
            heroImage → left-aligned content in max-w-[700px] column so the
            image is visible in the right ~40-50% of the hero.
            No heroImage → centered content as before.
          */}
          <div className={heroImage && !heroFullBleed ? 'max-w-[700px]' : 'max-w-[840px] mx-auto text-center'}>

            {/* Eyebrow pill.
                The pill's own rgba(232,119,34,0.12) fill composites over the #1E3A8A
                hero to about #36417E, and #E87722 on that measures only 3.20:1 — under
                the 4.5:1 AA floor for this 12px/600 label. #FFA46B clears it at 4.87:1
                there and 7.56:1 on the navy heroes, so it is safe on either.
                Measured against the composited pill fill, not the raw hero colour —
                checking against #1E3A8A alone reads 3.50:1 and understates the problem. */}
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 reveal"
              style={{ background: 'rgba(232,119,34,0.12)', border: '1px solid rgba(232,119,34,0.35)' }}
            >
              {icon && <Ic name={icon} size={14} className="text-[#FFA46B]" />}
              <span className="text-[#FFA46B] text-xs font-semibold uppercase tracking-wider">
                {eyebrow || 'IP Care Enterprise Service'}
              </span>
            </div>

            {/* H1 — white on ≥0.92 opacity navy scrim → ~15:1 contrast ✓ */}
            <h1
              className="text-white font-bold leading-[1.1] tracking-tight reveal"
              style={{ fontSize: 'clamp(1.9rem, 4.5vw, 3.25rem)' }}
            >
              {renderH1(h1, h1Accent)}
            </h1>

            {/* Subtitle — rgba(255,255,255,0.85) on dark scrim → ≥7:1 ✓ */}
            <p
              className="mt-5 reveal"
              style={{
                color: 'rgba(255,255,255,0.85)',
                fontSize: '1.05rem',
                lineHeight: 1.65,
                maxWidth: heroImage && !heroFullBleed ? '520px' : '680px',
                ...(heroFullBleed ? { marginLeft: 'auto', marginRight: 'auto' } : {}),
              }}
            >
              {hero}
            </p>

            {/* CTAs */}
            <div className={`mt-8 flex flex-col sm:flex-row gap-3 reveal ${!heroImage || heroFullBleed ? 'justify-center' : ''}`}>
              <Link href="/contact" className="btn-primary">
                {ctaButton || 'Get a Free Quote'} <Icons.ArrowRight size={16} />
              </Link>
              {effectivePhone
                ? (
                  <a
                    href={`tel:${effectivePhone.replace(/\s/g, '')}`}
                    className="btn-secondary-pill"
                  >
                    <Icons.Phone size={14} /> {effectivePhone}
                  </a>
                )
                : (
                  <Link href="/services" className="btn-secondary-pill">
                    View All Services
                  </Link>
                )
              }
            </div>
          </div>
        </div>
      </section>

      {afterHero}

      {/* ──────────────────────────────────────────────────────────────────
          2. OVERVIEW, white, navy headings, slate body text
      ────────────────────────────────────────────────────────────────── */}
      <section style={{ background: BG_WHITE, padding: '72px 24px' }}>
        <div className="max-w-[860px] mx-auto reveal">
          <SectionHeading centered={false}>
            {overviewTitle || 'Overview'}
          </SectionHeading>
          <div
            className="mt-8 space-y-5"
            style={{ color: T_BODY, fontSize: '1.0625rem', lineHeight: 1.75 }}
          >
            {/* An { h } item is a sub-heading inside the overview (opt-in; plain
                strings render as paragraphs exactly as before). */}
            {overview?.map((p, i) =>
              p && typeof p === 'object' && p.h ? (
                <h3
                  key={i}
                  id={headingId(p.h)}
                  className="pt-4"
                  style={{ color: T_NAV, fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.3 }}
                >
                  {p.h}
                </h3>
              ) : (
                <p key={i}>{renderInline(p)}</p>
              )
            )}
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────
          2.5. EVENT TIMELINE, light grey, year-grouped delivery record.
          Opt-in via `eventTimeline`; pages without it render as before.
          Grey sits between the white overview and white features; don't
          combine with `sectionImage` (also grey) on the same page.
      ────────────────────────────────────────────────────────────────── */}
      {eventTimeline?.groups?.length > 0 && (
        <section style={{ background: BG_GREY, padding: '72px 24px' }}>
          <div className="max-w-[1000px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>{eventTimeline.eyebrow || 'Delivery Record'}</Eyebrow>
              <SectionHeading>{eventTimeline.heading}</SectionHeading>
              {eventTimeline.intro && (
                <p className="mt-4 text-sm max-w-[640px] mx-auto leading-relaxed" style={{ color: T_BODY }}>
                  {eventTimeline.intro}
                </p>
              )}
            </div>
            <div className="space-y-8">
              {eventTimeline.groups.map((g) => (
                <div key={g.year} className="grid md:grid-cols-[96px_1fr] gap-3 md:gap-6 reveal">
                  <div className="font-bold text-2xl md:pt-3" style={{ color: '#E87722' }}>{g.year}</div>
                  <ul className="space-y-2.5">
                    {g.items.map((it) => (
                      <li
                        key={it.name}
                        className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-3.5 rounded-xl"
                        style={{
                          background: BG_WHITE,
                          boxShadow: '0 2px 10px rgba(10,26,70,0.06)',
                          borderLeft: `3px solid ${it.latest ? '#E87722' : 'rgba(10,26,70,0.12)'}`,
                        }}
                      >
                        <span className="font-semibold text-[0.9375rem] flex-1 min-w-0" style={{ color: T_NAV }}>
                          {it.name}
                          {it.latest && (
                            <span
                              className="ml-2 align-middle inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                              style={{ letterSpacing: '0.1em', background: 'rgba(232,119,34,0.10)', color: '#B25409' }}
                            >
                              Latest
                            </span>
                          )}
                        </span>
                        <span className="text-sm sm:text-right sm:w-[260px] flex-shrink-0" style={{ color: T_BODY }}>
                          <time>{it.date}</time> · {it.venue}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          2.6. PHOTO GALLERY, light grey, on-site delivery photos.
          Opt-in via `photoGallery`; pages without it render as before.
          Same grey slot as the event timeline, so don't combine the two.
      ────────────────────────────────────────────────────────────────── */}
      {photoGallery?.photos?.length > 0 && (
        <section style={{ background: BG_GREY, padding: '72px 24px' }}>
          <div className="max-w-[1100px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>{photoGallery.eyebrow || 'On Site'}</Eyebrow>
              <SectionHeading>{photoGallery.heading}</SectionHeading>
              {photoGallery.intro && (
                <p className="mt-4 text-sm max-w-[640px] mx-auto leading-relaxed" style={{ color: T_BODY }}>
                  {photoGallery.intro}
                </p>
              )}
            </div>
            <div className={photoGallery.layout === 'single' ? 'grid gap-5 max-w-[900px] mx-auto' : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'}>
              {photoGallery.photos.map((p) => (
                <figure
                  key={p.src}
                  className="reveal overflow-hidden rounded-2xl"
                  style={{ background: BG_WHITE, boxShadow: '0 2px 10px rgba(10,26,70,0.06)' }}
                >
                  <img
                    src={p.src} {...responsive(p.src, SIZES.third)}
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full object-cover"
                    style={{ aspectRatio: photoGallery.layout === 'single' ? '1200 / 630' : '4 / 3', objectPosition: p.pos || 'center' }}
                  />
                  {p.caption && (
                    <figcaption className="px-5 py-4 text-sm leading-relaxed" style={{ color: T_BODY }}>
                      {p.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          3. IMAGE + TEXT SPLIT, data-driven via sectionContent; renders
             only when sectionImage is set. Backwards-compat: falls back to
             generic labels when sectionContent is not defined.
      ────────────────────────────────────────────────────────────────── */}
      {sectionImage && (
        <section style={{ background: BG_GREY, padding: '72px 24px' }}>
          <div className="max-w-[1200px] mx-auto">
            <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
              {/* Image */}
              <div
                className="flex-shrink-0 reveal w-full md:w-[45%]"
                style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(10,26,70,0.14)', aspectRatio: '4/3' }}
              >
                <img
                  src={sectionImage} {...responsive(sectionImage, SIZES.half)}
                  alt={sectionImageAlt || 'Service details'}
                  loading="lazy"
                  decoding="async"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Text — driven by sectionContent field in subpage data */}
              <div className="flex-1 min-w-0 reveal" style={{ transitionDelay: '80ms' }}>
                <Eyebrow>{sectionContent?.eyebrow || 'What We Include'}</Eyebrow>
                <SectionHeading
                  centered={false}
                  // Some subpages reuse the overview title here; keep the id unique on the page
                  idSuffix={sectionContent?.heading && sectionContent.heading === overviewTitle ? 'details' : undefined}
                >
                  {sectionContent?.heading || 'Service Details'}
                </SectionHeading>
                <div
                  className="mt-6 space-y-4"
                  style={{ color: T_BODY, fontSize: '0.9375rem', lineHeight: 1.7 }}
                >
                  {sectionContent?.body && <p>{sectionContent.body}</p>}
                  {sectionContent?.checklist?.length > 0 && (
                    <ul className="space-y-2.5">
                      {sectionContent.checklist.map((item, i) => {
                        const label = typeof item === 'string' ? item : item.label
                        const href  = typeof item === 'string' ? null  : item.href
                        return (
                          <li key={i} className="flex items-start gap-2.5">
                            <Icons.CheckCircle2
                              size={18}
                              className="flex-shrink-0 mt-0.5"
                              style={{ color: '#E87722' }}
                            />
                            {href
                              ? <Link href={href} className="hover:underline" style={{ color: 'inherit' }}>{label}</Link>
                              : <span>{label}</span>
                            }
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          4. KEY FEATURES, white, service-card style (3-col grid)
      ────────────────────────────────────────────────────────────────── */}
      {features?.length > 0 && (
        <section style={{ background: BG_WHITE, padding: '72px 24px' }}>
          <div className="max-w-[1400px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>Capabilities</Eyebrow>
              <SectionHeading>What's Included</SectionHeading>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => (
                <FeatureCard
                  key={i}
                  icon={f.icon}
                  title={f.title}
                  desc={f.desc}
                  delay={i * 70}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          5. BUSINESS BENEFITS, light grey, 2-col benefit items
      ────────────────────────────────────────────────────────────────── */}
      {benefits?.length > 0 && (
        <section style={{ background: BG_GREY, padding: '72px 24px' }}>
          <div className="max-w-[1100px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>Why IP Care</Eyebrow>
              <SectionHeading>What Sets Us Apart</SectionHeading>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {benefits.map((b, i) => (
                <div
                  key={i}
                  className="flex gap-4 p-6 rounded-2xl reveal"
                  style={{
                    background: BG_WHITE,
                    borderTop: '3px solid #E87722',
                    boxShadow: '0 4px 20px rgba(10,26,70,0.07)',
                    transitionDelay: `${i * 70}ms`,
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 10px 32px rgba(10,26,70,0.13)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(10,26,70,0.07)'
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(232,119,34,0.10)' }}
                  >
                    <Ic name={b.icon} size={22} className="text-[#E87722]" />
                  </div>
                  <div>
                    <div className="font-bold text-base" style={{ color: T_NAV }}>{b.t}</div>
                    <div className="text-sm mt-1 leading-relaxed" style={{ color: T_BODY }}>{b.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          6. PROCESS, white, numbered steps with orange circles
      ────────────────────────────────────────────────────────────────── */}
      {process?.length > 0 && (
        <section style={{ background: BG_WHITE, padding: '72px 24px' }}>
          <div className="max-w-[1300px] mx-auto">
            <div className="text-center mb-14 reveal">
              <Eyebrow>Our Delivery Approach</Eyebrow>
              <SectionHeading>How We Deliver</SectionHeading>
              <p className="mt-4 text-sm" style={{ color: T_BODY }}>A proven, repeatable approach, used on every engagement.</p>
            </div>
            <div
              className={`grid gap-6 relative ${process.length <= 4 ? 'md:grid-cols-4' : 'md:grid-cols-5'}`}
            >
              {/* Connector line */}
              <div
                className="hidden md:block absolute top-7 h-px pointer-events-none"
                style={{
                  left: `${(1 / (process.length * 2)) * 100}%`,
                  right: `${(1 / (process.length * 2)) * 100}%`,
                  background: 'linear-gradient(90deg, transparent, rgba(232,119,34,0.4), transparent)',
                }}
                aria-hidden="true"
              />
              {process.map((s, i) => (
                <div
                  key={i}
                  className="relative reveal text-center"
                  style={{ transitionDelay: `${i * 90}ms` }}
                >
                  {/* Numbered circle */}
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5 text-white font-bold text-lg relative z-10"
                    style={{ background: '#E87722', boxShadow: '0 0 0 6px rgba(232,119,34,0.12)' }}
                  >
                    {s.n}
                  </div>
                  <h3 className="font-bold text-base mb-2" style={{ color: T_NAV }}>{s.t}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: T_BODY }}>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          6.5. AUTHORITY SECTIONS, opt-in per page: engagement models,
          UAE regulations and a long-form guide. Pages without these fields
          render exactly as before.
      ────────────────────────────────────────────────────────────────── */}
      {authoritySections.includes('models') && (
        <section style={{ background: authorityBg('models'), padding: '72px 24px' }}>
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>Engagement Models</Eyebrow>
              <SectionHeading>{engagementModels.heading}</SectionHeading>
              {engagementModels.intro && (
                <p className="text-base leading-relaxed max-w-[720px] mx-auto mt-4" style={{ color: T_BODY }}>{engagementModels.intro}</p>
              )}
            </div>
            <div className={`grid gap-6 ${engagementModels.models.length === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
              {engagementModels.models.map((m, i) => (
                <div key={m.name} className="service-card p-7 reveal flex flex-col" style={{ transitionDelay: `${i * 75}ms` }}>
                  {m.tag && (
                    <span
                      className="inline-flex w-fit rounded-full px-3 py-1 text-[11px] font-bold uppercase mb-4"
                      style={{ letterSpacing: '0.1em', background: 'rgba(232,119,34,0.10)', color: '#B25409' }}
                    >
                      {m.tag}
                    </span>
                  )}
                  <h3 className="font-bold text-lg mb-2" style={{ color: T_NAV }}>{m.name}</h3>
                  <p className="text-sm leading-relaxed mb-4" style={{ color: T_BODY }}>{m.summary}</p>
                  <ul className="space-y-2 mt-auto">
                    {m.points.map((pt) => (
                      <li key={pt} className="flex gap-2 text-sm" style={{ color: T_BODY }}>
                        <Icons.Check size={16} className="text-[#E87722] flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {engagementModels.note && (
              <p className="text-sm text-center max-w-[760px] mx-auto mt-8 reveal" style={{ color: T_BODY }}>{renderInline(engagementModels.note)}</p>
            )}
          </div>
        </section>
      )}

      {authoritySections.includes('regulations') && (
        <section style={{ background: authorityBg('regulations'), padding: '72px 24px' }}>
          <div className="max-w-[1100px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>UAE Regulations</Eyebrow>
              <SectionHeading>{regulations.heading}</SectionHeading>
              {regulations.intro && (
                <p className="text-base leading-relaxed max-w-[720px] mx-auto mt-4" style={{ color: T_BODY }}>{regulations.intro}</p>
              )}
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {regulations.items.map((r, i) => (
                <div key={r.name} className="service-card p-7 reveal" style={{ transitionDelay: `${i * 75}ms` }}>
                  <h3 className="font-bold text-base mb-2" style={{ color: T_NAV }}>{r.name}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: T_BODY }}>{renderInline(r.body)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {authoritySections.includes('guide') && (
        <section style={{ background: authorityBg('guide'), padding: '72px 24px' }}>
          <article className="max-w-[780px] mx-auto">
            <div className="mb-10 reveal">
              <Eyebrow>{guide.eyebrow || 'Buyer\'s Guide'}</Eyebrow>
              <SectionHeading centered={false}>{guide.heading}</SectionHeading>
              {guide.intro && (
                <p className="text-base md:text-lg leading-relaxed mt-4" style={{ color: T_BODY }}>{renderInline(guide.intro)}</p>
              )}
            </div>
            <div className="space-y-8">
              {guide.sections.map((s) => (
                <div key={s.h}>
                  <h3 className="font-bold text-xl mb-3" style={{ color: T_NAV }}>{s.h}</h3>
                  <div className="space-y-4">
                    {s.p.map((para, j) => (
                      <p key={j} className="text-base leading-[1.75]" style={{ color: T_BODY }}>{renderInline(para)}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          7. WHO IT'S FOR, light grey (white after an odd number of section-6.5
          blocks), orange pill tags
      ────────────────────────────────────────────────────────────────── */}
      {industries?.length > 0 && (
        <section style={{ background: industriesBg, padding: '64px 24px' }}>
          <div className="max-w-[1000px] mx-auto text-center reveal">
            <Eyebrow>Who It's For</Eyebrow>
            <SectionHeading>Industries We Serve</SectionHeading>
            <div className="flex flex-wrap justify-center gap-3 mt-10">
              {industries.map((ind) => (
                <span
                  key={ind}
                  className="px-5 py-2 rounded-full text-sm font-semibold max-w-full whitespace-normal break-words"
                  style={{
                    background: BG_WHITE,
                    color: T_NAV,
                    border: '1.5px solid #E87722',
                    boxShadow: '0 2px 8px rgba(10,26,70,0.06)',
                  }}
                >
                  {ind}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          7.5. CERTIFICATIONS & COMPLIANCE
      ────────────────────────────────────────────────────────────────── */}
      <CertificationsBand region={region} menuGroup={menuGroup} />

      {/* ──────────────────────────────────────────────────────────────────
          7.6. CASE STUDIES, light grey — narrative proof for this service.
          Additive and opt-in: subpages without a `caseStudies` array render
          exactly as before. Entries come from lib/case-studies-data.js.
          Grey, not white: section 8 below is white, and two adjacent white
          sections merge into one block and break the page's alternation.
      ────────────────────────────────────────────────────────────────── */}
      {caseStudies?.length > 0 && (
        <section style={{ background: BG_GREY, padding: '72px 24px' }}>
          <div className="max-w-[1100px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>Proof</Eyebrow>
              <SectionHeading>{caseStudiesHeading || 'Case Studies'}</SectionHeading>
            </div>
            <div className={`grid gap-6 ${caseStudies.length === 1 ? 'max-w-[760px] mx-auto' : 'md:grid-cols-2'}`}>
              {caseStudies.map((cs, i) => (
                <Link
                  key={cs.href}
                  href={cs.href}
                  className="service-card p-7 block group reveal"
                  style={{ transitionDelay: `${i * 75}ms` }}
                >
                  <span
                    className="inline-flex w-fit rounded-full px-3 py-1 text-[11px] font-bold uppercase mb-4"
                    style={{ letterSpacing: '0.1em', background: 'rgba(232,119,34,0.10)', color: '#B25409' }}
                  >
                    {cs.tag}
                  </span>
                  <h3 className="service-card__title text-base mb-2">{cs.title}</h3>
                  <p className="service-card__desc text-sm mb-5 leading-relaxed">{cs.summary}</p>
                  <span className="service-card__cta inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2">
                    {cs.linkLabel || 'Read the case study'} <Icons.ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          7.7. LOCAL PROOF, light grey — Dubai / Abu Dhabi pages only.
          Real projects with their recorded locations, the Abu Dhabi office and
          links to the same city's other service pages. These city pages were
          "Crawled - currently not indexed" with one internal link each; this
          gives them evidence and links. Skipped when caseStudies already put a
          grey section here, so the grey/white alternation holds.
      ────────────────────────────────────────────────────────────────── */}
      {localProof && (
        <section style={{ background: caseStudies?.length ? BG_WHITE : BG_GREY, padding: '72px 24px' }}>
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-10 reveal">
              <Eyebrow>Local Delivery</Eyebrow>
              <SectionHeading>{localProof.heading}</SectionHeading>
              <p className="text-base leading-relaxed max-w-[680px] mx-auto mt-4" style={{ color: '#58595B' }}>{localProof.intro}</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 mb-10">
              {localProof.projects.map((p, i) => {
                const body = (
                  <>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span
                        className="inline-flex w-fit rounded-full px-3 py-1 text-[11px] font-bold uppercase"
                        style={{ letterSpacing: '0.1em', background: 'rgba(232,119,34,0.10)', color: '#B25409' }}
                      >
                        {p.tag}
                      </span>
                      {p.href && <Icons.ArrowUpRight size={16} className="text-[#E87722] flex-shrink-0" aria-hidden="true" />}
                    </div>
                    <h3 className="service-card__title text-base mb-1">{p.name}</h3>
                    <div className="text-xs font-semibold mb-3 flex items-center gap-1.5" style={{ color: '#0B1A46' }}>
                      <Icons.MapPin size={12} className="text-[#E87722]" aria-hidden="true" /> {p.location}
                    </div>
                    {p.detail && <p className="service-card__desc text-sm leading-relaxed">{p.detail}</p>}
                  </>
                )
                return p.href ? (
                  <Link key={p.key} href={p.href} className="service-card p-6 block group reveal" style={{ transitionDelay: `${i * 60}ms` }}>{body}</Link>
                ) : (
                  <div key={p.key} className="service-card p-6 reveal" style={{ transitionDelay: `${i * 60}ms` }}>{body}</div>
                )
              })}
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
              <div className="service-card p-6 reveal">
                <div className="mono text-[11px] uppercase tracking-widest mb-3" style={{ color: '#E87722' }}>Head Office</div>
                <div className="font-semibold mb-1" style={{ color: '#0B1A46' }}>{localProof.office.name}</div>
                <address className="not-italic text-sm leading-relaxed mb-4" style={{ color: '#58595B' }}>
                  {localProof.office.street}, {localProof.office.poBox}<br />{localProof.office.city}
                </address>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                  <a href={localProof.office.phoneHref} className="inline-flex items-center gap-1.5 text-[#E87722] hover:underline">
                    <Icons.Phone size={14} aria-hidden="true" /> {localProof.office.phone}
                  </a>
                  <a href={localProof.office.mapsHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[#E87722] hover:underline">
                    <Icons.Map size={14} aria-hidden="true" /> Get directions
                  </a>
                </div>
              </div>

              <nav className="service-card p-6 reveal" aria-label={`Other IP Care services in ${localProof.cityName}`}>
                <div className="mono text-[11px] uppercase tracking-widest mb-3" style={{ color: '#E87722' }}>More in {localProof.cityName}</div>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  {localProof.siblings.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href} className="hover:text-[#E87722] hover:underline" style={{ color: '#0B1A46' }}>{s.label}</Link>
                    </li>
                  ))}
                  {localProof.otherCity && (
                    <li>
                      <Link href={localProof.otherCity.href} className="font-semibold text-[#E87722] hover:underline">{localProof.otherCity.label} →</Link>
                    </li>
                  )}
                </ul>
              </nav>
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          8. RELATED SERVICES, white, service-card style
      ────────────────────────────────────────────────────────────────── */}
      {related?.length > 0 && (
        <section style={{ background: BG_WHITE, padding: '72px 24px' }}>
          <div className="max-w-[1400px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>You May Also Need</Eyebrow>
              <SectionHeading>Related Services</SectionHeading>
            </div>
            <div className={`grid gap-6 ${related.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
              {related.map((r, i) => (
                <Link
                  key={r.href || r.slug}
                  href={r.href || `/services/${r.slug}`}
                  className="service-card p-7 block group reveal"
                  style={{ transitionDelay: `${i * 75}ms` }}
                >
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center mb-4"
                    style={{ background: 'rgba(232,119,34,0.10)' }}
                  >
                    <Ic name={r.icon} size={20} className="text-[#E87722]" />
                  </div>
                  <h3 className="service-card__title text-base mb-2">{r.name}</h3>
                  <p className="service-card__desc text-sm mb-5 leading-relaxed">{r.short}</p>
                  <span className="service-card__cta inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2">
                    Explore <Icons.ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          9. FAQ, light grey, white accordion cards, navy text
      ────────────────────────────────────────────────────────────────── */}
      {faqs?.length > 0 && (
        <section style={{ background: BG_GREY, padding: '72px 24px' }}>
          <div className="max-w-[860px] mx-auto">
            <div className="text-center mb-12 reveal">
              <Eyebrow>Questions & Answers</Eyebrow>
              <SectionHeading>Frequently Asked Questions</SectionHeading>
            </div>
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <details
                  key={i}
                  className="reveal group"
                  style={{
                    background: BG_WHITE,
                    borderRadius: '14px',
                    borderTop: '3px solid #E87722',
                    boxShadow: '0 4px 20px rgba(10,26,70,0.07)',
                    overflow: 'hidden',
                    transitionDelay: `${i * 55}ms`,
                  }}
                >
                  <summary
                    className="cursor-pointer list-none flex items-center justify-between gap-4"
                    style={{ padding: '20px 24px' }}
                  >
                    <h3 className="font-semibold text-base" style={{ color: T_NAV }}>{f.q}</h3>
                    <Icons.Plus
                      size={18}
                      className="flex-shrink-0 group-open:rotate-45 transition-transform duration-200"
                      style={{ color: '#E87722' }}
                    />
                  </summary>
                  <div style={{ padding: '0 24px 20px', borderTop: '1px solid #EEF1F5' }}>
                    <p className="text-sm leading-relaxed pt-4" style={{ color: T_BODY }}>{f.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ──────────────────────────────────────────────────────────────────
          Optional spoke-services grid, injected by category hub pages
          between the FAQ section and the CTA band. Rendered only when the
          parent passes the spokeGrid prop (backwards-compatible no-op).
      ────────────────────────────────────────────────────────────────── */}
      {spokeGrid}

      {/* Call-back form (name, phone, need) for visitors who won't go on to /contact.
          Skipped on Toronto pages: its copy and promises are UAE-specific. */}
      {!isCanada && (
        <QuickEnquiry source={pathname?.startsWith('/event-it') ? 'event-it-page' : 'service-page'} context={h1} defaultService={serviceForPath(pathname)} />
      )}

      {/* ──────────────────────────────────────────────────────────────────
          10. BOTTOM CTA BAND, navy, orange border top (matches home OfficesCTA)
      ────────────────────────────────────────────────────────────────── */}
      <section
        style={{ background: '#1E3A8A', borderTop: '3px solid #E87722', padding: '64px 24px' }}
      >
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center reveal">
            <h2 id={headingId(ctaHeading || 'Ready to Get Started?')}
              className="text-white font-bold mb-4"
              style={{ fontSize: 'clamp(1.7rem, 3.5vw, 2.5rem)', letterSpacing: '-0.02em' }}
            >
              {ctaHeading || 'Ready to Get Started?'}
            </h2>
            <p
              className="max-w-xl mx-auto mb-8"
              style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1rem', lineHeight: 1.7 }}
            >
              {effectiveCtaText}
            </p>
            <CTAPhoneButtons />
          </div>
        </div>
      </section>
    </>
  )
}
