# Cybersecurity: one menu, two pages, and a firewall service page

Date: 2026-12-24. Status: **waiting for the user's review.** Nothing is built.

## Problem

- Two pages cover cybersecurity. `/cybersecurity-advisory` is in the top menu as "Cyber Advisory".
  `/services/cybersecurity`, which holds the services customers buy, sits inside the Services menu.
  Visitors, and the user, cannot tell which one to open.
- Customers ask IP Care for firewall work, but there is no firewall service page.
  `/services/cybersecurity` and `/services/cybersecurity/dubai` never use the word "firewall".
- The site says IP Care works with Check Point. The user wants that removed.

**Goal:** more UAE cybersecurity enquiries.

## User decisions

| Question | Answer |
|---|---|
| Cybersecurity work customers asked for in the last 12 months | Firewall or network jobs, and ongoing protection. Advice, audit and compliance was not picked |
| Can IP Care deliver advisory projects in the UAE? | Yes, both named advisers are active |
| Main goal | More UAE enquiries |
| Top menu | One "Cybersecurity" menu, services and advisory side by side |
| Firewall brands really delivered | Fortinet FortiGate, Palo Alto Networks, Sophos |
| "100M+" or "100K+" users protected | 100K+ |
| Check Point | Remove |

## Decision: keep both pages, do not merge

Search Console, 2026-09-22 to 12-21:

| | Advisory | Services |
|---|---|---|
| Impressions | 1,341 | 326 |
| Average position | 24.8 | 56.5 |
| Clicks | 0 | 0 |

- They barely compete: 19 reported searches show both pages, and about 8% of their wording matches.
- Redirecting Advisory would risk "zero trust dubai" (13.1) and "zero trust uae" (16.5). It is also
  the parent of 17 pages.
- **No web address in this section changes**, so the two pages need no redirects.

Rejected: a menu-only change (does not cover firewall work) and a full merge (ranking risk for one page fewer).

## Part 1. Facts to correct

**Users protected.** `app/cybersecurity-advisory/AdvisoryClient.jsx:138`: "100M+ users" becomes "100K+ users".

**Check Point.** Remove every claim that IP Care sells, partners with or is certified for Check Point:

| File | Change |
|---|---|
| `lib/partners-data.js`, `app/partners/PartnerDetail.jsx`, `app/partners/page.js` | Remove the partner entry, its detail block and the name in both descriptions |
| `lib/cyber-advisory-data.js` | Remove the platform card (line 17) |
| `app/cybersecurity-advisory/page.js` | Remove from the description and the schema offer list |
| `app/cybersecurity-advisory/AdvisoryFaq.jsx` | Remove from the platforms answer |
| `app/cybersecurity-advisory/sase/page.js` | Remove from the description and overview; delete the Harmony SASE FAQ and the outdated comment |
| `app/HomeClient.js:822`, `app/about/AboutClient.jsx:801` | Remove from the vendor lists |
| `app/cybersecurity-advisory/AdvisoryClient.jsx:630` | Remove the "Check Point" filter button from the Advisory page |
| `app/cybersecurity-advisory/knowledge-base/page.js`, `app/llms.txt/route.js:35` | The Knowledge Base title and descriptions say "Palo Alto, Fortinet" instead |
| `lib/about-data.js:4` | "formed with Palo Alto and Check Point partnerships" becomes "formed with a Palo Alto partnership" |

**Check Point guides** (technical articles, not partner claims):

| Guide | Decision | Why |
|---|---|---|
| R81.20 to R82 upgrade playbook | Keep. Replace the "for your Check Point estate" call to action with a link to the firewall page | 28 clicks and 4,394 impressions in 90 days, the most of any cybersecurity page |
| CloudGuard CNAPP | Keep. Its call to action is already general | A neutral guide with no claim about IP Care |
| Harmony SASE in the UAE | Retire: 308 to `/cybersecurity-advisory/sase` | It sells a rollout by "our Check Point team" |

**Mentions that stay,** because they are not claims about IP Care:
- the "Check Point" filter inside the Knowledge Base, which two guides still use
- the `llms.txt` line for the R82 guide (line 72)
- the migration tool text (`cyber-advisory-data.js:88`), which describes an external tool
- the XSOAR answer (`security-automation/page.js:61`), which lists products XSOAR connects to
- the existing R82 redirect in `next.config.js`

Cost: Check Point searches gave the Advisory page 26 impressions and no clicks in 90 days.

## Part 2. One "Cybersecurity" menu

`components/site/Header.jsx`:

- The top item "Cyber Advisory" becomes **"Cybersecurity"** and links to `/services/cybersecurity`.
- It is highlighted on `/services/cybersecurity/*` and `/cybersecurity-advisory/*`. "Services" is no
  longer highlighted on the cybersecurity pages.
- The `NAV_GRADIENTS` entry moves to the new link.

Desktop panel, two columns:

| Protect my business (Services) | Plan and design (Advisory) |
|---|---|
| Firewall Services | Zero Trust Architecture |
| Endpoint Protection | SASE Transformation |
| Email Security & DLP | Cloud Security |
| Microsoft Entra ID | Executive Advisory |
| Privileged Access Management | Security Automation |
| Incident Response | Knowledge Base |
| Security Assessment | Delivery Track Record |
| Compliance, NESA Compliance | |
| Dubai, Abu Dhabi | |

- Each column heading links to its main page, with one line under it saying who it is for.
- Toronto is left out: it is noindexed on the .ae site.
- The Services menu keeps its Cybersecurity heading and short text, without the list under it, so the
  same links do not appear in two menus.
- Phone menu: Firewall, Endpoint, Incident Response, NESA, Dubai, Abu Dhabi, Advisory, Zero Trust, SASE.

`components/site/Footer.jsx`: add "Cybersecurity Advisory" after "Cybersecurity". The menu panels are
not in the HTML Google reads, so without this the Advisory page would lose its site-wide link.

## Part 3. "Which one do you need?" on both pages

New server component `components/site/CyberChooser.jsx`, passed into the two page templates as a prop
so it adds no browser code. It sits directly under the hero.

- **Advisory page:** the existing block "Looking for cyber security services in Dubai or Abu Dhabi?"
  moves up from above the FAQ. Its heading and three links stay word for word, because the page
  already ranks 21.8 for "cyber security services in dubai". A firewall link is added.
- **Services page:** a new short block. "Protect what you run today" stays on the page; "Plan what to
  build next" goes to Advisory.

Titles, H1s and web addresses stay the same on both pages.

## Part 4. New page: `/services/cybersecurity/firewall`

A `firewall` entry under `cybersecurity.subpages` in `lib/services-data.js`, using the existing template.

- **Title:** Firewall Services UAE: Fortinet, Palo Alto, Sophos | IP Care
- **H1:** Firewall Services in the UAE
- **Covers:** supply and sizing, installation and configuration, migration from an older firewall,
  rule clean-up, site-to-site and remote VPN, high availability, ongoing support.
- **Brands:** one short section each for Fortinet, Palo Alto Networks and Sophos.
- **Proof:** Yas Driving Academy (FortiGate supplied, installed and configured) and UFC 333 (four
  networks, each behind its own FortiGate). Both are already published.
- **FAQs:** what affects the price, which brand suits which size of business, how long a migration
  takes and whether there is downtime, support for a firewall bought elsewhere, buying or renting.
- **Call to action:** quote, WhatsApp and call, as on the other service pages.
- **Images:** one hero and one section image in the current service-page style, shown to the user
  before publishing.

**Content rules**
- Quote only, no prices.
- No partner status or certification for Sophos: the site has no record of either.
- No published Palo Alto or Sophos firewall project exists, so the page does not imply one.
- No project counts, response times or guarantees that are not already on the site.
- The Abu Dhabi finance summit is not named, linked or pictured as firewall proof (NDA).

**Links to the page:** a feature card on `/services/cybersecurity`; a link in the overview text of the
Dubai and Abu Dhabi cybersecurity pages (their related-services row is already full); the Network Security card on `/services/managed-it/network-management`; the
Fortinet and Palo Alto blocks on `/partners`; one line on `/rental/networking` for customers who want a
permanent firewall.

**Also update:** `UAE_ONLY_SERVICE_SUBPAGES` in `lib/seo-region.js`, `SERVICE_DATES` and `HUB_DATES` in
`app/sitemap.js`, and `app/llms.txt/route.js`. `npm run build` regenerates the menu data and icon map.

### Search demand: real, but size unknown

- Google suggests these to UAE users: "firewall installation dubai", "fortinet firewall dubai",
  "fortinet support dubai", "fortinet partner dubai", "sophos uae support", "sophos partner uae",
  "firewall price in uae".
- IP Care already shows for "fortigate firewall in dubai" (18 impressions, position 72.6) and "fortinet
  firewall in dubai" (6 impressions, 34.8), but with a rental page.
- **Monthly search numbers are not available**: the Ahrefs plan does not include them.
- The case for the page rests mainly on customers already asking for this work.

## Build order

Three separate commits, so each can be undone alone, released together:

1. Facts: 100K+, Check Point, Harmony SASE redirect.
2. Menu, footer link and the "Which one do you need?" block.
3. Firewall page and the links to it.

Skills during the build: `brand` and `humanizer` for copy, `ui-ux-pro-max` for the menu, `schema` and
`ai-seo` for the firewall page, `code-review` and `verify` before finishing.

## Checks before release

- `npm run build` passes and pages stay static (`○` or `●`).
- First Load JS does not grow noticeably on normal pages.
- A search of the built pages finds Check Point only in the places Part 1 keeps, and no "100M+".
- The Harmony SASE address redirects in one hop, and no internal link points at it.
- Menu checked with mouse and on a phone, at 375, 1024 and 1440 px wide; the right item is
  highlighted on both sections.
- The footer Advisory link and both blocks are in the page HTML.
- The firewall page's FAQ markup matches the visible questions.

## Release and measuring

Commit and push only after the user approves. After the deploy: purge Cloudflare, check each page twice,
send the changed addresses to IndexNow, request indexing for the firewall page.

Add these to `docs/seo/weekly-rank-watchlist.md`, with the first comparison three weeks after release:

| Page | Baseline (2026-09-22 to 12-21) | Watch |
|---|---|---|
| `/cybersecurity-advisory` | 1,341 impressions, 24.8 | **Must hold:** "zero trust dubai" 13.1, "zero trust uae" 16.5, "cyber security services in dubai" 21.8 |
| `/services/cybersecurity` | 326 impressions, 56.5 | Should rise, as it gains the top-menu link |
| `/services/cybersecurity/firewall` | New | Indexed; "fortigate firewall in dubai", "fortinet firewall in dubai", "firewall installation dubai" |
| `check-point-r82-upgrade-playbook` | 28 clicks, 7.2 | **Must hold** |

Enquiries matter most. Baseline since 2026-10-05: 3 phone or WhatsApp clicks from the
`/services/cybersecurity` pages and none from the Advisory pages.

If "zero trust dubai" falls by 5 or more places, point the top menu item back to the Advisory page first.

## Not included

- Merging or rewriting the five advisory sub-pages. Three (cloud security, executive advisory, security
  automation) are not in Google's index and need their own decision.
- Separate firewall pages per brand or city. Consider them only if the main page earns impressions.
- `.ca` code, homepage sections other than the vendor list, and prices.
