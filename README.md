# Hikari · Business Card

Independent mobile-first NFC landing page with a landscape desktop layout and English `/` and Spanish `/es/` routes. Plain semantic HTML, CSS and JavaScript; no install or build required. Existing projects are untouched.

## Preview

Run `npm run dev` in this directory, then visit http://127.0.0.1:4173. Alternatively use `python3 -m http.server 4173 --bind 127.0.0.1`.

## Files

- `index.html`: profile, contact actions, service cards and store demo dialog.
- `styles.css`: responsive layout, focus, hover and reduced-motion handling.
- `app.js`: native dialog interaction and focus return.
- `hikari.vcf`: vCard 3.0, CRLF line endings.
- `assets/portrait-*.webp`: optimized supplied portrait at 240 and 480 pixels.
- `assets/social-portrait.jpg`: social sharing image.
- `favicon.svg`: original Hikari favicon.

## Destinations

The content card uses the verified `#content` section of the supplied portfolio. Instagram uses the explicit URL provided in the chat (`builtbyhikari.ai`), rather than the different handle in the pasted brief. Both store demos are presented by their actual page titles; selling modes are described separately because the checkout configuration of each demo has not been confirmed.

## Before public launch

No push or deployment has been performed. Once a final public URL is selected, set `og:url`, an absolute `og:image` and `twitter:image`, and a canonical link in `index.html`. The relative social-image path is a local-preview default. Verify the supplied FoodSpot Mobile destination: it currently serves MenuTap content. Test vCard import on a physical iPhone/Android and WhatsApp handoff on a phone before writing the final URL to NFC cards. Site accessibility and file downloading are checked in a desktop browser; native contact import requires device testing.

Deploy as a static site with this folder as the output directory and no build command, only when authorized.

The language selector changes the current page route; portfolio links follow the selected locale (`/` or `/es/`). The two supplied store demos are Spanish pages and keep their original URLs. FoodSpot Mobile also stays on its supplied URL; it has its own language selector.

The footer includes the Montaj affiliate referral URL and a disclosure in both languages.

The Montaj footer credit uses the supplied referral link, Montaj's colored icon, and an English/Spanish affiliate disclosure. Hikari Studio's H-star mark remains part of the page.

## Collab

The Collab/Colaboraciones card links to `/garage/`. The form composes a message to `hikaristudioai@gmail.com` with name, Instagram, vehicle, and availability. Visitors attach the photo in their email app and send it themselves. If they have no default email app, the page lets them copy the prepared message. The website does not transmit or store submitted data, and no email service or environment secrets are needed.

Run `npm run dev` and open `http://127.0.0.1:4173/`. Run `npm test` to verify recipient, subject, encoding, and character limits.


## Garage premium preview branch

Only `/garage/` and its separately named inquiry function change. The public homepage, portfolio link, existing store pages and contact card stay as they are on main.

- The mobile Garage separates creator features from business inquiries. The media are original frames from Watch Hikari's published [911](https://www.instagram.com/watchhikari/reel/DhG-AFgtU_c/), [Karmann Ghia](https://www.instagram.com/watchhikari/reel/DhGIIbQR9vY/) and [shop](https://www.instagram.com/watchhikari/reel/DhF-7cQRj7w/) edits. The 1.8M figure is rounded from 1,795,981 Instagram views in the 30-day window checked on 2026-12-19, not a live counter.
- Test with `npm test`. For direct delivery, use the one-time [send-only Gmail setup](ops/apps-script/README.md) and set its environment variables on Preview first. Without configuration the site displays a draft-email fallback, never a false success. No assets, OAuth tokens, or secrets should be uploaded by visitors to a public folder.
- Deploy the preview branch for review; do not merge into main until the owner approves and real inbox receipt is verified.
