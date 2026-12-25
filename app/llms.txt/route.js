import { headers } from 'next/headers'

// Mirrors the per-domain canonical strategy in app/layout.js, app/sitemap.js,
// and app/robots.js, so llms.txt links resolve to the correct domain.
const CANONICAL_DOMAINS = {
  'ipcare.ae':       'https://www.ipcare.ae',
  'www.ipcare.ae':   'https://www.ipcare.ae',
  'ipcare.ca':       'https://www.ipcare.ca',
  'www.ipcare.ca':   'https://www.ipcare.ca',
  'ipcares.com':     'https://www.ipcare.ae',
  'www.ipcares.com': 'https://www.ipcare.ae',
}
const DEFAULT_BASE = 'https://www.ipcare.ae'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  const h = await headers()
  const rawHost = (h.get('x-forwarded-host') || h.get('host') || '').toLowerCase().split(':')[0]
  const BASE = (CANONICAL_DOMAINS[rawHost] || process.env.NEXT_PUBLIC_BASE_URL || DEFAULT_BASE).replace(/\/$/, '')

  const body = `# IP Care Technologies

> Managed IT, cybersecurity, cloud, ELV/physical security, event IT, and IT equipment rental services for businesses in the UAE (Dubai, Abu Dhabi) and Canada.

IP Care Technologies provides end-to-end IT services for organizations of all sizes, including managed IT support, cybersecurity advisory and compliance (NESA, Zero Trust), cloud migration and management (Microsoft 365, Google Workspace), ELV and physical security systems (CCTV, access control, structured cabling), event IT services, and short/long-term IT equipment rental.

## Services
- [Managed IT Services](${BASE}/services/managed-it): Help desk, server/network management, SLA-backed support in Dubai and Abu Dhabi
- [IT Consulting](${BASE}/services/it-consulting): Technology strategy, IT assessment, digital transformation
- [Cybersecurity Services](${BASE}/services/cybersecurity): Endpoint protection, email security, incident response, security assessments
- [Firewall Services UAE](${BASE}/services/cybersecurity/firewall): Supply, installation, migration, rule clean-up and support for Fortinet FortiGate, Palo Alto Networks and Sophos firewalls
- [Palo Alto Networks Services UAE](${BASE}/services/cybersecurity/palo-alto-networks): Firewall supply, setup and support, Panorama, Strata Cloud Manager and GlobalProtect remote access
- [Prisma Access and SD-WAN UAE](${BASE}/services/cybersecurity/prisma-access): Design, installation and support for remote users, branches and private applications
- [Firewall Migration and Health Check UAE](${BASE}/services/cybersecurity/firewall-migration-health-check): Rule review with a written report, clean-up and tested moves to Fortinet, Palo Alto Networks or Sophos
- [Zscaler Implementation UAE](${BASE}/services/cybersecurity/zscaler): Zscaler Internet Access and Private Access setup, VPN replacement and support
- [Cortex and SOC Services UAE](${BASE}/services/cybersecurity/cortex-soc): Cortex XDR, XSIAM and Cortex Cloud setup, alert tuning and response steps
- [Cybersecurity Advisory](${BASE}/cybersecurity-advisory): NESA compliance, Zero Trust advisory, privileged access management
- [Canada Cybersecurity Delivery Track Record](${BASE}/cybersecurity-advisory/track-record): Anonymized Palo Alto, Prisma Access/SASE, Panorama-to-Strata Cloud Manager, Prisma AIRS and IT/OT segmentation engagements for enterprise and government clients in Canada
- [Cybersecurity Knowledge Base](${BASE}/cybersecurity-advisory/knowledge-base): Vendor-current engineering guides on Palo Alto, Fortinet, Zero Trust, SASE and security automation
- [Cloud Services](${BASE}/services/cloud): Cloud migration, Microsoft 365, Google Workspace, hybrid email
- [Infrastructure Services](${BASE}/services/infrastructure): Data centre management, virtualization, hardware procurement
- [ELV & Physical Security](${BASE}/services/elv): CCTV, access control, automatic gate barriers, audio/video intercom, public address systems

## Software Products
- [Products](${BASE}/products): Software products built in-house by IP Care Technologies
- [CrewForce360](${BASE}/products/crewforce360): Field workforce operations platform with GPS-verified attendance
- [DocPilot](${BASE}/products/docpilot): Document and compliance platform tracking gate pass, vehicle, machinery, employee and company document expiry

## Other sections
- [Industries](${BASE}/industries): Sector-specific IT solutions
- [Digital Solutions](${BASE}/services/digital-solutions): Web, software and AI development services
- [Delivery Portfolio](${BASE}/portfolio): Unified project proof across enterprise facilities, ELV, CCTV, access control, structured cabling and infrastructure
- [Case Studies](${BASE}/case-studies): Index of every IP Care case study — enterprise ICT and ELV delivery, major-event IT, and cybersecurity incident response
- [IT Equipment Rental](${BASE}/rental): Short and long-term rental of laptops, servers, networking, and AV equipment
- [Event IT](${BASE}/event-it): On-site IT support and equipment for events
- [Partners](${BASE}/partners): The technology brands IP Care works with and the work done with each
- [Blog](${BASE}/blog): IT and cybersecurity articles
- [About](${BASE}/about) | [Careers](${BASE}/careers) | [Contact](${BASE}/contact)

## Cornerstone Articles
- [FortiNAC: What Network Access Control Does, and What to Validate First](${BASE}/blog/fortinac-network-access-control-uae): How FortiNAC discovers and controls wired devices, and why to test switch enforcement first
- [FortiPAM and FortiIdentity Cloud: Controlling Who Administers Your Network](${BASE}/blog/fortipam-fortiidentity-cloud-privileged-access): MFA, named accounts, approved and recorded privileged sessions
- [FortiNDR: What Network Detection Sees, and What It Cannot](${BASE}/blog/fortindr-network-detection-and-response-guide): Mirror design, baselines and blind spots for passive network detection
- [FortiAnalyzer: Central Logging That Becomes Your Evidence](${BASE}/blog/fortianalyzer-central-logging-guide): Sizing, time sync, alert ownership and SIEM forwarding
- [NESA Compliance in 90 Days: What Actually Moves the Needle](${BASE}/blog/nesa-compliance-90-days): Practical roadmap for UAE NESA/IAS compliance
- [NESA vs ISO 27001: Where They Overlap, Where They Don't, and Which to Do First](${BASE}/blog/nesa-vs-iso-27001): Comparing the two compliance frameworks for UAE organizations
- [Inside a NESA Audit: A 5-Day Walkthrough of What Actually Happens](${BASE}/blog/inside-a-nesa-audit): What to expect during a NESA compliance audit
- [Zero Trust in 2026: A Practical Enterprise Roadmap](${BASE}/blog/zero-trust-practical-guide): Implementing Zero Trust architecture for enterprises
- [Building Banking-Regulation-Compliant Cloud on Azure UAE North: A Working Architecture](${BASE}/blog/cb-ibr-cloud-azure-uae-north): Data residency and PDPL-aligned Azure architecture for UAE financial services
- [Choosing a Managed IT Provider in the UAE: 7 Questions to Ask](${BASE}/blog/choosing-managed-it-provider-uae): Evaluation criteria for selecting a managed IT partner
- [Converged Security: Why ELV and Cyber Should Be One Team](${BASE}/blog/elv-converged-security): The case for unifying physical and cybersecurity teams

## Cybersecurity Engineering Guides (Knowledge Base)
- [Prisma Access HA Design Patterns at Scale](${BASE}/cybersecurity-advisory/knowledge-base/prisma-access-ha-design-patterns): Resilient Prisma Access design — redundant service connections, mobile-user failover and routing symmetry
- [Zero Trust Network Access vs. VPN: When to Migrate](${BASE}/cybersecurity-advisory/knowledge-base/ztna-vs-vpn-when-to-migrate): A decision framework for moving from remote-access VPN to ZTNA
- [Check Point R81.20 → R82 Upgrade Playbook](${BASE}/cybersecurity-advisory/knowledge-base/check-point-r82-upgrade-playbook): Low-risk method for upgrading Check Point management and gateways
- [Designing a Multi-Vendor SASE Strategy](${BASE}/cybersecurity-advisory/knowledge-base/multi-vendor-sase-strategy): Single-vendor vs best-of-breed SASE, boundaries and integration debt
- [Reducing MTTR with SOAR: 6 Proven Patterns](${BASE}/cybersecurity-advisory/knowledge-base/reducing-mttr-with-soar): Six SOAR patterns that measurably cut mean time to respond

## Optional
- [Cybersecurity Advisory Services](${BASE}/cybersecurity-advisory): Zero Trust, SASE, and cloud security advisory offerings
- [Canada Delivery Track Record](${BASE}/cybersecurity-advisory/track-record): Proof of Palo Alto and Prisma Access delivery for regulated enterprise and government in Canada (anonymized)
- [Delivery Portfolio](${BASE}/portfolio): Enterprise facility, ELV and infrastructure delivery proof
- [Case Studies Index](${BASE}/case-studies): All case studies in one place, across delivery, events and cybersecurity
- [Session Hijacking Incident Response Case Study](${BASE}/services/cybersecurity/incident-response/case-study-session-theft): How infostealer malware stole a live browser session and bypassed both password and MFA, and how IP Care investigated, rebuilt and hardened the endpoint
- [Event IT Portfolio](${BASE}/event-it/portfolio): Case studies from major events (FIFA, NBA, UFC, EuroLeague, international finance summit)
- [International Finance Summit Case Study](${BASE}/event-it/finance-summit-abu-dhabi-2026): Event network and Fortinet security platform for a major international finance summit in Abu Dhabi, 2026, on a temporary event campus (anonymised)
- [FortiNAC at a Finance Summit Case Study](${BASE}/event-it/fortinac-network-access-control-event-case-study): Network access control for a temporary finance summit campus: a redundant FortiNAC-F pair, switch validation first, wired scope only. (anonymised)
- [FortiPAM at a Finance Summit Case Study](${BASE}/event-it/fortipam-privileged-access-event-case-study): Named administrator accounts, brokered and recorded privileged sessions and a tested break-glass path for a temporary finance summit network. (anonymised)
- [FortiNDR at a Finance Summit Case Study](${BASE}/event-it/fortindr-network-detection-event-case-study): A virtual FortiNDR Cloud sensor on mirrored core traffic, a baseline before the live days and honest coverage limits. (anonymised)
- [FortiAnalyzer at a Finance Summit Case Study](${BASE}/event-it/fortianalyzer-event-logging-case-study): One central record of the Fortinet platform: alerts to the helpdesk, a SIEM feed to the event owner and a post-event report from the full archive. (anonymised)
- [Rental Categories](${BASE}/rental): Laptops, tablets, networking, CCTV, servers and bundle packages
- [Careers](${BASE}/careers): Open roles at IP Care Technologies

## Full reference
- [llms-full.txt](${BASE}/llms-full.txt): Every service with its FAQs, rental items with rates, event IT record, case studies and article summaries in one file

## Sitemap
${BASE}/sitemap.xml
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
