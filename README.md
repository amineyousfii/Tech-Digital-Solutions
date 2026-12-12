# Tech Digital Solutions

![The Tech Digital Solutions home page on a desktop screen: the headline "Websites and brands for startups and small businesses" over a photo of two people planning at a whiteboard](.github/screenshot.jpg)

The website of Tech Digital Solutions, a small web, branding and marketing studio in Lisbon for startups and small businesses. It's in English and European Portuguese.

**Live site:** https://tech-digital-solution.netlify.app/

## Features

- **Two languages.** English and European Portuguese, with an EN/PT switch in the header that opens the same page in the other language at the same place.
- **Pages.** Home, pricing (three plans with a comparison table), work (six projects), FAQ, privacy policy and a 404 page, each in both languages.
- **Motion.** The hero's team photos turn over tile by tile, each section slides over the one before, headings rise in line by line, and scrolling is smooth. The slideshow and the client quotes have pause buttons.
- **Chat assistant.** Answers questions about the services, plans, prices and timelines, and can read an attached image. It runs on Cloudflare Workers AI, through the proxy in `worker/`.
- **Contact form.** Checks each field, can pre-select a plan, and sends messages through Web3Forms.
- **Privacy.** No cookies, no tracking, and nothing stored in the visitor's browser. Fonts and animation libraries are served from the site itself.
- **Works for everyone.** Responsive from 320px phones to wide screens, usable with the keyboard, with visible focus and labelled controls.

## Built with

- HTML, CSS and JavaScript, with no framework and no build step
- [GSAP](https://gsap.com) 3.15.1 (ScrollTrigger, SplitText) and [Lenis](https://github.com/darkroomengineering/lenis) 1.3.27
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) for the chat
- [Web3Forms](https://web3forms.com) for the contact form
- [Netlify](https://www.netlify.com) for hosting

## Project structure

```
index.html, pricing.html, work.html, faq.html, privacy.html, 404.html
pt/            Portuguese pages, built from the English ones (don't edit by hand)
css/           tokens.css (colours, sizes, spacing), then base, site, sections and one file per page
js/            site, motion, hero, quotes, contact, chat and faq scripts
js/vendor/     GSAP and Lenis
images/        photos and project screenshots
assets/        favicon and the social preview pictures
fonts/         Schibsted Grotesk
translate/     the Portuguese texts (pt.json) and the script that builds pt/
worker/        the chat proxy (Cloudflare Worker) and its tests
_redirects     Netlify redirects and the Portuguese 404 page
DESIGN.md      the design system: colours, type, components, motion and content rules
```

## Run it locally

The site is static, so any local web server works. With Python:

```
python -m http.server 8000
```

Then open http://localhost:8000.

On a local copy the chat says the assistant is unavailable, because the chat proxy only accepts requests from the live site. The contact form sends real messages, so don't test it with made-up ones.

## Change a text

1. Edit the English page.
2. Add or change the Portuguese version of that text in `translate/pt.json`.
3. Rebuild the Portuguese pages (needs Node.js 18 or later):

   ```
   node translate/build.mjs
   ```

   If a text has no translation yet, the script lists it and writes nothing, so the two languages stay in step.

4. Commit the English page, `pt.json` and `pt/` together.

## Chat assistant

Setup, cost and settings are in [worker/README.md](worker/README.md). To run the proxy's tests:

```
node --test worker/
```

## Deploying

Netlify publishes the repository root on every push to `main`. The chat proxy is deployed separately, from the `worker/` folder, with `npx wrangler deploy`.

## Credits

- Hero photos by Vitaly Gariev and team photo by Redmind Studio, from [Unsplash](https://unsplash.com)
- [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk) font (SIL Open Font License, see `fonts/OFL.txt`)
- [Lucide](https://lucide.dev) icons
- GSAP (GSAP Standard License) and Lenis (MIT License), with their license headers kept in `js/vendor/`
