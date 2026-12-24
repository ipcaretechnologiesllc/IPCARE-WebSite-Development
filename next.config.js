const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['mongodb'],
  webpack(config, { dev }) {
    if (dev) {
      // Reduce CPU/memory from file watching
      config.watchOptions = {
        poll: 2000, // check every 2 seconds
        aggregateTimeout: 300, // wait before rebuilding
        ignored: ['**/node_modules'],
      };
    }
    return config;
  },
  onDemandEntries: {
    maxInactiveAge: 10000,
    pagesBufferLength: 2,
  },
  async headers() {
    // Long-lived cache for static media. Next.js serves files in /public with
    // `Cache-Control: public, max-age=0`, which tells Cloudflare NOT to hold them
    // at the edge — so every cache miss re-fetches the image from origin, making
    // the hero and other images load slowly/inconsistently. These explicit headers
    // let Cloudflare (and browsers) cache the assets for 30 days.
    // NOTE: filenames are stable (not fingerprinted) — purge the Cloudflare cache
    // after replacing an image with the same name.
    const STATIC_MEDIA_CACHE = [
      { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
    ];
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; upgrade-insecure-requests" },
          // NOTE: the site-wide Access-Control-* headers were removed here. They applied
          // `Access-Control-Allow-Origin: *` to EVERY response (HTML pages included), which
          // let any third-party site read this origin's responses from a visitor's browser.
          // Nothing on the site needs cross-origin reads: the forms are same-origin, and
          // same-origin requests never consult CORS. The API route sets its own headers
          // from an explicit allowlist — see app/api/[[...path]]/route.js `corsHeaders()`.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // RFC 8288 Link header so agents can find the machine-readable entry points from the
      // homepage response alone.
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value: [
              '</llms.txt>; rel="describedby"; type="text/plain"',
              '</index.md>; rel="alternate"; type="text/markdown"',
              '</sitemap.xml>; rel="sitemap"; type="application/xml"',
              '</.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"',
            ].join(", "),
          },
          { key: "Vary", value: "Accept" },
        ],
      },
      { source: "/images/:path*", headers: STATIC_MEDIA_CACHE },
      { source: "/events/:path*", headers: STATIC_MEDIA_CACHE },
      // Image files only. Next.js matches `source` case-insensitively, so "/Rental/:path*"
      // also hit every /rental page and told browsers to keep its HTML for 30 days, which a
      // Cloudflare purge cannot undo (fixed 2026-12-24). Check for this before adding a folder
      // here that shares its name with a route.
      { source: "/Rental/:file(.+\\.(?:webp|avif|jpg|jpeg|png|gif|svg))", headers: STATIC_MEDIA_CACHE },
      { source: "/Video/:path*",  headers: STATIC_MEDIA_CACHE },
      { source: "/icons/:path*",  headers: STATIC_MEDIA_CACHE },
    ];
  },
  // Content negotiation: `Accept: text/markdown` on the homepage gets the Markdown summary.
  // Browsers send text/html first and never match this. The page itself stays static.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/',
          has: [{ type: 'header', key: 'accept', value: '(?:.*,)?\\s*text/markdown.*' }],
          destination: '/index.md',
        },
      ],
    };
  },
  // Permanent redirects for legacy PHP URLs from the previous website.
  // 301 preserves SEO equity from any external backlinks / search index entries.
  async redirects() {
    return [
      // ─── Canonical domain strategy ────────────────────────────────────────
      // www.ipcare.ae is the single canonical host for the UAE site.
      // Non-www ipcare.ae and legacy ipcares.com both 308 to www.ipcare.ae.
      // This keeps canonical tags, sitemap, and redirect all pointing the
      // same direction so Google never has to resolve a mismatch.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'ipcare.ae' }],
        destination: 'https://www.ipcare.ae/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'ipcares.com' }],
        destination: 'https://www.ipcare.ae/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.ipcares.com' }],
        destination: 'https://www.ipcare.ae/:path*',
        permanent: true,
      },
      // www.ipcare.ca is the single canonical host for the Canada site.
      // Non-www ipcare.ca 308s to www.ipcare.ca. This mirrors a redirect that's
      // also configured at the Vercel domain level, but is duplicated here so
      // the canonical/sitemap/hreflang strategy in app/layout.js, app/sitemap.js,
      // app/robots.js, and app/llms.txt/route.js is backed by a real 308 even if
      // a request ever reaches this app directly for the apex host.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'ipcare.ca' }],
        destination: 'https://www.ipcare.ca/:path*',
        permanent: true,
      },

      // Office / location pages → unified Contact page (which has both Abu Dhabi + Toronto offices)
      { source: '/office-location.php', destination: '/contact', permanent: true },
      { source: '/office-locations.php', destination: '/contact', permanent: true },
      { source: '/locations.php', destination: '/contact', permanent: true },
      { source: '/location.php', destination: '/contact', permanent: true },
      { source: '/contact-us.php', destination: '/contact', permanent: true },
      { source: '/contact.php', destination: '/contact', permanent: true },
      { source: '/request-consultation.php', destination: '/contact', permanent: true },

      // Other common legacy PHP URLs
      { source: '/index.php', destination: '/', permanent: true },
      { source: '/home.php', destination: '/', permanent: true },
      { source: '/about.php', destination: '/about', permanent: true },
      { source: '/about-us.php', destination: '/about', permanent: true },
      { source: '/services.php', destination: '/services', permanent: true },
      { source: '/our-services.php', destination: '/services', permanent: true },
      { source: '/managed-it.php', destination: '/services/managed-it', permanent: true },
      { source: '/managed-it-services.php', destination: '/services/managed-it', permanent: true },
      { source: '/cyber-security.php', destination: '/cybersecurity-advisory', permanent: true },
      { source: '/cybersecurity.php', destination: '/cybersecurity-advisory', permanent: true },
      { source: '/event-it.php', destination: '/event-it', permanent: true },
      { source: '/rental.php', destination: '/rental', permanent: true },
      { source: '/equipment-rental.php', destination: '/rental', permanent: true },
      { source: '/blog.php', destination: '/blog', permanent: true },
      { source: '/news.php', destination: '/blog', permanent: true },
      { source: '/access-control-system.php', destination: '/services/elv/access-control', permanent: true },
      { source: '/google-workspace.php', destination: '/services/email-solutions/google-workspace', permanent: true },
      { source: '/security-assessment.php', destination: '/services/cybersecurity/security-assessment', permanent: true },
      { source: '/blog', has: [{ type: 'query', key: 's' }], destination: '/blog', permanent: true },
      // Retired SearchAction used to advertise /blog?q={search_term_string} — the schema was
      // dropped (see app/layout.js) but Google still crawls the literal placeholder URL it
      // remembers, and it serves a live 200 (duplicate content, no redirect). Force it clean.
      { source: '/blog', has: [{ type: 'query', key: 'q' }], destination: '/blog', permanent: true },
      { source: '/careers.php', destination: '/careers', permanent: true },
      { source: '/career.php', destination: '/careers', permanent: true },
      { source: '/partners.php', destination: '/partners', permanent: true },
      { source: '/privacy.php', destination: '/privacy-policy', permanent: true },
      { source: '/privacy-policy.php', destination: '/privacy-policy', permanent: true },
      { source: '/terms.php', destination: '/terms', permanent: true },
      { source: '/terms-conditions.php', destination: '/terms', permanent: true },
      { source: '/terms-and-conditions.php', destination: '/terms', permanent: true },
      { source: '/company-overview.php', destination: '/about', permanent: true },
      { source: '/leadership-team.php', destination: '/about', permanent: true },
      { source: '/mission-vision.php', destination: '/about', permanent: true },
      { source: '/contact-form.php', destination: '/contact', permanent: true },

      // ─── IT Consulting ─────────────────────────────────────────────────
      { source: '/it-consulting.php', destination: '/services/it-consulting', permanent: true },
      { source: '/it-consultancy.php', destination: '/services/it-consulting', permanent: true },
      { source: '/technology-strategy.php', destination: '/services/it-consulting/technology-strategy', permanent: true },
      { source: '/it-assessment.php', destination: '/services/it-consulting/it-assessment', permanent: true },
      { source: '/digital-transformation.php', destination: '/services/it-consulting/digital-transformation', permanent: true },

      // ─── Infrastructure ────────────────────────────────────────────────
      { source: '/infrastructure.php', destination: '/services/infrastructure', permanent: true },
      { source: '/data-center-management.php', destination: '/services/infrastructure/data-centre-management', permanent: true },
      { source: '/data-centre-management.php', destination: '/services/infrastructure/data-centre-management', permanent: true },
      { source: '/data-center.php', destination: '/services/infrastructure/data-centre-management', permanent: true },
      { source: '/virtualization.php', destination: '/services/infrastructure/virtualization', permanent: true },
      { source: '/virtualization-solution.php', destination: '/services/infrastructure/virtualization', permanent: true },
      { source: '/hardware-procurement.php', destination: '/services/infrastructure/hardware-procurement', permanent: true },

      // ─── ELV / Physical Security ───────────────────────────────────────
      { source: '/elv.php', destination: '/services/elv', permanent: true },
      { source: '/elv-solutions.php', destination: '/services/elv', permanent: true },
      { source: '/cctv.php', destination: '/services/elv/cctv-systems', permanent: true },
      { source: '/cctv-systems.php', destination: '/services/elv/cctv-systems', permanent: true },
      { source: '/surveillance.php', destination: '/services/elv/cctv-systems', permanent: true },
      { source: '/surveillance-solutions.php', destination: '/services/elv/cctv-systems', permanent: true },
      { source: '/best-cctv-company-abudhabi.php', destination: '/services/elv/cctv-systems', permanent: true },
      { source: '/access-control.php', destination: '/services/elv/access-control', permanent: true },
      { source: '/access-control-systems.php', destination: '/services/elv/access-control', permanent: true },
      { source: '/gate-barriers.php', destination: '/services/elv/gate-barriers', permanent: true },
      { source: '/gate-barrier.php', destination: '/services/elv/gate-barriers', permanent: true },
      { source: '/automatic-gate-barrier-systems.php', destination: '/services/elv/gate-barriers', permanent: true },
      { source: '/public-address.php', destination: '/services/elv/public-address-systems', permanent: true },
      { source: '/public-address-systems.php', destination: '/services/elv/public-address-systems', permanent: true },
      { source: '/pa-systems.php', destination: '/services/elv/public-address-systems', permanent: true },
      { source: '/intercom.php', destination: '/services/elv/intercom-systems', permanent: true },
      { source: '/intercom-systems.php', destination: '/services/elv/intercom-systems', permanent: true },
      { source: '/video-intercom.php', destination: '/services/elv/intercom-systems', permanent: true },
      { source: '/structured-cabling.php', destination: '/services/elv/structured-cabling', permanent: true },

      // ─── Managed IT ────────────────────────────────────────────────────
      { source: '/managed-it-services-provider-uae.php', destination: '/services/managed-it', permanent: true },
      { source: '/network-management.php', destination: '/services/managed-it/network-management', permanent: true },
      { source: '/network-solutions.php', destination: '/services/managed-it/network-management', permanent: true },
      { source: '/server-management.php', destination: '/services/managed-it/server-management', permanent: true },
      { source: '/it-support.php', destination: '/services/managed-it/it-support-helpdesk', permanent: true },
      { source: '/it-support-help-desk.php', destination: '/services/managed-it/it-support-helpdesk', permanent: true },
      { source: '/it-support-helpdesk.php', destination: '/services/managed-it/it-support-helpdesk', permanent: true },
      { source: '/helpdesk.php', destination: '/services/managed-it/it-support-helpdesk', permanent: true },
      { source: '/sla.php', destination: '/services/managed-it/sla', permanent: true },
      { source: '/service-level-agreement.php', destination: '/services/managed-it/sla', permanent: true },
      { source: '/managed-it-abu-dhabi.php', destination: '/services/managed-it/abu-dhabi', permanent: true },

      // ─── Cloud ─────────────────────────────────────────────────────────
      { source: '/cloud.php', destination: '/services/cloud', permanent: true },
      { source: '/cloud-services.php', destination: '/services/cloud', permanent: true },
      { source: '/cloud-server-support.php', destination: '/services/cloud', permanent: true },
      { source: '/cloud-migration.php', destination: '/services/cloud/migration', permanent: true },
      { source: '/migration.php', destination: '/services/cloud/migration', permanent: true },
      { source: '/backup-recovery.php', destination: '/services/cloud/backup-recovery', permanent: true },
      { source: '/disaster-recovery.php', destination: '/services/cloud/backup-recovery', permanent: true },
      { source: '/microsoft-365.php', destination: '/services/cloud/microsoft-365', permanent: true },
      { source: '/cloud-mail.php', destination: '/services/email-solutions', permanent: true },
      { source: '/cloud-open-exchange.php', destination: '/services/email-solutions/hybrid', permanent: true },
      { source: '/modern-data-protection.php', destination: '/services/cloud/backup-recovery', permanent: true },

      // ─── Cybersecurity (service category) ──────────────────────────────
      { source: '/security-assessment.php', destination: '/services/cybersecurity/security-assessment', permanent: true },
      { source: '/vapt.php', destination: '/services/cybersecurity/security-assessment', permanent: true },
      { source: '/incident-response.php', destination: '/services/cybersecurity/incident-response', permanent: true },
      { source: '/compliance.php', destination: '/services/cybersecurity/compliance', permanent: true },
      { source: '/endpoint-protection.php', destination: '/services/cybersecurity/endpoint-protection', permanent: true },
      { source: '/pam.php', destination: '/services/cybersecurity/pam', permanent: true },
      { source: '/privileged-access.php', destination: '/services/cybersecurity/pam', permanent: true },
      { source: '/privileged-access-management.php', destination: '/services/cybersecurity/pam', permanent: true },
      { source: '/email-security.php', destination: '/services/cybersecurity/email-security', permanent: true },
      { source: '/email-security-email-data-loss-prevention.php', destination: '/services/cybersecurity/email-security', permanent: true },
      { source: '/microsoft-entra.php', destination: '/services/cybersecurity/microsoft-entra-id', permanent: true },
      { source: '/microsoft-entra-id.php', destination: '/services/cybersecurity/microsoft-entra-id', permanent: true },
      { source: '/azure-ad.php', destination: '/services/cybersecurity/microsoft-entra-id', permanent: true },
      { source: '/nesa-compliance.php', destination: '/services/cybersecurity/nesa-compliance', permanent: true },
      { source: '/nesa.php', destination: '/services/cybersecurity/nesa-compliance', permanent: true },
      { source: '/compliance-solutions.php', destination: '/services/cybersecurity/compliance', permanent: true },
      { source: '/services/cybersecurity-compliance', destination: '/services/cybersecurity/compliance', permanent: true },

      // ─── Cybersecurity Advisory (separate hub) ─────────────────────────
      // Short alias used in some marketing materials and email signatures.
      { source: '/cyber-advisory', destination: '/cybersecurity-advisory', permanent: true },
      { source: '/zero-trust.php', destination: '/cybersecurity-advisory/zero-trust', permanent: true },
      { source: '/sase.php', destination: '/cybersecurity-advisory/sase', permanent: true },
      { source: '/cloud-security.php', destination: '/cybersecurity-advisory/cloud-security', permanent: true },
      { source: '/security-automation.php', destination: '/cybersecurity-advisory/security-automation', permanent: true },
      { source: '/executive-advisory.php', destination: '/cybersecurity-advisory/executive-advisory', permanent: true },

      // ─── Email Solutions ───────────────────────────────────────────────
      // Microsoft 365 canonical is /services/cloud/microsoft-365.
      // The email-solutions copy is retired — 308 passes full SEO equity to the canonical.
      { source: '/services/email-solutions/microsoft-365', destination: '/services/cloud/microsoft-365', permanent: true },
      { source: '/email-solutions.php', destination: '/services/email-solutions', permanent: true },
      { source: '/google-workspace.php', destination: '/services/email-solutions/google-workspace', permanent: true },
      { source: '/gsuite.php', destination: '/services/email-solutions/google-workspace', permanent: true },
      { source: '/email-hosting.php', destination: '/services/email-solutions/email-hosting', permanent: true },
      { source: '/best-email-hosting-company-in-uae.php', destination: '/services/email-solutions/email-hosting', permanent: true },
      { source: '/hybrid-email.php', destination: '/services/email-solutions/hybrid', permanent: true },

      // ─── Rental ────────────────────────────────────────────────────────
      { source: '/laptop-rental.php', destination: '/rental/laptops-desktops', permanent: true },
      { source: '/laptops-rental.php', destination: '/rental/laptops-desktops', permanent: true },
      { source: '/desktop-rental.php', destination: '/rental/laptops-desktops', permanent: true },
      { source: '/macbook-rental.php', destination: '/rental/macbooks', permanent: true },
      { source: '/tablet-rental.php', destination: '/rental/tablets-ipads', permanent: true },
      { source: '/ipad-rental.php', destination: '/rental/tablets-ipads', permanent: true },
      { source: '/printer-rental.php', destination: '/rental/printers', permanent: true },
      { source: '/wifi-rental.php', destination: '/rental/event-wifi', permanent: true },
      { source: '/event-wifi.php', destination: '/rental/event-wifi', permanent: true },
      { source: '/event-wifi-and-cctv-rental.php', destination: '/rental/event-wifi', permanent: true },
      { source: '/networking-rental.php', destination: '/rental/networking', permanent: true },
      { source: '/cctv-rental.php', destination: '/rental/cctv', permanent: true },
      { source: '/server-rental.php', destination: '/rental/servers', permanent: true },
      { source: '/testing-equipment-rental.php', destination: '/rental/testing-equipment', permanent: true },
      { source: '/it-infrastructure-rental.php', destination: '/rental', permanent: true },

      // ─── No clean equivalent — route to nearest sensible hub ───────────
      { source: '/mobile-app-development.php', destination: '/services', permanent: true },
      { source: '/web-development.php', destination: '/services', permanent: true },
      { source: '/web-application-development.php', destination: '/services', permanent: true },
      { source: '/custom-websites.php', destination: '/services', permanent: true },
      { source: '/e-commerce-solutions.php', destination: '/services', permanent: true },
      { source: '/digital-marketing.php', destination: '/services', permanent: true },
      { source: '/sem.php', destination: '/services', permanent: true },
      { source: '/seo.php', destination: '/services', permanent: true },
      { source: '/telephony.php', destination: '/services/managed-it/network-management', permanent: true },
      { source: '/telephony-solutions.php', destination: '/services/managed-it/network-management', permanent: true },
      { source: '/cctv-service-provider-uae.php', destination: '/services/elv/cctv-systems', permanent: true },
      { source: '/structured-cabling-company-uae.php', destination: '/services/elv/structured-cabling', permanent: true },
      { source: '/audio-video-intercom-system.php', destination: '/services/elv/intercom-systems', permanent: true },

      // Internal slug correction — original case-study slug used "pedal" (cycling) before the
      // engagement was correctly identified as "padel" (the racquet sport). 308 preserves any
      // links that may have been shared with the old slug.
      { source: '/event-it/abu-dhabi-pedal-master', destination: '/event-it/abu-dhabi-padel-master', permanent: true },

      // Event slugs that exist in the portfolio data but have no dedicated subpage.
      // The two National Day editions consolidate into one page. Redirects catch
      // any external/cached links or old GSC-indexed URLs.
      { source: '/event-it/uae-national-day-48th',    destination: '/event-it/uae-national-day', permanent: true },
      { source: '/event-it/uae-national-day-49th',    destination: '/event-it/uae-national-day', permanent: true },
      { source: '/event-it/product-launch',            destination: '/event-it/portfolio',          permanent: true },
      { source: '/event-it/nba-global-games',         destination: '/event-it/nba-abu-dhabi-games', permanent: true },
      { source: '/event-it/ufc-fight-night.php',      destination: '/event-it/ufc-uae',             permanent: true },

      // Removed blog post — the CCTV cost guide was withdrawn following a positioning
      // change on Dubai physical-security scope. 308 prevents the URL from 404'ing
      // for any cached search or external link.
      { source: '/blog/cctv-installation-cost-dubai', destination: '/blog', permanent: true },

      // Dot-notation variant of the PAM URL (privileged.access.management vs privileged-access-management).
      // Must sit ABOVE the catch-all so the specific rule wins.
      { source: '/privileged.access.management.php', destination: '/services/cybersecurity/pam', permanent: true },

      // Dot-notation variant of the technology-strategy URL (technology.strategy vs technology-strategy).
      // Must sit ABOVE the catch-all so the specific rule wins.
      { source: '/technology.strategy.php', destination: '/services/it-consulting/technology-strategy', permanent: true },

      // Catch-all: any other .php URL → home (safety net so visitors never see a 404 on legacy links)
      { source: '/:slug(.+)\\.php', destination: '/', permanent: true },

      // ─── Rental product 404s (slugs crawled by Google but not in current data) ──
      { source: '/rental/testing-equipment/ekahau-sidekick-2', destination: '/rental/testing-equipment', permanent: true },
      { source: '/rental/testing-equipment/keysight-n9914b',   destination: '/rental/testing-equipment', permanent: true },
      { source: '/rental/testing-equipment/ixia-perfectstorm-40', destination: '/rental/testing-equipment', permanent: true },
      { source: '/rental/testing-equipment/fluke-dsx-8000',    destination: '/rental/testing-equipment', permanent: true },
      { source: '/rental/event-wifi/meraki-mr57',              destination: '/rental/networking',         permanent: true },
      { source: '/rental/cctv/axis-p5676-le',                  destination: '/rental/cctv',                permanent: true },
      { source: '/rental/cctv/milestone-xprotect',            destination: '/rental/cctv',                permanent: true },
      { source: '/rental/cctv/flir-fc-644-id',                destination: '/rental/cctv',                permanent: true },
      { source: '/rental/printers/brother-hl-l3295cdw',        destination: '/rental/printers',            permanent: true },
      { source: '/rental/event-wifi/peplink-balance-two',      destination: '/rental/event-wifi',          permanent: true },
      { source: '/rental/cctv/hanwha-xno-c9083r',               destination: '/rental/cctv',                permanent: true },
      // 2026-11-16: dropped with the CCTV / printer lineup changes; Search Console still crawls them (404).
      { source: '/rental/cctv/dahua-nvr5864-4ks2',             destination: '/rental/cctv',                permanent: true },
      { source: '/rental/printers/canon-imagerunner-c5860i',   destination: '/rental/printers',            permanent: true },
      // 2026-12-24: every WiFi device moved to Networking; /rental/event-wifi now sells the service.
      { source: '/rental/event-wifi/aruba-ap-635-wifi6e',      destination: '/rental/networking/aruba-ap-635-wifi6e', permanent: true },
      { source: '/rental/event-wifi/unifi-u6-pro',             destination: '/rental/networking/unifi-u6-pro', permanent: true },
      { source: '/rental/event-wifi/unifi-uap-ac-pro',         destination: '/rental/networking/unifi-uap-ac-pro', permanent: true },
      { source: '/rental/event-wifi/ruckus-r770-wifi7',        destination: '/rental/networking/ruckus-r770-wifi7', permanent: true },
      { source: '/rental/event-wifi/unifi-e7',                 destination: '/rental/networking/unifi-e7', permanent: true },
      { source: '/rental/event-wifi/ubiquiti-udm-pro-max',     destination: '/rental/networking/ubiquiti-udm-pro-max', permanent: true },
      { source: '/rental/event-wifi/fortiap-441k',             destination: '/rental/networking/fortiap-441k', permanent: true },
      { source: '/rental/event-wifi/fortigate-200e',           destination: '/rental/networking/fortigate-200e', permanent: true },
      // ...and the Event IT page on the same subject (never indexed) was merged into it.
      { source: '/event-it/event-wifi',                        destination: '/rental/event-wifi', permanent: true },
      // Networking switches renamed 2026-10-14: the old slugs named models we never stocked.
      { source: '/rental/networking/aruba-cx-6300m-48g',       destination: '/rental/networking/aruba-1930-48g', permanent: true },
      { source: '/rental/networking/cisco-c9300-48',           destination: '/rental/networking/aruba-1930-24g', permanent: true },
      // 2026-10-27: this slug said Juniper EX4400 but the product is the Ubiquiti USW-24-PoE.
      { source: '/rental/networking/juniper-ex4400-24p',       destination: '/rental/networking/unifi-usw-24-poe', permanent: true },
      // 2026-10-27: this slug said Netgear M4350 but the product is the Ubiquiti USW-48-PoE.
      { source: '/rental/networking/netgear-m4350-48x4v',      destination: '/rental/networking/unifi-usw-48-poe', permanent: true },
      // FortiGate 100F withdrawn 2026-10-14; the 100D is the nearest firewall still in stock.
      { source: '/rental/networking/fortinet-fortigate-100f',  destination: '/rental/networking/fortigate-100d', permanent: true },
      // Palo Alto PA-440 withdrawn 2026-12-23; the FortiGate 40F is the small-site firewall now in stock.
      { source: '/rental/networking/palo-alto-pa-440',         destination: '/rental/networking/fortigate-40f', permanent: true },
      // Search Console showed this longer slug for the R82 playbook returning 404 (2026-10-22).
      { source: '/cybersecurity-advisory/knowledge-base/check-point-r81-20-to-r82-upgrade-playbook',
        destination: '/cybersecurity-advisory/knowledge-base/check-point-r82-upgrade-playbook', permanent: true },
      // Harmony SASE guide retired 2026-12-24: IP Care does not offer Check Point rollouts.
      { source: '/cybersecurity-advisory/knowledge-base/check-point-harmony-sase-uae',
        destination: '/cybersecurity-advisory/sase', permanent: true },

      // Malformed/artifact URLs (stray trailing "$"/"&", likely broken template links crawled from
      // an old page). No corresponding content — safety-net redirect to home.
      { source: '/$', destination: '/', permanent: true },
      { source: '/&', destination: '/', permanent: true },

      // ─── Legacy WordPress .html pages ────────────────────────────────────────
      // Specific destinations for pages that have a meaningful equivalent.
      { source: '/contact-2.html',           destination: '/contact', permanent: true },
      { source: '/shortcode-blog-post.html', destination: '/blog',    permanent: true },
      { source: '/blog-grid-3.html',         destination: '/blog',    permanent: true },
      { source: '/product-list.html',        destination: '/rental',  permanent: true },
      // Catch-all: index.html, index-2.html, Spanish spam pages, any other .html relic → home
      { source: '/:slug(.+)\\.html', destination: '/', permanent: true },

      // ─── WordPress author / category archive URLs ─────────────────────────────
      { source: '/author/:author', destination: '/about', permanent: true },
      { source: '/category/:cat',  destination: '/blog',  permanent: true },

      // ─── WordPress / WooCommerce functional pages ─────────────────────────────
      // These pages don't exist in the new site. Next.js serves its 404 page
      // (which carries noindex) — GSC then reports them as "Excluded by noindex".
      // 301s replace the noindex with a clean redirect to the nearest equivalent.
      { source: '/cart',           destination: '/contact', permanent: true },
      { source: '/cart/',          destination: '/contact', permanent: true },
      { source: '/my-account',     destination: '/contact', permanent: true },
      { source: '/my-account/',    destination: '/contact', permanent: true },
      { source: '/checkout',       destination: '/contact', permanent: true },
      { source: '/checkout/',      destination: '/contact', permanent: true },
      { source: '/shop',           destination: '/rental',  permanent: true },
      { source: '/shop/',          destination: '/rental',  permanent: true },
      { source: '/wp-login.php',   destination: '/',        permanent: true },
      { source: '/wp-admin',       destination: '/',        permanent: true },
      { source: '/wp-admin/:path*',destination: '/',        permanent: true },

      // Wrong URL prefix — Google indexed these with /services/ prefix
      { source: '/services/event-it/temporary-data-centres', destination: '/event-it/temporary-data-centres', permanent: true },
      { source: '/services/cybersecurity-advisory', destination: '/cybersecurity-advisory', permanent: true },
      { source: '/services/event-it/:path*', destination: '/event-it/:path*', permanent: true },
      { source: '/services/cybersecurity-advisory/:path*', destination: '/cybersecurity-advisory/:path*', permanent: true },
      { source: '/cdn-cgi/l/email-protection', destination: '/contact', permanent: true },

      // 2026-11-16: Dubai / Abu Dhabi pages merged into their category page. The four non-core
      // categories' were never indexed (33 impressions, 0 clicks Aug-Nov 2026); cloud, IT
      // consulting and email followed the same day (5 of 6 not indexed, 103 impressions, 0 clicks).
      // Managed IT, cybersecurity, ELV and infrastructure keep their city pages.
      { source: '/services/:category(web-development|software-development|ai-solutions|digital-marketing|cloud|it-consulting|email-solutions)/:city(dubai|abu-dhabi)',
        destination: '/services/:category', permanent: true },

      // Dead event slugs — redirect to portfolio
      { source: '/event-it/ufc-fight-night', destination: '/event-it/ufc-uae', permanent: true },
      { source: '/event-it/corporate-summit', destination: '/event-it/portfolio', permanent: true },
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
