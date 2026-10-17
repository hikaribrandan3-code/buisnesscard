# Local QA — 2026-10-17

- Browser checks: 320×568, 390×844, 900×800, 1440×1000.
- No horizontal overflow or clipped contact/card text at checked widths.
- Desktop is landscape with profile/contact column and service/CTA column. Mobile remains stacked.
- Portrait loaded and inspected visually. Explicit image dimensions reserve layout space.
- Contact URLs inspected: WhatsApp +543513668122, email, supplied Instagram URL, LinkedIn, phone.
- Portfolio, #content anchor and both store demo URLs checked against supplied destinations. Portfolio HTML contains #content.
- External HTTPS links use new tabs with noopener noreferrer.
- Store dialog opens, Escape closes, focus returns to trigger.
- Save Contact clicked: Hikari.vcf downloaded successfully.
- Final vCard address fields, CRLF and 75-byte line folding validated.
- No external font, JS or CSS dependency. Two optimized responsive WebP portraits.
- Screenshots saved under ignored qa/ directory.

Limits: native WhatsApp/email handoff and iOS/Android Contacts import require a physical device. No Lighthouse score or real-network speed claim. No public canonical/absolute social-image URL until hosting is selected. FoodSpot Mobile currently serves MenuTap content. Instagram/LinkedIn account ownership and authentication were not tested. No push or deployment.

## Localization and marks — 2026-10-17

- `/` renders English copy; `/es/` renders Spanish copy and declares `lang="es-AR"`.
- Language controls link directly to `/` and `/es/` and show the active locale.
- Portfolio and content destination switch to matching verified portfolio language paths.
- WhatsApp CTA messages follow selected language; vCard download path works from both route depths.
- Store dialog copy changes language and both demo URLs stay as provided.
- WhatsApp, Instagram and LinkedIn top actions use inline brand marks with no external icon/font request; Instagram uses a brand gradient, LinkedIn the blue square mark. Email and contact-save retain standard symbols.
- Contact labels remain readable at the 320px viewport; no text clipping or horizontal overflow.

- Follow-up polish: all five contact actions share identical 52px white circular holders and 24px marks; brand colors stay inside the WhatsApp, Instagram and LinkedIn logos. Instagram no longer has a gradient bubble.

## Montaj affiliate credit — 2026-10-17

- Compact footer credit uses the supplied `montaj.ag/r/builtbyhikari` referral URL with `rel="sponsored noopener noreferrer"`.
- English and Spanish labels identify the affiliate relationship and state that Hikari may earn a commission.
- Kept as a footer line; no additional service card.
- Follow-up polish: added Montaj’s own multicolor icon beside a teal wordmark and a small affiliate badge; kept the disclosure as a quiet second line. Logo loads locally on both language routes. Existing Hikari Studio label and H-star footer mark remain in place.
