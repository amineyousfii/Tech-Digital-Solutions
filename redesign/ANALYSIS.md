# Redesign: analysis and plan

Audit of https://tech-digital-solution.netlify.app, seen rendered at 375, 768, 1280 and 1440px and with the keyboard, plus a read of the code. The design rules that answer these problems are in `DESIGN.md`; the visual version is `style-guide.html`.

## 1. What's wrong today

### Must fix: these cost visitors or hide what the business does

| # | Where | Problem | Fix |
|---|---|---|---|
| 1 | Hero carousel | Three rotating slides ("Empowering Creativity…", "Collaboration That Drives Success", "Innovative Solutions…") never say what you sell or who it's for. Visible "Slide 01/02/03" labels. Title is 18px on desktop, 13px on phones, low contrast over photos. Only button is "Learn More", which goes to About. | One static hero: headline says what and for whom, a line with the price and timeline, two buttons ("Get a quote", "See plans and prices"). |
| 2 | Navigation | Pricing hides inside a "Services" dropdown and FAQ inside "Projects". Phone menu hides both. Menu button is 19×22px. Phone header is 142px tall. | Flat nav: Services, Work, Pricing, About, FAQ, plus a "Get a quote" button. 64px phone header, 44×44 menu button. |
| 3 | Whole site, phones | Body text is 13.2px (root font-size 55%). | 17px body text at every width. |
| 4 | Projects, footer | 5 of 6 project links are `#`; footer links (our terms, careers, booking guide, cancellation policy, blog, gallery, offers…) go nowhere and are left over from a travel template; social icons are `#`. | Only real links. Remove the rest. |
| 5 | Testimonials | Five five-star reviews with stock-style names and photos. If they aren't real clients, they hurt trust and can break consumer-protection rules. | Remove until you have real quotes with permission. Use real project details as proof instead. |
| 6 | Contact | Placeholder-looking fax number; fields with placeholder text only (no labels); no visible success or error; Gmail address; on phones the inputs touch the screen edge and the chat button covers "Send". | Labelled fields, clear error and success states, no fax, chat button moved clear of the form. |
| 7 | Accessibility | Four `h1`s and slide `h2`s before them; white focus ring invisible on the white header; empty `alt` on the About image and all project images; scroll animations ignore reduced motion. | One `h1` per page, ordered headings, cobalt focus ring, real `alt` text, motion off for reduced-motion users. |
| 8 | Speed | Images folder is 5.4 MB: team.jpg 1.5 MB, img6.webp 955 KB used as a small avatar, desk.jpg 894 KB. A preloader blocks the page. Three icon libraries, Swiper, typed.js and emoji-mart load on every visit. | WebP under 200 KB each, no preloader, one icon set as inline SVG, no carousel library. |

### Should fix: these make the site look generic, inconsistent or unfinished

| # | Where | Problem | Fix |
|---|---|---|---|
| 9 | Colors | Two blues that clash (`#4070F4`, `#5350C4`) and many one-off greys. `#4070F4` with white text is 4.3:1, just under the accessibility minimum. | One cobalt `#2952E3` (6.2:1) for all actions, navy ink for text, tram yellow as a rare accent. |
| 10 | Type | Montserrat only, sizes picked case by case, lowercase headings ("our services") and `text-transform: capitalize` paragraphs. | Schibsted Grotesk with a six-step scale, sentence case. |
| 11 | Services | Six identical cards with generic icons and vague copy ("Visually stunning and user-centric designs…"). No link to prices. About 1,800px of scrolling on phones. | Three groups (Build, Brand, Grow) with concrete deliverables, each linking to pricing. |
| 12 | Projects | Screenshots labelled "Link", no names, no explanation of what was done. One is a personal "Amine Yousfi Front End Developer" portfolio, which clashes with the agency "we". | Named projects with type, what we did, and a live link, in a browser frame. |
| 13 | Imagery | Stock photos (desk, team, "modern agency") show nothing about your work. | Real screenshots and, for About, a real photo of the people behind the studio. |
| 14 | Inner pages | `pricing.html` and `FAQ.html` have no header, footer or navigation, only a back link. All three "Get Started" buttons go to the same contact anchor and forget the plan. | Same header and footer on every page; "Choose Advanced" opens the contact form with Advanced already selected. |
| 15 | Basics | No meta description, no social preview image, no favicon. | Add all three to every page. |

### Nice to have

16. A Portuguese version: most buyers in Lisbon will search in Portuguese.
17. Short case-study pages for the best two or three projects.
18. Self-hosted fonts (no request to Google; slightly faster).
19. LocalBusiness structured data so Google shows address, phone and hours.

## 2. Design direction and why

- **Keep the blue, fix it.** Blue is already the brand. A deeper cobalt passes contrast with white text and ties to Lisbon's azulejo tiles. The second blue goes.
- **Add one warm accent with a reason.** Tram yellow, the color of Lisbon's trams, used only as a fill (the "Recommended" badge, the button on dark sections). It gives the site warmth and a local identity without turning into decoration.
- **Navy ink, not black.** Softer on the eye, matches the cobalt, looks deliberate.
- **Schibsted Grotesk instead of Montserrat.** Montserrat is wide and generic at small sizes. Schibsted Grotesk reads comfortably at 17px and looks firm and confident when heavy at headline size. One family keeps the site calm.
- **The tile wall is the signature.** Square patterns from the logo's 45° bars, azulejo corners and the calçada wave, mixed with real project screenshots. It says "Lisbon" and "we make real things" in one picture, and it's the only bold element on the page.
- **Proof over claims.** Real projects, real prices, real timelines from your plans. Nothing invented.

## 3. New sitemap

```
Home  /redesign/
├── Services      (section on Home)
├── Work          /redesign/work.html       all projects
├── Pricing       /redesign/pricing.html    plans, comparison, maintenance
├── About         (section on Home)
├── FAQ           /redesign/faq.html        grouped questions
└── Contact       /redesign/contact.html    form (plan pre-selected), direct details
```

Header on every page: Services · Work · Pricing · About · FAQ · [Get a quote]. Footer on every page with the same links plus contact details.

## 4. User flow

Main path: a founder lands from Google or a referral and wants to know "can they do this, what does it cost, can I trust them".

```
Home hero ──(what, for whom, from 299€)──► Services ──► Work (proof) ──► Pricing preview
   │                                                                     │
   └──[Get a quote]────────────────────────────────────────────────┐     ├──[See all plans]──► Pricing page
                                                                   ▼     ▼
                                                    Contact form (plan pre-selected) ──► "Message sent" + what happens next
Side doors: FAQ page or chat assistant ──► Contact
```

- "Get a quote" is in the header on desktop and in the hero and menu on phones, so it's never more than one tap away.
- Choosing a plan carries it into the form (`contact.html?plan=advanced`).
- After sending: a confirmation that says what happens next and when.

## 5. Home page, section by section

| # | Section | Content | Why |
|---|---|---|---|
| 1 | Header | Logo, Services, Work, Pricing, About, FAQ, "Get a quote". Sticky; gets a border and shadow once you scroll. | Money pages one click away. |
| 2 | Hero | Headline (what + who), one-sentence intro, "Get a quote" + "See plans and prices", three facts with checkmarks (from 299€, 5–7 days, edit it yourself), tile wall. | Answers "what is this" in five seconds. |
| 3 | Services | Three groups. **Build:** business sites, online shops, redesigns, WordPress with an editing guide. **Brand:** logo, colors and type, brand kit. **Grow:** SEO setup, social media setup, ads and marketing plan. A line for maintenance and support. Each links to pricing. | Concrete deliverables instead of six vague cards. |
| 4 | Selected work | Three projects, alternating image/text: name, type tag, what we did, live link. [placeholders until you confirm details] | Proof you can do it. |
| 5 | How we work | 1 Talk about your goals · 2 Plan and quote · 3 Design and build · 4 Launch and hand over. Timelines per plan. | Lowers the fear of the unknown; numbered because it is a real sequence. |
| 6 | Plans | Basic 299€, Advanced 499€ (Recommended), Premium 999€ with key inclusions and timelines, "Compare all plans" link. | Price is the first question small businesses have. |
| 7 | About | Who is behind the studio, why small businesses, based in Lisbon. Real photo. [placeholder] | People buy from people. |
| 8 | Testimonials | Hidden until real, permitted quotes exist. [placeholder] | No invented proof. |
| 9 | FAQ | Five most-asked questions in an accordion, link to the full FAQ. | Handles objections before contact. |
| 10 | Final call to action | Dark ink band: "Tell us about your project" + yellow "Get a quote" + email/phone. | One clear last step. |
| 11 | Footer | Links, contact details, real social profiles, © year. | Finishes the page honestly. |

## 6. Key inner pages

- **Pricing:** three plan cards, a full comparison table (what's in each plan, revisions, timelines), maintenance and support, what changes the price, payment questions, final call to action. Each "Choose …" button opens Contact with that plan selected.
- **Work:** every real project as a card (screenshot, name, type, what we did, live link). Short case studies later for the best ones.
- **FAQ:** questions grouped by topic (Getting started, Prices and payment, Websites and WordPress, After launch) in accessible `<details>` accordions.
- **Contact:** form (name, email, what you need, plan, budget, message), direct email and phone, "what happens next" in three steps, success and error states.

## 7. Responsive approach

- Mobile first. One column under 768px; asymmetric two-column splits from 1024px.
- Phone header 64px with a 44×44 menu button opening a full-height panel (Esc closes it, focus stays inside, page behind doesn't scroll).
- Buttons stack full width on phones; every tap target at least 44×44.
- The tile wall becomes a 3×2 strip under the hero text on phones.
- No horizontal scrolling at 320px; checked at 375, 768, 1280 and 1440.

## 8. What I need from you (placeholders until then)

1. The six projects: which are real client work, the name, what you did, the year and a live link.
2. Real testimonials with permission, or none.
3. A real photo for About, and the name(s) to show.
4. How fast you reply to messages (for the confirmation text).
5. Real social profile links.
6. Maintenance plan prices, payment terms (deposit?), and the languages you work in.
