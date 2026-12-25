import Link from 'next/link'

// "Which one do you need?" blocks for the two cybersecurity hubs. Server components passed
// into the client page templates as a prop, so they add no browser JavaScript. Each sits
// directly under its hero, because the two hubs are easy to mistake for each other.

const card = { border: '1px solid #E1E8F0' }

function LinkCard({ href, label, note }) {
  return (
    <Link href={href} className="block p-4 rounded-xl bg-white hover:shadow-md transition" style={card}>
      <div className="font-semibold" style={{ color: '#0B1A46' }}>{label}</div>
      <div className="text-sm mt-1" style={{ color: '#5B6472' }}>{note}</div>
    </Link>
  )
}

function Panel({ headingId, heading, intro, children }) {
  return (
    <section className="px-6 py-10 md:py-12" style={{ background: '#FFFFFF' }} aria-labelledby={headingId}>
      <div className="max-w-[1200px] mx-auto p-6 md:p-7 rounded-2xl" style={{ background: '#F4F6FA', border: '1px solid #E1E8F0', borderLeft: '4px solid #E87722' }}>
        <h2 id={headingId} className="font-bold mb-2" style={{ color: '#0B1A46', fontSize: '1.4rem', lineHeight: 1.3 }}>{heading}</h2>
        <p className="mb-5 leading-relaxed" style={{ color: '#374151' }}>{intro}</p>
        {children}
      </div>
    </section>
  )
}

const SERVICE_LINKS = [
  { href: '/services/cybersecurity/firewall', label: 'Firewall services in the UAE', note: 'Fortinet, Palo Alto and Sophos: supply, setup, migration and support' },
  { href: '/services/cybersecurity/dubai', label: 'Cybersecurity services in Dubai', note: 'Managed security, monitoring and compliance' },
  { href: '/services/cybersecurity/abu-dhabi', label: 'Cybersecurity services in Abu Dhabi', note: 'Managed security, monitoring and compliance' },
  { href: '/services/cybersecurity', label: 'All cybersecurity services', note: 'The full managed security portfolio' },
]

// The heading and the last three links rank for "cyber security services in dubai" on this
// page (position ~22, Search Console to 2026-12-21). Keep their wording.
export function AdvisoryChooser() {
  return (
    <Panel
      headingId="looking-for-cyber-security-services-in-dubai-or-abu-dhabi"
      heading="Looking for cyber security services in Dubai or Abu Dhabi?"
      intro="This page is our advisory practice: architecture, roadmap and migration. For firewall work, managed security services, 24/7 monitoring and compliance, go to our cybersecurity services pages."
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICE_LINKS.map((l) => <LinkCard key={l.href} {...l} />)}
      </div>
    </Panel>
  )
}

const PLATFORM_LINKS = [
  { href: '/services/cybersecurity/palo-alto-networks', label: 'Palo Alto Networks' },
  { href: '/services/cybersecurity/prisma-access', label: 'Prisma Access and SD-WAN' },
  { href: '/services/cybersecurity/zscaler', label: 'Zscaler' },
  { href: '/services/cybersecurity/cortex-soc', label: 'Cortex XDR, XSIAM and SOC' },
  { href: '/services/cybersecurity/firewall-migration-health-check', label: 'Firewall migration and health check' },
]

export function ServicesChooser() {
  return (
    <Panel
      headingId="services-or-advisory-which-one-do-you-need"
      heading="Services or advisory: which one do you need?"
      intro="Both teams are IP Care. The difference is whether you need something protected now or planned properly first."
    >
      <div className="grid gap-3 md:grid-cols-2">
        <div className="p-5 rounded-xl bg-white" style={{ ...card, borderTop: '3px solid #E87722' }}>
          <h3 className="font-semibold text-lg" style={{ color: '#0B1A46' }}>Protect what you run today</h3>
          <p className="text-sm mt-1.5 leading-relaxed" style={{ color: '#374151' }}>
            You are on the right page. We install and manage your firewalls, endpoints, email and identity, and respond when something goes wrong.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            <Link href="/services/cybersecurity/firewall" className="py-1 text-[#B25409] underline underline-offset-2 hover:text-[#0B1A46]">Firewall services</Link>
            <Link href="/services/cybersecurity/incident-response" className="py-1 text-[#B25409] underline underline-offset-2 hover:text-[#0B1A46]">Incident response</Link>
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white" style={{ ...card, borderTop: '3px solid #0B1A46' }}>
          <h3 className="font-semibold text-lg" style={{ color: '#0B1A46' }}>Plan what to build next</h3>
          <p className="text-sm mt-1.5 leading-relaxed" style={{ color: '#374151' }}>
            You need a design, a roadmap or board-level advice before you buy: Zero Trust, SASE, cloud security or a migration plan.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            <Link href="/cybersecurity-advisory" className="py-1 text-[#B25409] underline underline-offset-2 hover:text-[#0B1A46]">Cybersecurity advisory</Link>
            <Link href="/cybersecurity-advisory/zero-trust" className="py-1 text-[#B25409] underline underline-offset-2 hover:text-[#0B1A46]">Zero Trust</Link>
          </div>
        </div>
      </div>
      <div className="mt-3 p-5 rounded-xl bg-white" style={card}>
        <h3 className="font-semibold text-lg" style={{ color: '#0B1A46' }}>By platform</h3>
        <p className="text-sm mt-1.5 leading-relaxed" style={{ color: '#374151' }}>
          Already know the product? These pages cover setup, licences and support for each one.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
          {PLATFORM_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="py-1 text-[#B25409] underline underline-offset-2 hover:text-[#0B1A46]">{l.label}</Link>
          ))}
        </div>
      </div>
    </Panel>
  )
}
