import { createHash } from "node:crypto";
import { cp, lstat, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import de from "../src/content/de.mjs";
import en from "../src/content/en.mjs";
import { media, office } from "../src/content/office.mjs";
import { document, escape } from "../src/templates/layout.mjs";
import * as pages from "../src/templates/pages.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = resolve(root, "dist");
const assets = resolve(root, "public");
const stylesheet = "css/site.css";
const siteBase = new URL(process.env.DEMIDKO_SITE_URL ?? office.origin);
if (!["http:", "https:"].includes(siteBase.protocol) || siteBase.username || siteBase.password || siteBase.search || siteBase.hash) {
  throw new Error("DEMIDKO_SITE_URL must be an HTTP(S) base URL without credentials, a query, or a fragment.");
}
if (!siteBase.pathname.endsWith("/")) siteBase.pathname += "/";
const copy = { de, en };
const serviceIcons = new Set(Object.values(copy).flatMap(({ services }) => services.items.map(({ icon }) => icon)));
const projects = JSON.parse(await readFile(new URL("../src/content/projects.json", import.meta.url), "utf8"));
const fileNamePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const projectText = ["category", "title", "summary", "alt", "caption", "context", "approach"];
const routes = {
  de: { home: "index.html", services: "leistungen.html", projects: "galerie.html", about: "ueber-uns.html", contact: "kontakt.html", imprint: "impressum.html", privacy: "datenschutz.html" },
  en: { home: "en/index.html", services: "en/services.html", projects: "en/projects.html", about: "en/about.html", contact: "en/contact.html", imprint: "en/legal-notice.html", privacy: "en/privacy.html" },
};

function routePath(lang, page, slug) {
  if (page === "project") return `${lang === "en" ? "en/projects" : "projekte"}/${slug}.html`;
  return routes[lang][page];
}

function canonical(lang, page, slug) {
  const path = routePath(lang, page, slug);
  return new URL(page === "home" ? path.replace(/index\.html$/, "") : path, siteBase).href;
}

function context(lang, page, entry) {
  const other = lang === "de" ? "en" : "de";
  const path = routePath(lang, page, entry?.slug);
  const relative = (target) => posix.relative(posix.dirname(path), target);
  return {
    lang, other, page, entry, projects, copy: copy[lang], path,
    route: (key, slug) => relative(routePath(lang, key, slug)),
    asset: (asset) => relative(`assets/${asset}`),
    absoluteAsset: (asset) => new URL(`assets/${asset}`, siteBase).href,
    stylesheet: `${relative(`assets/${stylesheet}`)}?v=${stylesheetVersion}`,
    alternate: relative(routePath(other, page, entry?.slug)),
    absolute: (language) => canonical(language, page, entry?.slug),
  };
}

async function validateAsset(relativePath) {
  const file = join(assets, "assets", relativePath);
  const info = await stat(file).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!info?.isFile() || info.size === 0) {
    throw new Error(`Required asset is missing or empty: ${relativePath}`);
  }
}

async function validateImage(image, label) {
  if (typeof image?.name !== "string" || !fileNamePattern.test(image.name) || !Array.isArray(image.widths)
    || image.widths.length === 0 || !image.widths.every((size, index) => Number.isInteger(size) && size > (image.widths[index - 1] ?? 0))
    || !Number.isInteger(image.height) || image.height < 1) {
    throw new Error(`Invalid image data for ${label}`);
  }
  await Promise.all(image.widths.map((width) => validateAsset(`images/${image.name}-${width}.webp`)));
}

async function validateProjects() {
  if (!Array.isArray(projects)) throw new Error("Project content must be an array.");
  const slugs = new Set();
  for (const [index, project] of projects.entries()) {
    const slug = project?.slug;
    if (typeof slug !== "string" || !fileNamePattern.test(slug) || slugs.has(slug)) {
      throw new Error(`Invalid or duplicate project slug at entry ${index + 1}: ${String(slug)}`);
    }
    slugs.add(slug);
    const { image, service, source } = project;
    await validateImage(image, slug);
    for (const lang of Object.keys(routes)) {
      if (!projectText.every((key) => typeof project[lang]?.[key] === "string" && project[lang][key].trim())) {
        throw new Error(`Incomplete ${lang} copy for ${slug}`);
      }
      if (!copy[lang].services.items.some(({ id }) => id === service)) {
        throw new Error(`Unknown service ${service} for ${slug}`);
      }
      if (typeof source?.[lang] !== "string" || !source[lang].trim()) {
        throw new Error(`Missing ${lang} image source for ${slug}`);
      }
    }
  }
}

await Promise.all([
  validateProjects(),
  ...Object.entries(media).map(([label, image]) => validateImage(image, label)),
  ...[...serviceIcons].map((icon) => validateAsset(`icons/${icon}.png`)),
  ...[stylesheet, "js/navigation.js", "fonts/jost-latin.woff2", "fonts/OFL-Jost.txt", "images/signet.svg", "icons/LICENSE-Lucide.txt"].map(validateAsset),
]);
const stylesheetVersion = createHash("sha256")
  .update(await readFile(join(assets, "assets", stylesheet)))
  .digest("hex").slice(0, 12);
const outputDirectory = await lstat(out).catch((error) => {
  if (error.code !== "ENOENT") throw error;
});
if (outputDirectory && !outputDirectory.isDirectory()) {
  throw new Error(`Build output must be a regular directory: ${out}`);
}
if (dirname(out) !== resolve(root)) throw new Error("Build output must be inside the project.");
await rm(out, { recursive: true, force: true });
await cp(assets, out, { recursive: true });

const sitemap = [];
for (const lang of Object.keys(routes)) {
  const entries = [
    ...Object.keys(routes[lang]).map((page) => ({ page })),
    ...projects.map((entry) => ({ page: "project", entry })),
  ];
  for (const { page, entry } of entries) {
    const ctx = context(lang, page, entry);
    const [title, description] = entry ? [entry[lang].title, entry[lang].summary] : copy[lang].meta[page];
    const target = join(out, ctx.path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, document(ctx, { title, description, body: pages[page](ctx) }));
    sitemap.push(`  <url><loc>${escape(ctx.absolute(lang))}</loc><xhtml:link rel="alternate" hreflang="de" href="${escape(ctx.absolute("de"))}"/><xhtml:link rel="alternate" hreflang="en" href="${escape(ctx.absolute("en"))}"/></url>`);
  }
}

await writeFile(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.join("\n")}\n</urlset>\n`);
await writeFile(join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", siteBase).href}\n`);
console.log(`Built ${sitemap.length} pages in ${out}`);
