import { media, office } from "../content/office.mjs";

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escape(value) {
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

export const arrow = '<span class="arrow" aria-hidden="true">↗</span>';

export function action(url, text, style = "primary") {
  return `<a class="action action--${style}" href="${escape(url)}">${escape(text)} ${arrow}</a>`;
}

export function textLink(url, text) {
  return `<a class="text-link" href="${escape(url)}">${escape(text)} ${arrow}</a>`;
}

export function kicker(text) {
  return `<p class="kicker">${escape(text)}</p>`;
}

export function picture(ctx, image, alt, { eager = false, sizes = "100vw", className = "" } = {}) {
  const width = image.widths.at(-1);
  const url = (size) => ctx.asset(`images/${image.name}-${size}.webp`);
  const srcset = image.widths.map((size) => `${url(size)} ${size}w`).join(", ");
  const priority = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img class="${className}" src="${url(width)}" srcset="${srcset}" sizes="${escape(sizes)}" width="${width}" height="${image.height}" alt="${escape(alt)}" ${priority}>`;
}

export function address() {
  return `${escape(office.lead)}<br>${escape(office.street)}<br>${office.postal} ${escape(office.city)}`;
}

function brand(ctx) {
  return `<a class="brand" href="${ctx.route("home")}">
    <img src="${ctx.asset("images/signet.svg")}" alt="" width="42" height="44">
    <span><span class="brand__type">Ingenieurbüro</span><strong>Demidko</strong></span>
  </a>`;
}

function navLinks(ctx, keys) {
  return keys.map((key) => {
    const active = ctx.page === key || (ctx.page === "project" && key === "projects");
    const current = active ? ` aria-current="${ctx.page === key ? "page" : "true"}"` : "";
    return `<a href="${ctx.route(key)}"${current}>${escape(ctx.copy.labels[key])}</a>`;
  }).join("\n");
}

function header(ctx) {
  const { labels } = ctx.copy;
  const keys = ["services", "projects", "about"];
  const language = `<a class="language" lang="${ctx.other}" hreflang="${ctx.other}" href="${ctx.alternate}"
    aria-label="${ctx.other === "en" ? "English" : "Deutsch"}">${ctx.other.toUpperCase()}</a>`;
  return `<header class="site-header">
    <div class="shell header-inner">
      ${brand(ctx)}
      <nav class="desktop-nav" aria-label="${labels.navigation}">${navLinks(ctx, keys)}</nav>
      <div class="header-actions">
        ${language}
        <a class="header-contact" href="${ctx.route("contact")}"${ctx.page === "contact" ? ' aria-current="page"' : ""}>${labels.contact} ${arrow}</a>
      </div>
      <details class="mobile-menu">
        <summary>${labels.menu}<span class="menu-icon" aria-hidden="true"></span></summary>
        <nav aria-label="${labels.navigation}">${navLinks(ctx, [...keys, "contact"])}</nav>
      </details>
    </div>
  </header>`;
}

function footer(ctx) {
  const { labels } = ctx.copy;
  return `<footer class="site-footer">
    <div class="shell">
      <div class="footer-main">
        ${brand(ctx)}
        <address>${address()}</address>
        <div class="footer-contact">
          <a href="${office.phoneHref}">${office.phone}</a>
          <a href="mailto:${office.email}">${office.email}</a>
        </div>
      </div>
      <div class="footer-bottom">
        <small>© ${escape(office.name)}</small>
        <div><a href="${ctx.route("imprint")}">${labels.imprint}</a><a href="${ctx.route("privacy")}">${labels.privacy}</a></div>
      </div>
    </div>
  </footer>`;
}

export function callout(ctx) {
  const { callout: copy, labels } = ctx.copy;
  return `<section class="callout" aria-labelledby="callout-heading">
    <div class="shell callout-inner">
      <div>
        ${kicker(copy.kicker)}
        <h2 id="callout-heading">${escape(copy.title)}</h2>
        <p>${escape(copy.copy)}</p>
      </div>
      ${action(ctx.route("contact"), labels.contactLink, "light")}
    </div>
  </section>`;
}

export function document(ctx, { title, description, body }) {
  const fullTitle = escape(`${title} | ${office.name}`);
  const canonical = escape(ctx.absolute(ctx.lang));
  const metadata = escape(description);
  const shareImage = ctx.entry?.image ?? media.hero;
  const shareWidth = shareImage.widths.at(-1);
  const shareAlt = ctx.entry ? ctx.entry[ctx.lang].alt : ctx.copy.home.image;
  return `<!doctype html>
<html lang="${ctx.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${fullTitle}</title>
  <meta name="description" content="${metadata}">
  <meta name="theme-color" content="#f6f7f5" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#111c23" media="(prefers-color-scheme: dark)">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="de" href="${escape(ctx.absolute("de"))}">
  <link rel="alternate" hreflang="en" href="${escape(ctx.absolute("en"))}">
  <link rel="alternate" hreflang="x-default" href="${escape(ctx.absolute("de"))}">
  <meta property="og:type" content="${ctx.entry ? "article" : "website"}">
  <meta property="og:locale" content="${ctx.lang === "de" ? "de_DE" : "en_GB"}">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${metadata}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${escape(ctx.absoluteAsset(`images/${shareImage.name}-${shareWidth}.webp`))}">
  <meta property="og:image:width" content="${shareWidth}">
  <meta property="og:image:height" content="${shareImage.height}">
  <meta property="og:image:alt" content="${escape(shareAlt)}">
  <link rel="icon" type="image/svg+xml" sizes="any" href="${ctx.asset("images/signet.svg")}">
  <link rel="preload" href="${ctx.asset("fonts/jost-latin.woff2")}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${ctx.stylesheet}">
  <script src="${ctx.asset("js/navigation.js")}" defer></script>
</head>
<body>
  <a class="skip-link" href="#inhalt">${escape(ctx.copy.labels.skip)}</a>
  ${header(ctx)}
  <main id="inhalt" tabindex="-1">${body}</main>
  ${footer(ctx)}
</body>
</html>
`;
}
