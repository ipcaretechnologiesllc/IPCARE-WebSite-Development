'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ShieldCheck, Server, Lock, Network, Cable, Cloud, Calendar,
  ArrowRight, Phone, Mail,
  MapPin, Clock, CheckCircle2, Building2, Landmark,
  HeartHandshake, Award, Users, Activity, Headphones,
  ChevronLeft, ChevronRight, Globe, Pause, Play
} from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/site/Header'
import Footer from '@/components/site/Footer'
import CertificationsBand from '@/components/site/CertificationsBand'
import QuickEnquiry from '@/components/site/QuickEnquiry'
import RentalCircularGallery from '@/components/rental/RentalCircularGallery'
import { UAEFlag, CanadaFlag } from '@/components/site/Logo'
import { responsive, imgDims, SIZES } from '@/lib/responsive-image'
import { headingId } from '@/lib/heading-id'

/* ---------------- IntersectionObserver reveal hook ---------------- */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target) } })
    }, { threshold: 0.12 })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/* ---------------- Counter animation ---------------- */
function Counter({ end, suffix = '', duration = 1600 }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !started.current) {
          started.current = true
          const start = performance.now()
          const tick = (now) => {
            const p = Math.min(1, (now - start) / duration)
            const eased = 1 - Math.pow(1 - p, 3)
            setVal(Math.floor(eased * end))
            if (p < 1) requestAnimationFrame(tick)
            else setVal(end)
          }
          requestAnimationFrame(tick)
        }
      })
    }, { threshold: 0.4 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [end, duration])
  return <span ref={ref} className="stat-num text-4xl md:text-5xl">{val.toLocaleString()}{suffix}</span>
}

/* ---------------- Hero Carousel (8 slides) ---------------- */
const HERO_SLIDES = [
  {
    id: 0,
    service: "Trusted by the World's Biggest Events",
    icon: ShieldCheck,
    // Small keyword line rendered inside the H1, above the tagline: the tagline alone
    // carries none of the words people search for (IT, system integrator, Abu Dhabi, UAE).
    kicker: 'IT Solutions & System Integrator in Abu Dhabi, UAE',
    headline: 'The Technology Force Behind ',
    headlineAccent: 'High Stakes Events & Growth Driven Enterprises',
    description: 'Managed IT, Cybersecurity, Cloud, Event Infrastructure & Equipment Rental trusted by leading organisations since 2003.',
    bg: '/images/hero-desktop/hero-overall.webp',
    mobileBg: '/images/hero-mobile/hero-m-overall.webp',
    cta: { primary: { label: 'Get a Free Consultation', href: '/contact' }, secondary: { label: 'View Our Services', href: '/services' } },
  },
  {
    id: 1,
    service: 'Managed IT Services',
    icon: Server,
    headline: '',
    headlineAccent: 'Managed IT Services',
    headlineSuffix: ' That Never Sleep',
    description: 'Proactive monitoring, server and network management, help desk support, and SLA-backed response, so your team stays focused on the work that matters.',
    bg: '/images/hero-desktop/hero-managed-it.webp',
    mobileBg: '/images/hero-mobile/hero-m-managed-it.webp',
    cta: { primary: { label: 'Explore Managed IT', href: '/services/managed-it' }, secondary: { label: 'Request an SLA Quote', href: '/contact' } },
  },
  {
    id: 2,
    service: 'Cybersecurity',
    icon: Lock,
    headline: 'Enterprise ',
    headlineAccent: 'Cybersecurity',
    headlineSuffix: ' You Can Rely On',
    description: 'SOC monitoring, Zero Trust architecture, and compliance advisory aligned to NESA, PCI DSS, and ISO 27001, delivered by certified security engineers with 20+ years of experience.',
    bg: '/images/hero-desktop/hero-cyber.webp',
    mobileBg: '/images/hero-mobile/hero-m-cyber.webp',
    cta: { primary: { label: 'View Cyber Services', href: '/services/cybersecurity' }, secondary: { label: 'Book a Security Review', href: '/contact' } },
  },
  {
    id: 3,
    service: 'ELV & Physical Security',
    icon: ShieldCheck,
    headline: 'Physical ',
    headlineAccent: 'Security and Infrastructure',
    headlineSuffix: ' Done Right',
    description: 'CCTV, access control, structured cabling, and ELV systems, designed, installed, and maintained by certified engineers with 20+ years on-site experience.',
    bg: '/images/hero-desktop/hero-elv.webp',
    mobileBg: '/images/hero-mobile/hero-m-elv.webp',
    cta: { primary: { label: 'Explore ELV & Security', href: '/services/elv' }, secondary: { label: 'Request a Survey', href: '/contact' } },
  },
  {
    id: 4,
    service: 'Event IT Infrastructure',
    icon: Calendar,
    headline: "The IT Backbone for the World's ",
    headlineAccent: 'Biggest Events',
    description: 'High-density WiFi, temporary networks, and on-site IT infrastructure, deployed at FIFA, UFC, NBA, and Coldplay scale.',
    bg: '/images/hero-desktop/hero-eventit.webp',
    mobileBg: '/images/hero-mobile/hero-m-eventit.webp',
    cta: { primary: { label: 'See Event IT Services', href: '/event-it' }, secondary: { label: 'Plan Your Event', href: '/contact' } },
  },
  {
    id: 5,
    service: 'Equipment Rental',
    icon: Network,
    headline: 'Enterprise ',
    headlineAccent: 'IT Equipment',
    headlineSuffix: ', Ready When You Are',
    description: 'Laptops, networking gear, event WiFi, CCTV, and testing equipment, short or long-term, delivered and set up by our engineers.',
    bg: '/images/hero-desktop/hero-rental.webp',
    mobileBg: '/images/hero-mobile/hero-m-rental.webp',
    cta: { primary: { label: 'Browse Equipment', href: '/rental' }, secondary: { label: 'Get a Rental Quote', href: '/contact' } },
  },
  {
    id: 6,
    service: 'Cloud Services',
    icon: Cloud,
    headline: 'Move to the Cloud ',
    headlineAccent: 'Without the Guesswork',
    description: 'Cloud strategy, migration, and cost optimisation across AWS, Azure, and private cloud, planned and delivered by engineers who have done it at enterprise scale.',
    bg: '/images/hero-desktop/hero-cloud.webp',
    mobileBg: '/images/hero-mobile/hero-m-cloud.webp',
    cta: { primary: { label: 'Explore Cloud Services', href: '/services/cloud' }, secondary: { label: 'Book a Cloud Review', href: '/contact' } },
  },
  {
    id: 7,
    service: 'Digital Solutions',
    icon: Globe,
    headline: 'Custom ',
    headlineAccent: 'Web, Software & AI',
    headlineSuffix: ', Built In-House',
    description: 'Websites, web apps, custom software, and AI-driven tools, designed and built by our in-house team in Abu Dhabi across React, Next.js, Node.js, .NET, and Flutter.',
    bg: '/images/services/digital-solutions-hero.webp',
    mobileBg: '/images/services/digital-solutions-hero.webp',
    cta: { primary: { label: 'Explore Digital Solutions', href: '/services/digital-solutions' }, secondary: { label: 'Start Your Project', href: '/contact' } },
  },
]

function HeroCarousel() {
  const [current, setCurrent] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartX = useRef(null)
  const intervalRef = useRef(null)
  const videoRef = useRef(null)

  // Track the reduced-motion preference. This is used ONLY to pause the
  // auto-advance interval — it never branches what DOM is rendered, so the
  // server and client produce identical markup (no hydration mismatch, which
  // previously forced React to re-render the whole tree and briefly swallowed
  // nav clicks). Desktop vs mobile background selection is now pure CSS.
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(motionQuery.matches)
    const onMotionChange = (e) => setReducedMotion(e.matches)
    motionQuery.addEventListener('change', onMotionChange)
    return () => motionQuery.removeEventListener('change', onMotionChange)
  }, [])

  /* Desktop background video: fetched and started from JS, never by `autoPlay`.
     `autoPlay` overrides preload="none"/"metadata", so the browser pulls the whole
     file straight away and it competes with the LCP poster, the fonts and the JS
     bundle. Deferring to idle lets the poster win the race to first paint.

     This also stops the video downloading on phones. The `media` attribute on a
     <source> is only honoured inside <picture> — inside <video> Chrome and Firefox
     ignore it, so the CSS that hides .hero-bg-desktop did NOT prevent the fetch.
     The matchMedia guard below does.

     This effect only mutates DOM properties and calls media methods — it never
     branches what React renders, so server and client markup stay identical (a
     mismatch here previously forced a full re-render that swallowed nav clicks). */
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    // Matches the 769px boundary in .hero-bg-desktop / .hero-bg-mobile.
    if (!window.matchMedia('(min-width: 769px)').matches) return
    // Under reduced motion CSS hides the video and the poster <img> shows — don't fetch it.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const start = () => {
      video.preload = 'auto'
      video.load()
      // Rejects when a browser refuses programmatic playback; the poster stays up.
      video.play().catch(() => {})
    }

    const idle = typeof window.requestIdleCallback === 'function'
    const handle = idle
      ? window.requestIdleCallback(start, { timeout: 2000 })
      : window.setTimeout(start, 1200)

    return () => {
      if (idle) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
    }
  }, [])

  const goTo = useCallback((idx) => {
    setCurrent(((idx % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length)
  }, [])

  const goNext = useCallback(() => {
    setCurrent((c) => (c + 1) % HERO_SLIDES.length)
  }, [])

  const goPrev = useCallback(() => {
    setCurrent((c) => (c - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  }, [])

  /* Auto-advance every 5 s; pause on hover, when reduced motion is requested,
     or when the user has hit the persistent pause toggle (WCAG 2.2.2). */
  useEffect(() => {
    if (isHovered || reducedMotion || isPaused) return
    intervalRef.current = setInterval(goNext, 5000)
    return () => clearInterval(intervalRef.current)
  }, [isHovered, reducedMotion, isPaused, goNext])

  /* Keyboard: ArrowLeft / ArrowRight */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') goNext()
      else if (e.key === 'ArrowLeft') goPrev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goNext, goPrev])

  /* Touch / swipe */
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(dx) > 50) { dx > 0 ? goNext() : goPrev() }
    touchStartX.current = null
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden hero-section"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label="IP Care Technologies, Services"
    >
      {/* ── Persistent background ──────────────────────────────────────────
          Desktop vs mobile is decided purely in CSS (.hero-bg-desktop /
          .hero-bg-mobile in globals.css), so the correct layer paints on the
          very first frame — no JS, no flash, and identical server/client markup.
          The desktop video is only started by the effect above on wide
          screens; the preload hints live in app/page.js. */}
      <div className="absolute inset-0 z-0">
        {/* Desktop: the poster <img> is the permanent backdrop and the looping
            video sits on top of it. The <video> deliberately has no `poster`
            attribute: browsers fetch a poster even inside a display:none
            parent, so phones were downloading this 78 KB desktop image. A lazy
            <img> in a display:none parent is never fetched. Until its first
            frame the video paints nothing, so the image shows through; under
            reduced motion CSS hides the video (.hero-bg-video) and the image
            is all that shows. */}
        <div className="hero-bg-desktop absolute inset-0">
          <img
            src="/images/hero-poster.webp"
            {...imgDims("/images/hero-poster.webp")}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 object-cover"
            style={{ width: '100%', height: '100%', maxWidth: '100%' }}
          />
          {/* No autoPlay and preload="none" by design — the effect above starts
              this once the page is idle, and only on desktop without reduced
              motion. The <source media> guards were removed: browsers ignore
              `media` on a <source> inside <video>, so they never did anything. */}
          <video
            ref={videoRef}
            className="hero-bg-video absolute inset-0 object-cover"
            style={{ width: '100%', height: '100%', maxWidth: '100%' }}
            muted
            loop
            playsInline
            preload="none"
          >
            <source src="/Video/hero.webm" type="video/webm" />
            <source src="/Video/hero.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Mobile: rotating per-service images. Only the active + adjacent
            slides are mounted to avoid fetching all seven. current starts at 0
            on both server and client, so the initial markup matches. */}
        <div className="hero-bg-mobile absolute inset-0">
          {HERO_SLIDES.map((slide, i) => {
            const len = HERO_SLIDES.length
            const isAdjacent = i === current || i === (current + 1) % len || i === (current - 1 + len) % len
            if (!isAdjacent) return null
            const img = (
              <img
                key={slide.id}
                src={slide.mobileBg}
                {...imgDims(slide.mobileBg)}
                alt=""
                aria-hidden="true"
                // Slide 0 is the mobile LCP image: eager + high priority so it paints
                // with the first frame. When it was lazy, the paint waited for the
                // lazy-load check and collided with gtag.js (lazyOnload) running —
                // PageSpeed mobile LCP went 3.0s -> 5.2s. The rest stay lazy.
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : undefined}
                className="absolute inset-0 object-cover"
                style={{
                  width: '100%',
                  height: '100%',
                  maxWidth: '100%',
                  opacity: i === current ? 1 : 0,
                  transition: 'opacity 0.7s ease-in-out',
                }}
              />
            )
            if (i !== 0) return img
            // An eager <img> is fetched even under display:none, so on desktop the
            // <source> swaps in a 1x1 inline GIF (media IS honoured inside <picture>,
            // unlike <video>). React also skips its automatic <head> preload for an
            // <img> inside <picture> — the media-guarded preload in app/page.js stays
            // the only hint.
            return (
              <picture key={slide.id}>
                <source media="(min-width: 769px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
                {img}
              </picture>
            )
          })}
        </div>
      </div>

      {/* Navy scrim — keeps white text readable while video stays visible */}
      <div className="absolute inset-0 z-10 bg-[#0B1A46]/45" />

      {/* ── Slides (all absolutely stacked; only active is opaque) ── */}
      {HERO_SLIDES.map((slide, i) => {
        const Icon = slide.icon
        const active = i === current
        return (
          <div
            key={slide.id}
            className="absolute inset-0"
            style={{
              opacity: active ? 1 : 0,
              transition: 'opacity 0.6s ease-in-out',
              pointerEvents: active ? 'auto' : 'none',
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${HERO_SLIDES.length}: ${slide.service}`}
            aria-hidden={!active}
          >
            {/* Slide content */}
            <div className="relative z-20 flex flex-col items-center justify-center h-full px-6 py-16 md:py-14 text-center">
              <div className="w-full max-w-[960px] mx-auto">

                {/* Service label pill */}
                <div
                  className="inline-flex items-center gap-2 mb-7 px-4 py-2 rounded-full"
                  style={{
                    background: 'rgba(232,119,34,0.12)',
                    border: '1px solid rgba(232,119,34,0.40)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <Icon size={14} style={{ color: '#E87722' }} strokeWidth={2.2} />
                  <span
                    className="uppercase font-semibold tracking-[0.22em]"
                    style={{ fontSize: '11px', color: '#E87722' }}
                  >
                    {slide.service}
                  </span>
                </div>

                {/* Headline — H1 on the brand slide only; service slides use H2 (visual size identical via className) */}
                {(() => {
                  const HeadingTag = slide.id === 0 ? 'h1' : 'h2'
                  return (
                    <HeadingTag
                      className="text-white font-extrabold leading-tight"
                      style={{ fontSize: 'clamp(28px, 4.6vw, 58px)', lineHeight: 1.14 }}
                      aria-live={active ? 'polite' : undefined}
                    >
                      {slide.kicker && (
                        <span
                          className="block text-white/80 font-semibold mb-3"
                          style={{ fontSize: 'clamp(14px, 1.5vw, 17px)', lineHeight: 1.4, letterSpacing: '0.01em', textWrap: 'balance' }}
                        >
                          {slide.kicker}
                        </span>
                      )}
                      {slide.headlineAccent ? (
                        <>{slide.headline}{slide.headlineSuffix === undefined ? ' ' : ''}<span style={{ color: '#E87722' }}>{slide.headlineAccent}</span>{slide.headlineSuffix || ''}</>
                      ) : (
                        slide.headline
                      )}
                    </HeadingTag>
                  )
                })()}

                {/* Description */}
                <p
                  className="mt-5 text-white/80 leading-relaxed max-w-2xl mx-auto"
                  style={{ fontSize: 'clamp(15px, 1.8vw, 20px)' }}
                >
                  {slide.description}
                </p>

                {/* CTAs — per-slide, defined in HERO_SLIDES */}
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    href={slide.cta.primary.href}
                    className="btn-primary w-full sm:w-auto justify-center"
                    style={{ padding: '15px 32px', fontSize: '15px' }}
                  >
                    {slide.cta.primary.label} <ArrowRight size={17} />
                  </Link>
                  <Link
                    href={slide.cta.secondary.href}
                    className="btn-secondary-pill w-full sm:w-auto justify-center"
                    style={{ padding: '15px 32px', fontSize: '15px' }}
                  >
                    {slide.cta.secondary.label}
                  </Link>
                </div>

              </div>
            </div>
          </div>
        )
      })}

      {/* ── Dot indicators + persistent pause control ── */}
      <div className="absolute bottom-7 left-0 right-0 z-30 flex items-center justify-center gap-4">
        <div
          // gap-1: each dot now carries 8px of transparent padding (a 24px tap
          // target, Lighthouse/WCAG 2.5.8), so the visible spacing stays ~the same.
          className="flex items-center gap-1"
          role="tablist"
          aria-label="Service slide navigation"
        >
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={`Go to ${slide.service}`}
              onClick={() => goTo(i)}
              tabIndex={0}
              className="hero-dot rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:ring-offset-1"
              style={{
                // Content box = the visible dot (26x8 / 8x8); padding widens the
                // tap target to 24px without changing what's drawn.
                boxSizing: 'content-box',
                padding: 8,
                backgroundClip: 'content-box',
                width: i === current ? 26 : 8,
                height: 8,
                backgroundColor: i === current ? '#E87722' : 'rgba(255,255,255,0.38)',
                // drop-shadow follows the painted dot; a box-shadow would outline the padded box.
                filter: i === current ? 'drop-shadow(0 0 6px rgba(232,119,34,0.65))' : 'none',
              }}
            />
          ))}
        </div>

        {/* Persistent pause/play toggle — hover-to-pause doesn't help touch or
            keyboard users, so this is the actual WCAG 2.2.2 control. */}
        <button
          type="button"
          aria-pressed={isPaused}
          aria-label={isPaused ? 'Play slide auto-advance' : 'Pause slide auto-advance'}
          onClick={() => setIsPaused((p) => !p)}
          className="hero-pause-btn flex items-center justify-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:ring-offset-1"
          style={{
            width: 32,
            height: 32,
            background: 'rgba(11,26,70,0.5)',
            border: '1px solid rgba(255,255,255,0.35)',
            color: '#FFFFFF',
          }}
        >
          {isPaused ? <Play size={13} strokeWidth={2.4} /> : <Pause size={13} strokeWidth={2.4} />}
        </button>
      </div>
    </section>
  )
}

/* ---------------- Trust Marquee ---------------- */
function TrustMarquee() {
  const events = ['FIFA CLUB WORLD CUP', 'EUROLEAGUE FINAL FOUR 2025', 'EUROLEAGUE SUPERCUP 2026', 'USA BASKETBALL 2024', 'UFC UAE 2020-26', 'NBA ABU DHABI', 'FINA WORLD SWIMMING', 'WBA WORLD CHAMPIONSHIP', 'WORLD TENNIS LEAGUE', 'MUBADALA ABU DHABI OPEN', 'COLDPLAY', 'SAADIYAT NIGHTS', 'YA SALAM AFTER RACE CONCERT', 'UAE NATIONAL DAY 48TH', 'UAE NATIONAL DAY 49TH', 'ABU DHABI PADEL MASTER']
  return (
    <section
      className="relative overflow-hidden"
      style={{
        minHeight: '80px',
        background: '#0B1A46',
        borderTop: '3px solid #E87722',
        paddingTop: '22px',
        paddingBottom: '22px',
      }}
    >
      {/* Label */}
      <div className="text-center mb-[10px]">
        <p
          className="uppercase"
          style={{
            fontSize: '11px',
            fontWeight: 700,
            color: '#E87722',
            letterSpacing: '3px',
          }}
        >
          TRUSTED BY THE WORLD'S BIGGEST EVENTS
        </p>
      </div>

      {/* Scrolling Strip with Fade Edges */}
      <div className="relative overflow-hidden">
        {/* Left fade gradient */}
        <div
          className="absolute left-0 top-0 bottom-0 pointer-events-none z-10"
          style={{
            width: '80px',
            background: 'linear-gradient(to right, #0b1a46, transparent)',
          }}
        />

        {/* Right fade gradient */}
        <div
          className="absolute right-0 top-0 bottom-0 pointer-events-none z-10"
          style={{
            width: '80px',
            background: 'linear-gradient(to left, #0b1a46, transparent)',
          }}
        />

        {/* Screen-reader copy — the visible track below repeats this list 4x
            purely for the seamless scroll effect, so it's aria-hidden to
            avoid announcing every event name 4 times over. */}
        <ul className="sr-only">
          {events.map((event) => <li key={event}>{event}</li>)}
        </ul>

        {/* Marquee Track */}
        <div className="marquee-track" aria-hidden="true">
          {[...events, ...events, ...events, ...events].map((event, i) => (
            <div key={i} className="flex-shrink-0 flex items-center">
              <span
                className="whitespace-nowrap uppercase"
                style={{
                  fontSize: '17px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  letterSpacing: '2px',
                }}
              >
                {event}
              </span>
              <span
                style={{
                  color: '#E87722',
                  margin: '0 24px',
                  fontSize: '16px',
                }}
              >
                ◆
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Services ---------------- */
function Services() {
  const services = [
    { icon: Server, name: 'Managed IT Services', d: 'End-to-end IT operations, 24/7 monitoring, proactive maintenance and SLA-backed support.', link: '/services/managed-it' },
    { icon: Lock, name: 'Cybersecurity', d: 'SOC, Zero Trust, firewall management and compliance aligned to NESA, PCI, ISO 27001.', link: '/services/cybersecurity' },
    { icon: Cable, name: 'ELV & Physical Security', d: 'CCTV, access control, structured cabling and intrusion detection for modern facilities.', link: '/services/elv' },
    { icon: Calendar, name: 'Event IT Infrastructure', d: 'Turnkey event networks, temporary WiFi, broadcast connectivity and production LANs.', link: '/event-it' },
    { icon: Network, name: 'Equipment Rental', d: 'Laptops, iPads, routers, switches & printers, short & long-term with logistics.', link: '/rental' },
    { icon: Cloud, name: 'Cloud Services', d: 'AWS, Azure, private cloud design, migration, cost optimisation and FinOps.', link: '/services/cloud' },
  ]
  return (
    <section id="services" className="relative overflow-hidden py-24 md:py-28 px-6">
      {/* Background image */}
      <img
        src="/images/pages/services-bg.webp" {...responsive("/images/pages/services-bg.webp", SIZES.full)} {...imgDims("/images/pages/services-bg.webp")}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center"
        style={{ zIndex: 0 }}
        loading="lazy"
      />
      {/* Navy overlay */}
      <div className="absolute inset-0 bg-[#0B1A46]/70" style={{ zIndex: 10 }} />
      {/* Section content */}
      <div className="relative max-w-[1400px] mx-auto" style={{ zIndex: 20 }}>
        <div className="text-center mb-14 reveal">
          <h2 id="our-core-services" className="text-white text-4xl md:text-5xl font-bold heading-accent">Our Core Services</h2>
          <p className="body-text mt-5 max-w-2xl mx-auto text-base md:text-lg">Full-stack IT capability delivered across enterprise, government and event clients in UAE & Canada.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((s, i) => (
            <div key={s.name} className="service-card p-7 reveal group" style={{ transitionDelay: `${i * 60}ms` }}>
              <div className="service-card__icon w-12 h-12 flex items-center justify-center mb-5">
                <s.icon size={24} className="text-[#E87722]" strokeWidth={2}/>
              </div>
              <h3 className="service-card__title text-xl mb-2">{s.name}</h3>
              <p className="service-card__desc text-sm leading-relaxed mb-5">{s.d}</p>
              <Link href={s.link} className="service-card__cta inline-flex items-center gap-1.5 font-semibold text-sm px-4 py-2">
                Learn More<span className="sr-only"> about {s.name}</span> <ArrowRight size={13}/>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Delivery Proof Strip ---------------- */
function DeliveryProofStrip({ projects }) {
  const cardBg = 'linear-gradient(155deg, #16295C 0%, #0B1A46 100%)'
  const cardShadow = '0 8px 20px rgba(11,26,70,0.28), inset 0 1px 0 rgba(255,255,255,0.06)'

  return (
    <section className="px-6 py-12" style={{ background: '#FFFFFF', borderBottom: '1px solid #E5EAF2' }}>
      <div className="max-w-[1400px] mx-auto">
        <div
          className="reveal"
          style={{
            background: 'linear-gradient(135deg, #F7F9FD 0%, #FFFFFF 100%)',
            border: '1px solid #E1E7F0',
            borderRadius: '16px',
            boxShadow: '0 18px 44px rgba(11,26,70,0.08)',
            padding: 'clamp(24px, 4vw, 38px)',
          }}
        >
          <div className="flex flex-wrap items-end justify-between gap-5 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-[#E87722] text-xs font-bold uppercase tracking-[0.22em] mb-3">
                <CheckCircle2 size={15} />
                Delivery Proof
              </div>
              <h2 id="trusted-across-enterprise-facilities-and-elv-projects" className="text-2xl md:text-3xl font-extrabold leading-tight" style={{ color: '#0B1A46' }}>
                Trusted Across Enterprise Facilities &amp; ELV Projects
              </h2>
              <span className="proof-accent" aria-hidden="true" />
              <p className="mt-3 text-sm md:text-base leading-7" style={{ color: '#4B5563' }}>
                One accountable engineering team for facility systems and handover-ready infrastructure.
              </p>
            </div>

            <Link href="/portfolio" className="btn-primary justify-center whitespace-nowrap flex-shrink-0">
              View Delivery Portfolio <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {projects.map((project, i) => {
              const isEnterprise = project.type === 'Enterprise Facilities'
              const Icon = isEnterprise ? Landmark : ShieldCheck
              const categoryLabel = isEnterprise ? 'Enterprise' : 'ELV'
              return (
                <Link
                  key={project.slug}
                  href="/portfolio"
                  className="reveal proof-card block"
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <div
                    className="proof-tile h-full flex flex-col justify-between"
                    style={{
                      borderRadius: '12px',
                      padding: '14px 12px',
                      minHeight: '104px',
                      background: cardBg,
                      border: '1px solid rgba(255,255,255,0.06)',
                      boxShadow: cardShadow,
                      cursor: 'pointer',
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em]" style={{ color: '#E87722' }}>
                      <Icon size={12} className="proof-icon" />
                      {categoryLabel}
                    </span>
                    <span className="block mt-2 text-[13px] font-extrabold leading-tight text-white">{project.name}</span>
                    <span className="block mt-1 text-[10px]" style={{ color: 'rgba(255,255,255,0.55)' }}>{project.location}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Stats / Why choose us ---------------- */
function Stats() {
  const stats = [
    { display: '20+', label: 'Years Experience', icon: Award },
    { display: '500+', label: 'Projects Delivered', icon: CheckCircle2 },
    { display: '200+', label: 'Enterprise Clients', icon: Users },
    { display: '99.9%', label: 'Uptime SLA', icon: Activity },
    { display: '24/7', label: 'Support', icon: Headphones },
  ]
  return (
    <section
      className="py-24 px-6 relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(59,123,255,0.10) 0%, transparent 60%), #1E3A8A',
      }}
    >
      <div className="max-w-[1400px] mx-auto relative z-10">
        <div className="text-center mb-14 reveal">
          <h2 id="20-years-of-enterprise-delivery-by-the-numbers" className="text-white text-3xl md:text-4xl font-bold">20 Years of Enterprise Delivery, By the Numbers</h2>
          <p className="mt-3" style={{ fontSize: '16px', color: 'rgba(255,255,255,0.55)' }}>
            Real numbers from two decades of live enterprise delivery.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5 md:gap-6">
          {stats.map((s, i) => (
            <div key={s.label} className="reveal" style={{ transitionDelay: `${i * 80}ms` }}>
              <div
                className="relative text-center h-full"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '14px',
                  boxShadow: '0 4px 22px rgba(0,0,0,0.28)',
                  padding: '32px 20px 28px',
                  overflow: 'hidden',
                  transition: 'transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.28)'
                  e.currentTarget.style.boxShadow = '0 10px 36px rgba(0,0,0,0.38)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                  e.currentTarget.style.boxShadow = '0 4px 22px rgba(0,0,0,0.28)'
                }}
              >
                {/* Orange top accent line */}
                <div
                  className="absolute top-0 left-0 right-0"
                  style={{ height: '3px', background: '#E87722', borderRadius: '14px 14px 0 0' }}
                />
                {/* Icon */}
                <s.icon
                  className="mx-auto mb-4 text-[#E87722]"
                  size={26}
                  strokeWidth={1.8}
                />
                {/* Big number */}
                <div
                  className="text-[#E87722] font-bold leading-none"
                  style={{ fontSize: 'clamp(34px, 3.2vw, 46px)' }}
                >
                  {s.display}
                </div>
                {/* Label */}
                <div
                  className="mt-3 uppercase tracking-wider font-medium"
                  style={{ fontSize: '11px', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.14em' }}
                >
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Cyber Advisory Spotlight ---------------- */
function CyberAdvisory() {
  const vendors = ['Palo Alto Networks', 'Check Point', 'Fortinet', 'Zscaler']
  const stats = [
    { n: '15+ Years', l: 'Cybersecurity Practice' },
    { n: '100K+', l: 'Users Protected' },
    { n: '50+', l: 'Enterprise Engagements' },
    { n: '99.9%', l: 'Deployment Success' },
  ]
  return (
    <section className="relative py-24 px-6 overflow-hidden">
      <div className="max-w-[1200px] mx-auto relative">
        <div id="cyber-grid" className="reveal">
          {/* Left column 55% */}
          <div>
            <div className="flex items-center gap-2 text-[#E87722] font-semibold text-sm uppercase tracking-[0.2em] mb-4">
              <Lock size={16}/> Powered by The Cyber Adviser
            </div>
            <h2 id="cybersecurity-practice-the-cyber-adviser" className="text-white text-3xl md:text-[42px] font-bold leading-tight mb-4">
              15+ Years of Cybersecurity Practice, <span className="text-[#E87722]">The Cyber Adviser</span>
            </h2>
            <p className="body-text md:text-lg mb-8">We&apos;ve spent 15+ years building security programs that hold. Zero Trust rollouts, SOC maturity, firewall architecture, across banks, government entities and enterprises that can&apos;t afford to get it wrong.</p>

            <div className="flex flex-wrap gap-3 mb-10">
              {vendors.map((v) => (
                <span
                  key={v}
                  className="px-4 py-2 text-sm font-medium"
                  style={{ background: '#FFFFFF', color: '#0B1A46', border: '1px solid #E87722', borderRadius: '30px' }}
                >
                  {v}
                </span>
              ))}
            </div>

            <Link href="/cybersecurity-advisory" className="btn-primary">Explore Cybersecurity Advisory <ArrowRight size={16}/></Link>
          </div>

          {/* Right column 45% — 2x2 stats */}
          <div>
            <div className="grid grid-cols-2 gap-5">
              {stats.map((s) => (
                <div key={s.l} className="cyber-stat-card p-5">
                  <div className="text-2xl md:text-3xl font-bold text-[#E87722]">{s.n}</div>
                  <div className="text-xs md:text-sm mt-1 uppercase tracking-wider" style={{ color: '#4B5563' }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Rental Teaser ---------------- */
function RentalTeaser() {
  return (
    <section id="rental" className="py-24 px-6" style={{ background: '#F4F6FA' }}>
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-12 reveal">
          <h2 id="it-equipment-rental-uae-and-canada" className="text-4xl md:text-5xl font-bold heading-accent" style={{ color: '#0B1A46' }}>IT Equipment Rental, UAE & Canada</h2>
          <p className="mt-5 max-w-2xl mx-auto" style={{ color: '#58595B' }}>Short-term or long-term, UAE and Canada, delivered, configured and collected. No procurement headaches, no hidden costs.</p>
        </div>
        <div className="reveal">
          <RentalCircularGallery />
        </div>
        <div className="text-center mt-10 reveal">
          <Link href="/rental" className="btn-primary">Browse Full Rental Catalogue <ArrowRight size={16}/></Link>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Events Portfolio ---------------- */
function EventsPortfolio() {
  const events = [
    { slug: 'finance-summit-abu-dhabi-2026', name: 'International Finance Summit 2026', loc: 'Abu Dhabi • 2026', region: 'Conferences', img: '/events/finance-summit-2026-card.webp', featured: true },
    { slug: 'fifa-club-world-cup', name: 'FIFA Club World Cup', loc: 'Abu Dhabi, UAE • 2022', region: 'Sports', img: '/events/fifa-club-world-cup.webp' },
    { slug: 'ufc-uae', name: 'UFC Events in UAE', loc: 'Yas Island, Abu Dhabi • 2020-2026', region: 'Sports', img: '/events/ufc-uae.webp' },
    { slug: 'ufc-333', name: 'UFC 333: Volkanovski vs. Evloev', loc: 'Etihad Arena, Abu Dhabi • 24 Oct 2026', region: 'Sports', img: '/events/ufc-333.webp' },
    { slug: 'nba-abu-dhabi-games', name: 'NBA Abu Dhabi Games', loc: 'Etihad Arena • 2022, 2023, 2024, 2025', region: 'Sports', img: '/events/nba-abu-dhabi-games.webp' },
    { slug: 'euroleague-final-four-2025', name: 'EuroLeague Final Four 2025', loc: 'Etihad Arena, Abu Dhabi • 23-25 May 2025', region: 'Sports', img: '/events/euroleague-final-four-2025.webp' },
    { slug: 'euroleague-supercup-2026', name: 'EuroLeague SuperCup 2026', loc: 'Etihad Arena, Abu Dhabi • 18-19 Sep 2026', region: 'Sports', img: '/events/euroleague-supercup-2026.webp' },
    { slug: 'usa-basketball-2024', name: 'USA Basketball Showcase 2024', loc: 'Etihad Arena, Abu Dhabi • 2024', region: 'Sports', img: '/events/usa-basketball-2024.webp' },
    { slug: 'fina-world-swimming-championship', name: 'FINA World Swimming Championship', loc: 'Etihad Arena, Abu Dhabi • 2021', region: 'Sports', img: '/events/fina-world-swimming-championship.webp' },
    { slug: 'wba-light-heavyweight-championship', name: 'WBA Light Heavyweight Championship', loc: 'Etihad Arena, Abu Dhabi • 2022', region: 'Sports', img: '/events/wba-light-heavyweight-championship.webp' },
    { slug: 'world-tennis-league', name: 'World Tennis League', loc: 'Coca-Cola Arena, Dubai & Etihad Arena, Abu Dhabi • 2022, 2023', region: 'Sports', img: '/events/world-tennis-league.webp' },
    { slug: 'mubadala-abu-dhabi-open', name: 'Mubadala Abu Dhabi Open', loc: 'Zayed Sports City • Annual', region: 'Sports', img: '/events/mubadala-abu-dhabi-open.webp' },
    { slug: 'abu-dhabi-padel-master', name: 'Abu Dhabi Padel Master', loc: 'Hudayriat Island • 2023', region: 'Sports', img: '/events/abu-dhabi-padel-master.webp' },
    { slug: 'coldplay-world-tour', name: 'Coldplay World Tour', loc: 'Zayed Sports City, Abu Dhabi • 2024', region: 'Concerts', img: '/events/coldplay-world-tour.webp' },
    { slug: 'saadiyat-nights', name: 'Saadiyat Nights', loc: 'Saadiyat Island, Abu Dhabi • 2024, 2025', region: 'Concerts', img: '/events/saadiyat-nights.webp' },
    { slug: 'ya-salam-after-race-concert', name: 'Ya Salam After Race Concert', loc: 'Yas Island, Abu Dhabi • 2019-2024', region: 'Concerts', img: '/events/ya-salam-after-race-concert.webp' },
    { slug: 'iifa-awards', name: 'IIFA Awards', loc: 'Yas Island, Abu Dhabi • 2022, 2023, 2024', region: 'Concerts', img: '/events/iifa-awards.webp' },
    { slug: 'eid-al-fitr-concert-2023', name: 'Eid Al Fitr Concert', loc: 'Al Ain, UAE • 2023', region: 'Concerts', img: '/events/eid-al-fitr-concert-2023.webp' },
    // Both editions share one case-study page; the -48th/-49th URLs only redirect to it.
    { slug: 'uae-national-day-48th', href: '/event-it/uae-national-day', name: 'UAE National Day: 48th Edition', loc: 'Zayed Sports City, UAE • Dec 2019', region: 'National', img: '/events/uae-national-day-48th.webp' },
    { slug: 'uae-national-day-49th', href: '/event-it/uae-national-day', name: 'UAE National Day: 49th Edition', loc: 'Al Jubail Mangrove Park, Abu Dhabi • Dec 2020', region: 'National', img: '/events/uae-national-day-49th.webp' },
  ]
  const [filter, setFilter] = useState('All Events')
  const tabs = ['All Events', 'Sports', 'Concerts', 'National', 'Conferences']
  const filtered = filter === 'All Events' ? events : events.filter(e => e.region === filter)
  const categoryFor = (region) => {
    const r = (region || '').toLowerCase()
    if (r.includes('concert')) return 'concerts'
    if (r === 'national') return 'national'
    if (r === 'conferences') return 'conferences'
    return 'sports'
  }
  return (
    <section id="events" className="py-24 px-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-10 reveal">
          <h2 id="major-events-powered" className="text-white text-4xl md:text-5xl font-bold heading-accent">Major Events Powered</h2>
          <p className="body-text mt-5 max-w-2xl mx-auto">From world finals to global tours. We deliver the IT backbone that keeps the show on.</p>
        </div>
        <div className="flex justify-center gap-2.5 mb-10 flex-wrap reveal">
          {tabs.map((t) => (
            <button key={t} onClick={() => setFilter(t)} className={`glass-pill ${filter === t ? 'active' : ''}`}>{t}</button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-4">
          {filtered.map((ev, i) => (
            <Link key={ev.slug} href={ev.href || `/event-it/${ev.slug}`} data-category={categoryFor(ev.region)} className={`group relative rounded-xl overflow-hidden aspect-[3/4] block${ev.featured ? ' ring-2 ring-[#E87722] shadow-[0_0_28px_rgba(232,119,34,0.35)]' : ''}`} style={{ transition: 'opacity 0.3s ease' }}>
              <img src={ev.img} {...responsive(ev.img, SIZES.card)} {...imgDims(ev.img)} alt={`${ev.name}, event IT infrastructure by IP Care`} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"/>
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(7,16,42,0.0) 0%, rgba(7,16,42,0.15) 45%, rgba(7,16,42,0.75) 100%)' }}/>
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <span className="inline-block px-2.5 py-1 rounded text-[13px] uppercase tracking-wider font-semibold mb-2" style={{ background: '#C2570C', color: '#fff' }}>{ev.region}</span>
                <h3 className="text-white text-lg font-semibold leading-snug">{ev.name}</h3>
                <p className="text-white/70 text-xs mt-1">{ev.loc}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="text-center mt-10 reveal">
          <Link href="/event-it/portfolio" className="btn-primary">View Full Portfolio <ArrowRight size={16}/></Link>
        </div>
      </div>
    </section>
  )
}

/* ---------------- About (LIGHT SECTION) ---------------- */
function About() {
  return (
    <section id="about" className="py-24 px-6" style={{ background: '#FFFFFF' }}>
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[55fr_45fr] gap-10 md:gap-[60px] items-center">
        <div className="reveal">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-5" style={{ background: 'rgba(232,119,34,0.1)', color: '#E87722' }}>
            <Building2 size={14}/> ABOUT IP CARE TECHNOLOGIES
          </div>
          <h2 id="two-decades-of-enterprise-it-excellence" className="text-[32px] md:text-[44px] font-bold leading-tight" style={{ color: '#0B1A46' }}>
            Two Decades of Enterprise IT Excellence
          </h2>
          <p className="mt-5 text-base md:text-lg" style={{ color: '#333F50' }}>
            Founded in 2003, IP Care Technologies delivers managed IT, cybersecurity, event infrastructure and equipment rental across the UAE and Canada. From government institutions to global event organisers. We design, deploy and operate mission-critical technology that can&apos;t go down.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-5">
            {[
              { icon: Award, t: 'Since 2003', d: '20+ years of enterprise delivery' },
              { icon: MapPin, t: 'UAE & Canada', d: 'Two-region operations' },
            ].map((f) => (
              <div key={f.t} className="flex gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(232,119,34,0.12)' }}>
                  <f.icon size={18} className="text-[#E87722]"/>
                </div>
                <div>
                  <div className="font-semibold" style={{ color: '#0B1A46' }}>{f.t}</div>
                  <div className="text-sm" style={{ color: '#333F50' }}>{f.d}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 mt-6">
            <Link href="/contact" className="btn-primary">Talk to Our Team <ArrowRight size={16}/></Link>
            <Link href="/about" className="btn-ghost-light">Our Story <ArrowRight size={16}/></Link>
          </div>
        </div>
        <div className="reveal">
          <div
            className="relative overflow-hidden"
            style={{ borderRadius: '16px', boxShadow: '0 20px 60px rgba(10, 26, 70, 0.15)', aspectRatio: '4 / 5' }}
          >
            <img
              src="/images/about/about-feature.webp" {...responsive("/images/about/about-feature.webp", SIZES.half)} {...imgDims("/images/about/about-feature.webp")}
              alt="Enterprise IT infrastructure, IP Care Technologies"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute bottom-4 left-4 flex items-stretch"
              style={{ background: '#0B1A46', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(10, 26, 70, 0.35)' }}
            >
              <div style={{ width: '4px', background: '#E87722' }} aria-hidden="true" />
              <div className="px-5 py-3">
                <div className="text-3xl font-bold text-white leading-none">20+</div>
                <div className="text-[11px] uppercase tracking-wider text-white/85 mt-1">Years Protecting Business</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Testimonials ---------------- */
function Testimonials() {
  const quotes = [
    {
      q: "IP Care delivered steady, dependable event IT for a global broadcast across 10 straight days of live coverage. When you're live in front of millions, that's the only result that matters.",
      who: 'Director of Operations',
      meta: 'Global Broadcasting Client • Abu Dhabi, UAE',
    },
    {
      q: 'Their cybersecurity advisory transformed our Zero Trust roadmap. Deployment was ahead of schedule and under budget, not something we expected from a first engagement.',
      who: 'CISO',
      meta: 'Enterprise Technology Firm • Toronto, Canada',
    },
    {
      q: "24/7 managed IT that actually responds in minutes. The best SLA partner we've had in ten years.",
      who: 'VP Technology',
      meta: 'Managed IT Services Client • Dubai, UAE',
    },
  ]

  const trackRef = useRef(null)
  const [current, setCurrent] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  const goTo = useCallback((idx) => {
    const total = quotes.length
    const next = ((idx % total) + total) % total
    const track = trackRef.current
    if (track) {
      const card = track.children[next]
      if (card) track.scrollTo({ left: card.offsetLeft, behavior: 'smooth' })
    }
    setCurrent(next)
  }, [quotes.length])

  /* Auto-advance every 6 s; pause on hover or the persistent toggle below
     (hover alone doesn't help touch/keyboard users — WCAG 2.2.2). */
  useEffect(() => {
    if (isHovered || isPaused) return
    const t = setInterval(() => goTo(current + 1), 6000)
    return () => clearInterval(t)
  }, [isHovered, isPaused, current, goTo])

  return (
    <section className="py-24 px-6" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(8px)' }}>
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-12 reveal">
          <h2 id="what-clients-say" className="text-white text-4xl md:text-5xl font-bold heading-accent">What Clients Say</h2>
        </div>

        <div
          className="relative reveal"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            ref={trackRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2"
          >
            {quotes.map((t, i) => (
              <div
                key={i}
                className="testimonial-card snap-start flex-shrink-0 w-full md:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
              >
                <div className="testimonial-card__quote-mark">&ldquo;</div>
                <p className="testimonial-card__quote">{t.q}</p>
                <div className="testimonial-card__divider" />
                <div className="testimonial-card__name">{t.who}</div>
                <div className="testimonial-card__meta">{t.meta}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => goTo(current - 1)}
            className="testimonial-nav testimonial-nav--prev"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => goTo(current + 1)}
            className="testimonial-nav testimonial-nav--next"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="flex items-center justify-center gap-4 mt-8">
          {/* gap-0: each dot's 7px padding already spaces them (24px tap targets). */}
          <div className="flex items-center">
            {quotes.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to testimonial ${i + 1}`}
                onClick={() => goTo(i)}
                className={`testimonial-dot${current === i ? ' testimonial-dot--active' : ''}`}
              />
            ))}
          </div>

          {/* Persistent pause/play toggle — see HeroCarousel for rationale */}
          <button
            type="button"
            aria-pressed={isPaused}
            aria-label={isPaused ? 'Play testimonial auto-advance' : 'Pause testimonial auto-advance'}
            onClick={() => setIsPaused((p) => !p)}
            className="hero-pause-btn flex items-center justify-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:ring-offset-1"
            style={{
              width: 28,
              height: 28,
              background: 'rgba(11,26,70,0.08)',
              border: '1px solid rgba(11,26,70,0.25)',
              color: '#0B1A46',
            }}
          >
            {isPaused ? <Play size={12} strokeWidth={2.4} /> : <Pause size={12} strokeWidth={2.4} />}
          </button>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Blog Teaser ---------------- */
// posts: the three most recent articles, picked in app/page.js so the full
// blog-data module (article bodies) stays out of the client bundle.
function BlogTeaser({ posts }) {
  return (
    <section id="blog" className="py-24 px-6" style={{ background: '#F4F6FA' }}>
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-12 reveal">
          <h2 id="from-the-knowledge-base" className="text-4xl md:text-5xl font-bold heading-accent" style={{ color: '#0B1A46' }}>From the Knowledge Base</h2>
          <p className="mt-5" style={{ color: '#58595B' }}>Insights from our engineers and advisors.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {posts.map((p, i) => {
            const isProductImage = p.imageFit === 'contain'

            return (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="article-card reveal group" style={{ transitionDelay: `${i * 80}ms` }}>
                <div className={`article-card__media${isProductImage ? ' article-card__media--contain' : ''}`}>
                  <img src={`${p.img}?w=800&q=80`} alt={p.title} loading="lazy" className={`absolute transition-transform duration-500 group-hover:scale-105 ${isProductImage ? 'article-card__image--contain' : 'inset-0 w-full h-full object-cover'}`}/>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded text-[13px] uppercase tracking-wider font-semibold" style={{ background: '#C2570C', color: '#fff' }}>{p.category}</span>
                  <div className="article-card__media-fade" />
                </div>
                <div className="article-card__body">
                  <h3 className="article-card__title">{p.title}</h3>
                  <div className="article-card__date">{p.date}</div>
                  <span className="article-card__cta">Read More <ArrowRight size={14}/></span>
                </div>
              </Link>
            )
          })}
        </div>
        <div className="text-center mt-10 reveal">
          <Link href="/blog" className="btn-primary">Visit Our Knowledge Base <ArrowRight size={16}/></Link>
        </div>
      </div>
    </section>
  )
}

/* ---------------- FAQ ---------------- */
const FAQS = [
  {
    q: 'What does IP Care Technologies do?',
    a: 'IP Care Technologies is an Abu Dhabi-based IT solutions provider and system integrator, founded in 2003. We deliver managed IT services, cybersecurity, ELV and physical security, cloud services on AWS and Azure, event IT infrastructure, and IT equipment rental for enterprises, government entities and event organisers across the UAE and Canada.',
  },
  {
    q: 'Where does IP Care Technologies operate?',
    a: 'IP Care Technologies operates from offices in Abu Dhabi, UAE and Toronto, Canada, serving enterprise and government clients across Abu Dhabi, Dubai, Sharjah, Al Ain, and the wider UAE, as well as Canada. We also deliver enterprise IT and event infrastructure engagements across the wider GCC, including Qatar and Saudi Arabia.',
  },
  {
    q: 'Does IP Care Technologies provide event IT infrastructure?',
    a: 'Yes. IP Care has delivered high-density WiFi, temporary networks, and on-site IT infrastructure for major events including the FIFA Club World Cup, UFC, NBA Abu Dhabi Games, EuroLeague Final Four, and Coldplay world tour stops. Our team designs, installs, supports and removes the full event network, with engineers on site throughout the event.',
  },
  {
    q: 'Can I rent IT equipment from IP Care Technologies?',
    a: 'Yes. IP Care offers short and long-term rental of laptops, tablets, networking gear, event WiFi equipment, CCTV, printers, servers, and testing equipment. Every order is delivered, configured, and collected by our team in the UAE and Canada. You can browse the rental catalogue online and request a quote for daily, weekly or monthly hire.',
  },
  {
    q: 'Is IP Care Technologies experienced in cybersecurity compliance?',
    a: 'Yes. IP Care has run a dedicated cybersecurity practice for more than 15 years. Our certified security engineers deliver SOC monitoring, Zero Trust architecture, and compliance advisory aligned to NESA, PCI DSS, and ISO 27001. We help UAE enterprises and government entities find security gaps, meet audit requirements, and keep their systems protected.',
  },
]

function FAQ() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
  return (
    <section className="py-24 px-6" style={{ background: '#FFFFFF' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div className="max-w-[900px] mx-auto">
        <div className="text-center mb-12 reveal">
          <h2 id="frequently-asked-questions" className="text-4xl md:text-5xl font-bold heading-accent" style={{ color: '#0B1A46' }}>Frequently Asked Questions</h2>
        </div>
        <div className="space-y-5 reveal">
          {FAQS.map((f) => (
            <div key={f.q} className="p-6 rounded-2xl" style={{ background: '#F4F6FA', border: '1px solid #E1E8F0' }}>
              <h3 id={`faq-${headingId(f.q)}`} className="font-semibold text-lg mb-2" style={{ color: '#0B1A46' }}>{f.q}</h3>
              <p className="faq-answer text-sm md:text-base leading-relaxed" style={{ color: '#374151' }}>{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Global Offices CTA ---------------- */
function OfficesCTA() {
  return (
    <section id="contact" className="py-16 px-6" style={{ borderTop: '3px solid #E87722' }}>
      <div className="max-w-[1300px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[35fr_35fr_30fr] gap-10 items-center reveal">
          <div>
            <div className="flex items-center gap-2 text-[#E87722] font-semibold text-sm mb-3"><UAEFlag/> UNITED ARAB EMIRATES</div>
            <h3 className="text-white text-xl font-bold mb-2">Abu Dhabi</h3>
            <div className="space-y-1.5 text-white/85 text-sm">
              <div className="flex items-center gap-2"><Phone size={14} className="text-[#E87722] flex-shrink-0"/><span>+971 2 676 6935</span></div>
              <div className="flex items-center gap-2"><Mail size={14} className="text-[#E87722] flex-shrink-0"/><span>info@ipcare.ae</span></div>
              <div className="flex items-center gap-2"><Globe size={14} className="text-[#E87722] flex-shrink-0"/><a href="https://www.ipcare.ae" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors duration-200">www.ipcare.ae</a></div>
              <div className="flex items-start gap-2"><MapPin size={14} className="text-[#E87722] mt-0.5 flex-shrink-0"/><span>Salam Street, P.O. Box 53209, Abu Dhabi, UAE</span></div>
            </div>
            <div className="mt-3 text-white/55 text-xs">Delivering enterprise IT &amp; event infrastructure across the GCC — Qatar, Saudi Arabia &amp; beyond.</div>
          </div>
          <div>
            <div className="flex items-center gap-2 text-[#E87722] font-semibold text-sm mb-3"><CanadaFlag/> CANADA</div>
            <h3 className="text-white text-xl font-bold mb-2">Toronto</h3>
            <div className="space-y-1.5 text-white/85 text-sm">
              <div className="flex items-center gap-2"><Phone size={14} className="text-[#E87722] flex-shrink-0"/><span>+1 416 786 0782</span></div>
              <div className="flex items-center gap-2"><Mail size={14} className="text-[#E87722] flex-shrink-0"/><span>info@ipcare.ca</span></div>
              <div className="flex items-center gap-2"><Globe size={14} className="text-[#E87722] flex-shrink-0"/><a href="https://www.ipcare.ca" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors duration-200">www.ipcare.ca</a></div>
              <div className="flex items-start gap-2"><MapPin size={14} className="text-[#E87722] mt-0.5 flex-shrink-0"/><span>40 Wynford Drive, Suite 200B, North York, ON, Canada</span></div>
            </div>
          </div>
          <div className="text-center md:text-right md:border-l md:border-white/15 md:pl-10">
            <h3 className="text-white text-2xl font-bold mb-2">Let&apos;s Build Something<br/>Enterprise-Grade.</h3>
            <a href="mailto:info@ipcare.ae" className="btn-primary mt-4">Get in Touch <ArrowRight size={16}/></a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- MAIN APP ---------------- */
const App = ({ latestPosts, featuredProjects }) => {
  useReveal()
  return (
    <main id="main-content">
      <Header />
      <HeroCarousel />
      <TrustMarquee />
      <QuickEnquiry source="homepage" />
      <Stats />
      <CertificationsBand />
      <Services />
      <DeliveryProofStrip projects={featuredProjects} />
      <CyberAdvisory />
      <RentalTeaser />
      <EventsPortfolio />
      <About />
      <Testimonials />
      <BlogTeaser posts={latestPosts} />
      <FAQ />
      <OfficesCTA />
      <Footer />
    </main>
  )
}

export default App
