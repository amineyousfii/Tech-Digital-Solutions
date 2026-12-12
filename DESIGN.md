# Tech Digital Solutions: design system

The rules every page follows. Values live in `css/tokens.css`; pages use the token names, never raw values. Updated 12 December 2026.

**Who it's for:** founders and owners of startups and small businesses, mostly in and around Lisbon, buying their first proper website, brand or marketing setup on a small budget.
**Feeling:** clear, capable, approachable. A small studio you can talk to, not a faceless agency.
**The one memorable thing:** the home hero, where full-width team photos turn over tile by tile like a wall of azulejos behind the headline. Everything around it stays quiet.

## Color

Light theme only. Dark "ink" is used for the home hero (over its photos), the client quotes on the home page, the contact band and the footer that continues it, not as a site-wide dark mode.

| Token | Value | Role |
|---|---|---|
| `--color-ink` | `#13203B` | Headings, body text, dark sections. Deep azulejo navy instead of black. |
| `--color-text-muted` | `#55607A` | Secondary text, captions, hints. 6.3:1 on white, 5.8:1 on tile. |
| `--color-paper` | `#FFFFFF` | Page background, cards on tile sections, the form card on ink. |
| `--color-tile` | `#F2F5FC` | Alternate section background (glazed-tile white). |
| `--color-line` | `#DCE2EE` | Dividers and card borders. |
| `--color-line-strong` | `#8792AB` | Input and secondary-button borders. 3.1:1, meets the non-text contrast rule. |
| `--color-cobalt` | `#2952E3` | **Primary.** Buttons, links, focus ring, current page in the menu, current FAQ topic. 6.2:1 on white. A deeper, accessible version of the old `#4070F4`. |
| `--color-cobalt-deep` | `#18329C` | The background of every button on hover and while pressed, with white text. 10.6:1 on white. |
| `--color-cobalt-soft` | `#E4EBFD` | Tags, the recommended column in the comparison table. |
| `--color-tram` | `#FFC43D` | **Accent**, Lisbon tram yellow. Fills only: the "Recommended" badge, the button on ink, the focus ring on ink, the ticks and progress line in the hero, the progress line under the client quotes, icons in the contact band. Never text on a light background. |
| `--color-success` | `#0E7450` | The "Message sent" confirmation. 5.1:1 on its soft background. |
| `--color-error` | `#C0322B` | Form errors and a message that didn't send. 4.8:1 on its soft background. |
| `--color-warning` | `#9A6200` | Placeholder text (see Content). 5.1:1 on white, 4.7:1 on tile. |

On ink: text `#FFFFFF`, muted `#AEB8CF` (8.1:1), links `#9DB4FF` (8:1), dividers `#1C2B4B`. Placeholders on ink are tram yellow.

Retired: `#5350C4` (second blue), the many one-off greys, gradients.

## Typography

One family: **Schibsted Grotesk** (variable 400–900, served from `fonts/` rather than Google Fonts, under the SIL Open Font License in `fonts/OFL.txt`), with `Segoe UI, system-ui, sans-serif` as fallback. Sturdy news-grotesk shapes: friendly at body size, firm and confident when heavy at display size. Replaces Montserrat.

| Token | Size | Line height | Weight | Use |
|---|---|---|---|---|
| `--fs-2xl` | 40 → 64px (fluid) | 1.02 | 800, tracking -0.035em | Page headline (h1), one per page |
| `--fs-xl` | 32 → 46px | 1.1 | 800, tracking -0.02em | Section headings (h2), plan prices |
| `--fs-quote` | 24 → 34px | 1.25 | 500, tracking -0.015em | Client quotes only |
| `--fs-lg` | 22 → 26px | 1.25 | 700 | Card and block titles: plan names, project names, FAQ topic headings |
| `--fs-md` | 20px | 1.5 | 400 / 700 | Lead paragraphs (400), questions in the FAQ lists (700) |
| `--fs-base` | 17px | 1.6 | 400 | Body text, buttons (500), inputs |
| `--fs-sm` | 14px | 1.45 | 400/500 | Captions, hints, labels, tags, table plan labels, placeholders |

- Sentence case everywhere: headings, buttons, nav, labels. No all-caps labels, no `text-transform`.
- Body lines max about 65–70 characters (`--measure`, 50ch). `ch` is the width of a zero, which is wider than this font's average letter, so 65ch would allow about 87 characters.
- Prices and counts use `font-variant-numeric: tabular-nums`.
- Headings are left aligned. Center only short, single-purpose blocks.
- Heading levels never skip. When a card sits right under the page's h1 (plan cards on the pricing page, projects on the Work page) its title is an h2 at card-title size; under a section h2 it is an h3.

## Spacing and layout

- 4px base scale: `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 24 · `-6` 32 · `-7` 48 · `-8` 64 · `-9` 96 · `-10` 128.
- Section padding `--section-y`: 64px on phones up to 128px on wide screens. The first section of an inner page (`.page-intro`) has less space on top.
- Content width `--container` 1200px, side gutter `--gutter` 20–32px.
- Breakpoints, mobile first: **600px** (37.5rem, plan cards lay out side by side inside), **768px** (48rem, two-column grids, the comparison table becomes a table), **1024px** (64rem, inline navigation, asymmetric splits, sticky side columns).
- Desktop splits: 7/5 for section heads, 5/7 for the client quotes and the contact band, 4/8 for the home FAQ, 3/9 for the FAQ page. One column under 768px.
- Header height 64px, 72px from 1024px. Anchors and sticky elements sit below it (`--header-h`).
- Sections alternate white and tile white; the contact band and footer are ink and always come last. The client quotes are the one ink band in the middle of the home page.

## Shape and depth

- Radius by hierarchy: `--radius-sm` 8px (buttons, inputs, tags, tiles), `--radius-md` 14px (cards, screenshots, the comparison table), `--radius-lg` 24px (the form card, the chat panel), `--radius-full` (badges, the chat button, back to top).
- Two shadows only: `--shadow-lift` for the scrolled header, the chat button and back to top; `--shadow-shot` under project screenshots and the open chat panel. Cards use a 1px `--color-line` border, not a shadow.
- No glassmorphism, no gradient washes.

## Components

- **Buttons**: 48px tall (40px small), radius sm, weight 500, sentence case, label says what happens ("Get a quote", "Choose Advanced", "Ask about support").
  - Primary: cobalt fill, white text. One per view.
  - Secondary: white fill, ink text, line-strong border.
  - Quiet: cobalt text, no box, underline on hover. Used for "See all…" links and "On this page" links (with a down arrow).
  - On ink: tram fill, ink text. A second button on ink (the hero) is a white outline: no fill, white text, 60% white border.
  - Hover and pressed: every button with a box turns cobalt-deep with white text, whatever its colour before. That includes the menu links in the header, the menu button, the pause buttons and the buttons in the chat. Never a lighter blue. Quiet buttons have no box, so only their text turns cobalt-deep.
  - Disabled: line fill, muted text, no pointer.
  - Focus (all): 3px cobalt outline, 3px offset; on ink the outline is tram.
- **Links** in text: cobalt, underlined (1px, offset 0.2em); hover 2px underline. Links to other sites open in a new tab, show the external-link icon and say "(opens in a new tab)" to screen readers.
- **Inputs**: visible label above (14px, 500), 48px field, line-strong border, radius sm, hint below in muted, the same chevron on every browser for selects. Error: 2px error border and a message under the field saying how to fix it. A field never stretches because its neighbour shows an error.
- **Contact band**: last section of every page. Ink, intro and contact details on the left, the form on a white card (`.on-paper`) on the right. A message that didn't send shows an error notice with the email address; a sent form is replaced by "Message sent". Links with `data-plan` / `data-need`, or `?plan=` / `?need=` in the address, fill in the plan and need menus.
- **Cards**: paper on tile (or tile on paper), 1px line border, radius md, 32px padding. Cards in a row may differ in size and content.
- **Plan cards**: name, one-line description, price, usual time, what's included, one button. The recommended plan has a 2px cobalt border, the badge and the only primary button. Desktop: three side by side with every part lined up across cards (subgrid). 600–1023px: price on the left, list on the right.
- **Comparison table** (pricing): from 768px a real table with the plan names sticky under the header and the recommended column tinted cobalt-soft; under 768px each row becomes a short list with the plan name beside each value. ARIA table roles keep it a table for screen readers in both layouts.
- **Project cards**: screenshot in a browser frame, type tag, name, one sentence, and a live link only when the site is online. Two per row from 768px. The home page shows two (Roby and TravelX), the Work page all six.
- **Client quotes** (home, between the work and the process): an ink band with one large quote at a time, then the client's name and what they do. A row of the three clients under it chooses the quote: a line that fills with tram yellow while their quote is on show, a round portrait, their name and what they do. Portraits share one blue-toned black and white (a luminosity blend over grey-blue), so different backgrounds never clash; the one on show is bright, the others are dimmed. `--zoom` and `--face` on each image bring the faces to the same size. On phones the row shows only the photos, because the name is right above them. The pause button sits beside them. All quotes share one space as tall as the longest, so the page never jumps; keep each under about 250 characters. Only real quotes, with the client's permission for the name. No star ratings unless they come from a real source. The three on show (Sarah Martinez, Alex Carter, David Nguyen) are word for word from the previous site, at the owner's request; keep them apart from the projects in Our work, which they don't mention.
- **Questions**: native `details` / `summary` with a plus that turns into a minus, so they work with the keyboard and without JavaScript. On the FAQ page, topic links with question counts: a 2×2 grid on phones, one row on tablets, a sticky list beside the questions on desktop that marks the topic you're reading. A link like `faq.html#hosting` opens that question.
- **Section head**: heading on the left, a short intro and at most one link on the right; stacked on phones.
- **Navigation**: sticky white header, logo left, links right (About, Services, Work, Pricing, FAQ; the logo goes home), one primary "Get a quote" button, then the language switch. The current page is cobalt (`aria-current="page"`). Below 1024px a 44×44 menu button opens a full-height panel with large links, the quote button, email and phone; the rest of the page is inert while it's open.
- **Language switch** (header, every page): one link with two halves, EN and PT. The frame and letters are cobalt, the filled cobalt half is the language on screen, and the other half turns cobalt-deep on hover, like the buttons. The whole thing is one 80×44px target (80×40 beside the desktop buttons), so a tap anywhere changes the language. On phones and tablets it sits beside the menu button. It opens the same page in the other language at the section being read, and keeps a chosen plan (`?plan=`). Works without JavaScript, and remembers nothing in the browser.
- **Back to top** (every page): a round cobalt button with a white arrow, 48px, bottom left, level with the chat button and matching it (cobalt-deep on hover). On desktop it appears after the first screen; on smaller screens, where it sits over the text, only while scrolling up or near the end of the page. It goes away while the phone menu or the full-screen chat is open.
- **Footer**: ink, continuing the contact band. Pages, contact details, copyright year. Add a column of social links only once the profiles exist.
- **Chat**: a labelled cobalt button bottom right (icon only on phones) opens a panel above it, full screen on phones. The note under the title says an AI answers and can make mistakes and points to the form for exact quotes.
- **Badge**: tram fill, ink text, radius full, 14px. "Recommended" only.
- **Tag**: cobalt-soft fill, cobalt-deep text, radius sm, 14px. What kind of thing this is.

## Imagery and icons

- **Icons:** Lucide only (inline SVG, 1.75 stroke, 20–24px, `currentColor`). Replaces Font Awesome, Material Symbols and Ionicons.
- **Screenshots:** real project screenshots in a simple browser frame, cropped to 16:9 from the top. Export as WebP, 1600px wide max, under 200 KB, with `width`, `height` and alt text that says what's on screen; lazy-load below the fold. A screenshot must not show another company's brand as if it were the client.
- **Hero photos:** the home hero shows four team photos full width, behind the text: planning at a whiteboard (`images/hero-planning.webp`), two colleagues at a laptop (`hero-laptop.webp`), a team around a screen (`hero-screen.webp`) and a team celebrating (`hero-celebrate.webp`). One series by Vitaly Gariev on Unsplash (free Unsplash License, no credit required), so the office and people match from photo to photo. Exported as 1920 × 1080 WebP, about 70 KB each. A navy layer (ink at 82%, at least 84% under the text column on wide screens, lighter on the right) keeps every line of text at 4.5:1 or more on any part of any photo. The About section shows one more stock photo, at the owner's request: two men and a woman around a laptop (`images/about-team.webp`, Redmind Studio on Unsplash, 1000 × 1500 WebP, 69 KB). Everywhere else, show real project screenshots rather than stock photos. Alt text says what the photo shows and never suggests the people are our team.
- **Client photos:** `images/client-sarah.webp`, `client-alex.webp` and `client-david.webp`, 320 × 320 WebP, cropped from the previous site's testimonial photos. For a new quote use a photo the client sent, or a crop of their project; never a stock portrait, which would present a stranger as the client.
- **Tile motif:** square SVG patterns in cobalt on tile white, built from the logo's 45° bars and classic azulejo corner circles. Used on the 404 page and in the support icons (the three services use plain Lucide icons on cobalt tiles: monitor-smartphone, palette, trending-up); in the hero they live on as the tiles the photos turn over in. Never as a full-page wallpaper.
- **Logo:** the three-bar mark plus live text "Tech Digital Solutions". The mark is an inline SVG redraw of the original logo.
- **Social preview:** `assets/og-image.jpg`, 1200×630, under 300 KB, shared by every page. It shows the logo, the hero headline and "Plans from 299€" on white, with a wall of tiles and screenshots cropped by the right edge. The Portuguese pages use `og-image-pt.jpg`. The source of both is `assets/og-image.html` (`?pt` for Portuguese); edit that and render it again rather than editing the JPEG. Keep text inside the left 640px and 60px from the top and bottom, because some networks crop the edges.

## Motion

- Three scripts: `js/hero.js` (the home slideshow), `js/quotes.js` (the client quotes) and `js/motion.js` (every page: smooth scrolling and entrances). The libraries are GSAP 3.15.1 with ScrollTrigger and SplitText, and Lenis 1.3.27, all served from `js/vendor/`, not a CDN, so no outside company sees visits.
- The biggest moment is the hero photo slideshow. On load the first photo turns over out of the navy background, tile by tile. Then a new photo turns over every 6 seconds as a wave of square tiles across the whole hero (about 180px each, 3 to 8 across), and the photo on show drifts slowly back from a slight zoom.
- **Smooth scrolling (Lenis):** the mouse wheel, and links to a part of the same page (1.3s). Touch screens keep their own scrolling. It steps aside while the phone menu or the full-screen chat is open, and inside the chat.
- **From one section to the next:** the new section slides over the last one like a sheet of paper. Its top edge rises into rounded corners (24–48px) and lies flat again once it lands, while the text it covers lags behind and fades. The text never lags further than the empty space under it, so the last line stays readable. Only the text moves, not the section, so links to a section still land in the right place. On the FAQ page the text stays put, because the topic links jump to places inside it.
- **Back to top** glides for 1.2 to 2.2 seconds, longer on longer pages.
- **Entrances** play once, when a part comes into view, and each one fits what it shows:
  - Headings: the lines rise out of a mask, one after the other.
  - Services: the icon tile turns over like the hero tiles, then the icon draws itself.
  - Projects: the browser window unrolls from its top bar.
  - Process: each number turns into place and the dashed line runs on to the next.
  - Client quotes: for each client in turn the line draws itself, the portrait opens and the name slides in.
  - About: the photo opens from the bottom up. 404: the tiles turn over around the missing one.
  - Other text, cards and table rows: a short rise or fade.
- **On desktop** the hero photo and the team photo move a little slower than the page. **Questions** open and close smoothly.
- **Keep still:** the header, the footer, the text of the Privacy page, and anything else that would loop. Nothing is pinned and scrolling is never blocked.
- **Nothing may stay hidden.** Waiting parts are only transparent, so screen readers, the Tab key and find-on-page still reach them; keyboard focus, the end of the page and printing show them at once. If a library doesn't load, the page is complete and still. First-screen text waits for the scripts at most 1.2s.
- The slideshow shows pictures, never the message: the headline, text and buttons on top rise in once on load, then stay still. It has a pause button (which also stops the zoom), names at the foot of the hero with a progress line (Plan, Design, Build, Launch, following the process steps; the current one in bold with a tram yellow line) and swipe anywhere on the hero on touch screens. It stops while the pointer is on the names, while keyboard focus is on them, when the hero is off screen and when the tab is hidden. Screen readers hear the new photo only when someone changes it. Without JavaScript it shows the first photo; without GSAP the names still switch photos, with no autoplay. On phones the names leave room on the right for the round chat button.
- **Client quotes** change on their own every 8 seconds: the old quote fades, the new one rises line by line, and the portrait of that client lights up. They wait while the mouse moves over the quote or the clients, while keyboard focus is on the clients, when the section is off screen and when the tab is hidden. Pause button, clients and swipe as in the hero; screen readers hear a new quote only when someone changes it. Without JavaScript all quotes show, one under the other.
- **Animations play for every visitor**, at the owner's request, also when the system asks for reduced motion (`prefers-reduced-motion: reduce`, which is also what Windows reports when "Animation effects" is off). Each page's `<head>` adds `force-motion` to `<html>`, which the styles and scripts check. To respect the system setting again, remove that line from the six pages and `style-guide.html`, then rebuild the Portuguese pages: the hero and the quotes then fade instead of turning tiles, and smooth scrolling, the sheets and the entrances are off. The pause buttons on the slideshow and the quotes work either way.

## Content

- Never invent testimonials, client logos, numbers, results or prices. Anything the owner still has to supply is written as `[placeholder: what's needed]` with the `.placeholder` class, so it is easy to find and visibly unfinished.
- Two languages: English, and European Portuguese (pt-PT, never Brazilian) with the formal "you" ("o seu site", third person, without writing "você"). Prefer wording that doesn't assume the reader is a man or a woman: "para que os clientes encontrem a sua empresa", not "para que o encontrem". The plans are Básico, Avançado and Premium. The client quotes are translations of the English ones.
- Write from the visitor's side, in plain words. Each page ends with the same form; its heading changes to fit the page ("Want a website like these?", "Still have a question?").

## Pages and files

| Page | Sections between the header and the contact band | Page CSS |
|---|---|---|
| `index.html` | Hero over full-width team photos, about, services with support after launch, our work (two projects), client quotes, how we work, plans, questions | `home.css` |
| `pricing.html` | Plans and prices, comparison table, support after launch, payment questions | `pricing.css` |
| `work.html` | Our work: six project cards | `work.css` |
| `faq.html` | Questions and answers, with topics beside them | `faq.css` |
| `privacy.html` | Privacy policy: the short version in a tinted box (beside the full text on desktop), then the full policy. Linked from every footer, under the contact form and in the chat panel. Update it whenever a service is added, such as analytics, a map or a video | `privacy.css` |
| `404.html` | Page not found: two buttons, page links, the tile wall with one tile missing. Every link starts with `/`, because Netlify shows this page at whatever address was typed | `not-found.css` |

**Portuguese pages** live in `pt/`, one for each page above, and are built, never edited by hand: `translate/build.mjs` copies the English page and puts in the texts from `translate/pt.json` (English on the left, Portuguese on the right). After changing a text on an English page:

1. Change its line in `translate/pt.json` (add, edit or remove it).
2. Run `node translate/build.mjs` from the repository root. If a text has no translation it lists it and writes nothing, so the two languages can't drift apart.
3. Commit the English page, `pt.json` and `pt/` together.

The few texts the scripts write themselves have both languages side by side: `say("Close menu", "Fechar menu")`, defined in `site.js`.

`_redirects` (Netlify) sends a wrong address under `/pt/` to the Portuguese 404 page, and old addresses (`/redesign/…`, `/FAQ.html`) to the pages that replaced them.

Stylesheets load in this order: `tokens.css` → `base.css` (reset, type, buttons, fields, cards, plan cards, tiles, browser frame) → `site.css` (header, menu, footer, chat) → `sections.css` (anything used on more than one page) → the page file. A rule moves to `sections.css` as soon as a second page needs it.

For search engines: each page has a canonical link to its launched address and `hreflang` links to both languages (English is the default), the home page has the business details (`application/ld+json`), and `sitemap.xml` and `robots.txt` list the pages. Like `404.html`, these only work from the site root.

Scripts: `site.js` (header, menu, language switch, back to top, footer year), `contact.js` (form checks, sending, pre-select), `chat.js` (chat through the Cloudflare worker), `hero.js` and `quotes.js` (home only), `faq.js` (FAQ only), `motion.js` (every page).

Photos: hero by Vitaly Gariev and about by Redmind Studio, both from Unsplash (Unsplash License). Font: Schibsted Grotesk (SIL Open Font License, `fonts/OFL.txt`). GSAP and Lenis are served from `js/vendor/` with their license headers.

## Don't

Purple-to-blue gradients, glass cards, text on photos without the navy layer, carousels for key messages (the hero slideshow carries photos only; the client quotes are the one exception, with a pause button), all-caps eyebrows above every heading, `01 / 02 / 03` numbering unless the content is a real sequence (the process steps are), `→` appended to button text, invented testimonials, client logos, numbers or results.
