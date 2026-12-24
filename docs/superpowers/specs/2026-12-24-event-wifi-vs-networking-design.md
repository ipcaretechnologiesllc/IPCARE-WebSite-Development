# Event WiFi and Networking rental pages: who owns what

Date: 2026-12-24. Approved by the user in chat ("Yes, build it").

## Problem

`/rental/event-wifi` listed 6 access points, a gateway and a firewall as products while its text sold a
managed service. `/rental/networking` had no access points at all. Visitors could not tell the pages
apart. `/event-it/event-wifi` was a third page on the same subject, and Google did not index it
("Crawled - currently not indexed", last crawl 2026-11-02).

## Decision

- **Networking = every device.** One headed group per type, access points first.
- **Event WiFi = the finished service**, sold as packages by event type. No device cards, no prices.
- **`/event-it/event-wifi` merges into `/rental/event-wifi`.**

| User decision | Answer |
|---|---|
| Packages | Corporate meetings, exhibitions and stands, conferences and summits, arena sports, outdoor concerts and festivals, national and public celebrations |
| Price | Quote only, no figures |
| Engineer during the event | Optional extra for corporate meetings and exhibitions; included in the four large types |
| Internet where a venue has none | 4G/5G routers, point-to-point wireless, temporary Etisalat/du line. No Starlink |
| 4G/5G router as a device page | No, only inside a WiFi package |

## Address changes (308, one hop each)

- `/rental/event-wifi/<device>` -> `/rental/networking/<device>` for the 8 devices
- `/event-it/event-wifi` -> `/rental/event-wifi`
- `/rental/event-wifi/meraki-mr57` (old) now goes to `/rental/networking`, since it was an access point

## Content rules

- Figures come only from the published case studies: UFC about 90 access points, Coldplay about 220,
  UAE National Day about 180. The finance summit stays anonymised: no figures, venue or organiser.
- The two small packages show no proof line until there is a published project to point to.
- The dropped FAQ "180 to 260 APs for a 20,000-seat arena" is not carried over: it conflicts with the
  published UFC figure.

## Search impact to watch

- "access point rental" and the Ruckus queries should move to Networking and the R770 page.
- "event wifi rental uae / dubai" stay the target of the Event WiFi page; its title and H1 do not change.
- Baseline, UAE, 2026-11-24 to 12-21: event-wifi 512 impressions at 27.9; networking 32 at 64.3.

## Checks

Production build passes, pages stay static, every old address redirects in one hop, no internal link
points at an old address, both pages reviewed at phone and desktop width.
