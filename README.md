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
The existing Collab/Colaboraciones card links to /garage/, now a form-only page for car or motorcycle features. It asks for name, Instagram handle, vehicle, availability, and one photo. The site's game and Reels copies are not included; the creator's original videos are unchanged.

Run `npm run dev` and open `http://127.0.0.1:4173/`. Preview does not send email. `npm test` runs the handler tests with a mocked provider.

The serverless endpoint uses a fixed recipient, `hikaristudioai@gmail.com`, with the photo attached. Before enabling live email on Vercel, configure server-only `GARAGE_RESEND_API_KEY`, `GARAGE_FROM` on a verified sending domain, and `GARAGE_ALLOWED_ORIGIN` (exact origin, no trailing slash), and set a deployment-side POST rate limit for `/api/garage-submission`. Verify a real review submission and receipt before launch. No credentials are included.
