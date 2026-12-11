// Builds the Portuguese pages (pt/*.html) from the English ones and translate/pt.json.
//
//   node redesign/translate/build.mjs          build the pages
//   node redesign/translate/build.mjs --list   only show the texts that have no translation yet
//
// Change an English page, add or change its text in pt.json, run this, then commit both.
// It stops without writing anything if a text has no translation, so the two versions can't drift apart.
//
// In pt.json the key is the English text. Links and bold text inside a sentence are written as <1>…</1>, <2>…</2>;
// keep the same numbers in the translation. "text @ class" translates it only inside an element with that class,
// for a word that needs two translations ("Plan" the step and "Plan" the price).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = ["index.html", "pricing.html", "work.html", "faq.html", "privacy.html", "404.html"];
const LIVE = "https://tech-digital-solution.netlify.app/";

const dictionaryFile = join(site, "translate", "pt.json");
const dictionary = existsSync(dictionaryFile) ? JSON.parse(readFileSync(dictionaryFile, "utf8")) : {};
const used = new Set();
const missing = new Map(); // text → where it was found

const SHARED_FILES = / href="([^"]*?)pt\/(?=(?:css|js|fonts|assets)\/)/g;
const INLINE = /^<\/?(a|strong|em|span|code|br|b|i)\b/i;
const VOID = /^<(br|img|input|link|meta|hr|path|circle|rect|line)\b|\/>$/i;
const collapse = (text) => text.replace(/\s+/g, " ").trim();
const className = (tag = "") => (tag.match(/\sclass="([^"]*)"/) || [, ""])[1].split(/\s+/);

function translate(text, around, where) {
  // Nothing to translate: numbers, prices, email addresses, phone numbers
  if (!/\p{L}{2,}/u.test(text.replace(/&\w+;|<\/?\d+>/g, "")) || /^\S+@\S+\.\w+$/.test(text)) return text;
  for (const name of around) {
    const key = `${text} @ ${name}`;
    if (key in dictionary) {
      used.add(key);
      return dictionary[key];
    }
  }
  if (text in dictionary) {
    used.add(text);
    return dictionary[text];
  }
  if (!missing.has(text)) missing.set(text, where);
  return text;
}

// One run of text with the inline tags in it, such as: Can't find your answer? <a href="#contact">Send us a message</a>.
function sentence(tokens, around, where) {
  const isText = (token) => !token.startsWith("<") && token.trim();
  let start = tokens.findIndex(isText);
  if (start < 0) return tokens.join("");
  let end = tokens.findLastIndex(isText);

  // Take in the tags that open or close in the middle, and leave out the ones around the whole run
  const depth = () => {
    let open = 0;
    let lowest = 0;
    for (const token of tokens.slice(start, end + 1)) {
      if (!token.startsWith("<") || VOID.test(token)) continue;
      open += token.startsWith("</") ? -1 : 1;
      lowest = Math.min(lowest, open);
    }
    return { before: -lowest, after: open - lowest };
  };
  for (let { before } = depth(); before > 0; { before } = depth()) start--;
  for (let { after } = depth(); after > 0; { after } = depth()) end++;

  const tags = [];
  const open = [];
  const text = tokens
    .slice(start, end + 1)
    .map((token) => {
      if (!token.startsWith("<")) return token;
      if (token.startsWith("</")) return `</${open.pop()}>`;
      tags.push(token);
      if (VOID.test(token)) return `<${tags.length}/>`;
      open.push(tags.length);
      return `<${tags.length}>`;
    })
    .join("");

  const inside = tokens.slice(0, start).filter((token) => token.startsWith("<")).flatMap(className);
  const result = translate(collapse(text), [...inside.reverse(), ...around], where);
  const numbers = [...result.matchAll(/<(\d+)\/?>/g)].map((match) => +match[1]);
  if (numbers.length !== tags.length || new Set(numbers).size !== tags.length) {
    throw new Error(`${where}: the numbered tags don't match in the translation of "${collapse(text)}"`);
  }

  const html = result
    .replace(/<(\d+)\/?>/g, (_, n) => tags[n - 1])
    .replace(/<\/(\d+)>/g, (_, n) => `</${tags[n - 1].match(/^<(\w+)/)[1]}>`);
  const head = tokens.slice(0, start).join("") + tokens[start].match(/^\s*/)[0];
  const tail = tokens[end].match(/\s*$/)[0] + tokens.slice(end + 1).join("");
  return head + html + tail;
}

// Attributes: texts are translated, and addresses of shared files get one more "../"
function attributes(tag, around, where) {
  const meta = /^<meta/i.test(tag);
  const translated = meta ? /\b(?:name|property)="(description|og:title|og:description|og:image:alt)"/.test(tag) : true;
  return tag
    .replace(/\s(alt|aria-label|placeholder|title|content|data-label|label)="([^"]+)"/g, (all, name, value) => {
      if (name === "content" ? !meta || !translated : meta) return all;
      return ` ${name}="${translate(value, [...className(tag), ...around], where)}"`;
    })
    .replace(/\s(src|href|action|poster)="([^"]*)"/g, (all, name, value) => {
      if (/^(\.\.\/|css\/|js\/|fonts\/|assets\/)/.test(value)) return ` ${name}="../${value}"`;
      return all;
    });
}

// Search engine data: descriptions in Portuguese, page addresses under pt/
function structuredData(json, where) {
  return json
    .replace(/"(description|name|text|serviceType)": "([^"]+)"/g, (all, key, value) =>
      value === "Tech Digital Solutions" ? all : `"${key}": "${translate(value, [], where)}"`
    )
    .replace(/"url": "([^"]+)"/g, (_, url) => `"url": "${url.replace(LIVE, `${LIVE}pt/`)}"`);
}

function build(page) {
  const source = readFileSync(join(site, page), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/<!-- language -->[\s\S]*?<!-- \/language -->/, "<!-- language -->"); // written again below
  const tokens = source.match(/<!--[\s\S]*?-->|<(script|style|svg)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g);
  const stack = []; // the open elements around the current point
  let out = "";
  let run = [];

  const around = () => stack.map(className).flat().reverse();
  const flush = () => {
    if (run.length) out += sentence(run, around(), page);
    run = [];
  };

  for (const token of tokens) {
    if (!token.startsWith("<")) run.push(token);
    else if (INLINE.test(token)) run.push(attributes(token, around(), page));
    else {
      flush();
      if (token.startsWith("<!--") || /^<(style|svg)\b/.test(token) || token.startsWith("<!DOCTYPE")) out += token;
      else if (token.startsWith("<script")) {
        out += token.includes("application/ld+json") ? structuredData(token, page) : attributes(token, [], page);
      } else {
        if (token.startsWith("</")) stack.pop();
        out += attributes(token, around(), page);
        if (!token.startsWith("</") && !VOID.test(token)) stack.push(token);
      }
    }
  }
  flush();

  // The page's own language and addresses
  const address = page === "index.html" ? "" : page;
  const base = out.match(/<a class="logo" href="(\/[^"]*)">/)?.[1]; // the 404 page only: its links start with /
  const pages = base ? out.replaceAll(` href="${base}`, ` href="${base}pt/`).replace(SHARED_FILES, " href=\"$1") : out;
  return pages
    .replace('<html lang="en">', '<html lang="pt-PT">')
    .replace(`<link rel="canonical" href="${LIVE}${address}">`, `<link rel="canonical" href="${LIVE}pt/${address}">`)
    .replace("assets/og-image.jpg\"", "assets/og-image-pt.jpg\"")
    .replace('<meta property="og:locale" content="en_US">', '<meta property="og:locale" content="pt_PT">')
    .replace('"addressLocality": "Lisbon"', '"addressLocality": "Lisboa"')
    .replace("<!-- language -->", languageSwitch(base ?? `../${address}`))
    .replace("<head>", "<head>\n  <!-- Built by translate/build.mjs from the English page. Don't edit this file: your changes would be lost. -->");
}

// The same link as on the English page, the other way round
const languageSwitch = (href) => `<!-- language -->
      <a class="lang" href="${href}" lang="en" hreflang="en" data-lang-link>
        <span class="lang__code">EN</span>
        <span class="lang__code is-current" aria-hidden="true">PT</span>
        <span class="visually-hidden">: view in English</span>
      </a>
      <!-- /language -->`;

const pages = PAGES.map((page) => [page, build(page)]);

if (missing.size) {
  console.log(`${missing.size} texts have no translation in translate/pt.json:\n`);
  for (const [text, where] of missing) console.log(`${where}\t${text}`);
  process.exitCode = 1;
} else if (!process.argv.includes("--list")) {
  mkdirSync(join(site, "pt"), { recursive: true });
  for (const [page, html] of pages) writeFileSync(join(site, "pt", page), html);
  console.log(`Built ${pages.length} Portuguese pages in pt/.`);
}
const unused = Object.keys(dictionary).filter((key) => !used.has(key));
if (unused.length) console.log(`\nNot used any more, safe to delete from pt.json:\n${unused.join("\n")}`);
