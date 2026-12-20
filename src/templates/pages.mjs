import { media, office } from "../content/office.mjs";
import { action, address, arrow, callout, escape as e, kicker, picture, textLink } from "./layout.mjs";

const heroSizes = "(max-width: 43rem) 90vw, (max-width: 90rem) 49vw, 700px";
const featureSizes = "(max-width: 43rem) 90vw, (max-width: 90rem) 42vw, 625px";
const cardSizes = "(max-width: 34rem) 90vw, (max-width: 54rem) 44vw, (max-width: 90rem) 29vw, 427px";

function intro(copy) {
  return `<div class="shell page-intro">
    ${kicker(copy.kicker)}
    <h1>${e(copy.title)}</h1>
    <p class="lead">${e(copy.intro)}</p>
  </div>`;
}

function sectionHead(label, title, copy, id, link = "") {
  return `<div class="section-head">
    <div>${kicker(label)}<h2 id="${id}">${e(title)}</h2></div>
    <div class="section-head__side"><p>${e(copy)}</p>${link}</div>
  </div>`;
}

function projectGrid(ctx, projects, heading = "h3") {
  return `<div class="project-grid">${projects.map((entry) => {
    const copy = entry[ctx.lang];
    return `<article class="project-card">
      <a href="${ctx.route("project", entry.slug)}" class="project-card__link">
        <div class="project-card__image project-card__image--${entry.image.name}">
          ${picture(ctx, entry.image, "", { sizes: cardSizes })}
        </div>
        <div class="project-card__text">
          <p class="project-card__category">${e(copy.category)}</p>
          <${heading}>${e(copy.title)} ${arrow}</${heading}>
          <p>${e(copy.summary)}</p>
        </div>
      </a>
    </article>`;
  }).join("\n")}</div>`;
}

function brandPanel(ctx) {
  const { home } = ctx.copy;
  return `<figure class="brand-panel">
    <div class="brand-panel__art">${picture(ctx, media.brand, home.brandAlt, { sizes: "(max-width: 43rem) 49vw, (max-width: 90rem) 23vw, 330px" })}</div>
    <figcaption>${e(home.brandCaption)}</figcaption>
  </figure>`;
}

export function home(ctx) {
  const { home: copy, labels, services } = ctx.copy;
  const cards = services.items.map((service) => `<article class="service-card">
    <a class="service-card__link" href="${ctx.route("services")}#${service.id}">
      <span class="service-icon service-icon--${service.icon}" aria-hidden="true"><i></i><b></b></span>
      <h3>${e(service.title)} ${arrow}</h3>
      <p>${e(service.summary)}</p>
    </a>
  </article>`).join("\n");
  return `<div class="hero">
    <div class="shell hero-grid">
      <div class="hero-content">
        ${kicker(copy.kicker)}
        <h1>${e(copy.title[0])} <span>${e(copy.title[1])}</span></h1>
        <p class="hero-lead">${e(copy.intro)}</p>
        <div class="actions">
          ${action(ctx.route("contact"), labels.contactLink)}
          ${textLink(ctx.route("services"), labels.servicesLink)}
        </div>
      </div>
      <figure class="hero-media">
        <div class="hero-media__frame">${picture(ctx, media.hero, copy.image, { eager: true, sizes: heroSizes })}</div>
        <figcaption><span>${e(copy.caption)}</span><span class="hero-media__rule" aria-hidden="true"></span></figcaption>
      </figure>
    </div>
  </div>
  <section class="section section--services" aria-labelledby="services-heading">
    <div class="shell">
      ${sectionHead(labels.services, copy.serviceTitle, copy.serviceIntro, "services-heading")}
      <div class="service-grid">${cards}</div>
    </div>
  </section>
  <section class="section section--projects" aria-labelledby="projects-heading">
    <div class="shell">
      ${sectionHead(labels.projects, copy.projectTitle, copy.projectIntro, "projects-heading", textLink(ctx.route("projects"), labels.projectsLink))}
      ${projectGrid(ctx, ctx.projects.slice(0, 3))}
    </div>
  </section>
  <section class="section section--studio" aria-labelledby="office-heading">
    <div class="shell studio-grid">
      ${brandPanel(ctx)}
      <div>
        ${kicker(labels.about)}
        <h2 id="office-heading">${e(copy.aboutTitle)}</h2>
        <p class="lead">${e(copy.aboutIntro)}</p>
        ${textLink(ctx.route("about"), labels.aboutLink)}
      </div>
    </div>
  </section>
  ${callout(ctx)}`;
}

export function services(ctx) {
  const { services: copy } = ctx.copy;
  return `${intro(copy)}
    <nav class="shell subnav" aria-label="${e(copy.kicker)}">
      ${copy.items.map((item) => `<a href="#${item.id}">${e(item.title)} <span aria-hidden="true">↓</span></a>`).join("\n")}
    </nav>
    <div class="shell service-list">
      ${copy.items.map((service) => {
        const example = ctx.projects.find((entry) => entry.service === service.id);
        const link = example
          ? textLink(ctx.route("project", example.slug), `${copy.exampleLink} · ${example[ctx.lang].title}`)
          : "";
        return `<section class="service-detail" id="${service.id}">
          <h2>${e(service.title)}</h2>
          <div>
            <p>${e(service.detail)}</p>
            <ul class="clean-list" role="list">${service.points.map((point) => `<li>${e(point)}</li>`).join("")}</ul>
            ${link}
          </div>
        </section>`;
      }).join("\n")}
    </div>
    <section class="section section--projects">
      <div class="shell feature-grid">
        <div><h2>${e(copy.methodTitle)}</h2><p class="lead">${e(copy.methodIntro)}</p></div>
        <figure class="content-media">
          ${picture(ctx, media.simulation, copy.methodImage, { sizes: featureSizes })}
          <figcaption>${e(copy.methodCaption)}</figcaption>
        </figure>
      </div>
    </section>
    ${callout(ctx)}`;
}

export function projects(ctx) {
  return `${intro(ctx.copy.projects)}
    <section class="section section--projects" aria-label="${e(ctx.copy.labels.projects)}">
      <div class="shell">${projectGrid(ctx, ctx.projects, "h2")}</div>
    </section>
    ${callout(ctx)}`;
}

export function project(ctx) {
  const { entry, lang, copy } = ctx;
  const item = entry[lang];
  const service = copy.services.items.find(({ id }) => id === entry.service);
  return `<article class="shell article">
    <p class="breadcrumb"><a href="${ctx.route("projects")}"><span aria-hidden="true">←</span> ${e(copy.labels.back)}</a></p>
    <header class="article-header">
      ${kicker(item.category)}<h1>${e(item.title)}</h1><p class="lead">${e(item.summary)}</p>
    </header>
    <div class="feature-grid article-grid">
      <div class="article-copy">
        <h2>${e(copy.projects.context)}</h2><p>${e(item.context)}</p>
        <h2>${e(copy.projects.approach)}</h2><p>${e(item.approach)}</p>
        ${textLink(`${ctx.route("services")}#${service.id}`, service.title)}
      </div>
      <figure class="content-media article-media project-card__image--${entry.image.name}">
        ${picture(ctx, entry.image, item.alt, { eager: true, sizes: featureSizes })}
        <figcaption>${e(item.caption)} <span>${e(entry.source[lang])}</span></figcaption>
      </figure>
    </div>
  </article>
  ${callout(ctx)}`;
}

export function about(ctx) {
  const { about: copy } = ctx.copy;
  return `${intro(copy)}
    <div class="shell feature-grid about-grid">
      <div>
        <h2>${e(copy.methodTitle)}</h2>
        <ol class="method-list" role="list">
          ${copy.method.map(([title, detail]) => `<li><h3>${e(title)}</h3><p>${e(detail)}</p></li>`).join("\n")}
        </ol>
      </div>
      <figure class="content-media">
        ${picture(ctx, media.office, copy.image, { eager: true, sizes: featureSizes })}
        <figcaption>${e(copy.caption)}</figcaption>
      </figure>
    </div>
    ${callout(ctx)}`;
}

export function contact(ctx) {
  const { contact: copy, labels } = ctx.copy;
  const email = `mailto:${office.email}?subject=${encodeURIComponent(copy.subject)}`;
  const map = `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${office.street}, ${office.postal} ${office.city}`)}`;
  return `${intro(copy)}
    <div class="shell contact-grid">
      <section class="contact-card">
        <h2>${e(office.name)}</h2>
        <address>${address()}</address>
        <dl class="contact-data">
          <div><dt>${labels.email}</dt><dd><a href="${email}">${office.email}</a></dd></div>
          <div><dt>${labels.phone}</dt><dd><a href="${office.phoneHref}">${office.phone}</a></dd></div>
        </dl>
        <div class="actions">${action(email, copy.emailAction)}${textLink(map, copy.mapLink)}</div>
      </section>
      <section class="contact-prep">
        <h2>${e(copy.prepTitle)}</h2>
        <ul class="clean-list" role="list">${copy.prep.map((item) => `<li>${e(item)}</li>`).join("")}</ul>
      </section>
    </div>`;
}

function legalContact() {
  return `<address>${e(office.name)}<br>${address()}<br>
    <a href="${office.phoneHref}">${office.phone}</a><br><a href="mailto:${office.email}">${office.email}</a></address>`;
}

export function imprint(ctx) {
  const { legal, labels } = ctx.copy;
  return `<article class="shell legal">
    <h1>${labels.imprint}</h1>
    <h2>${legal.provider}</h2>${legalContact()}
    <p>Fax <a href="fax:+492203997895">${office.fax}</a></p>
    <p>${legal.tax}<br>${office.taxId}</p>
    <h2>${legal.images}</h2><p>${legal.imagesCopy}</p>
  </article>`;
}

export function privacy(ctx) {
  const { labels, legal } = ctx.copy;
  return `<article class="shell legal">
    <h1>${labels.privacy}</h1>
    ${legal.privacy.map(([title, text], index) => `<h2>${e(title)}</h2><p>${e(text)}</p>${index === 0 ? legalContact() : ""}`).join("\n")}
  </article>`;
}
