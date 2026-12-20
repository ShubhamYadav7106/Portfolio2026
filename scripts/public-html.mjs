import portfolio, { heroClasses } from '../src/portfolio.js'

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character])
const paragraph = text => `<p>${escapeHtml(text)}</p>`
const list = items => `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
const link = (url, label) => /^(https?:\/\/|mailto:)/i.test(url ?? '')
  ? `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>` : ''

// Read only explicitly public presentation fields. Never serialize the full object
// or import server modules, environment values, or AI knowledge into this renderer.
export function renderPublicPortfolio(data) {
  const { greeting, about, education, experiences, works, socialMediaLinks, archiveLink, contact } = data
  const socialLabels = { github: 'GitHub', linkedin: 'LinkedIn', medium: 'Medium', stackoverflow: 'Stack Overflow', xtwitter: 'X' }
  const professionalLinks = Object.entries(socialLabels).map(([key, label]) => link(socialMediaLinks[key], label)).filter(Boolean)
  professionalLinks.push(link(greeting.resumeLink, 'Resume'), link(archiveLink, 'Project archive'))
  const contactDetails = contact.externalLink
  const email = contactDetails.link.email
  const contactLink = email ? link(`mailto:${email}`, email) : link(contactDetails.link.other, contactDetails.shortTitle)
  const portrait = `/src/assets/images/${greeting.portraitLink.replace(/^images\//, '')}`

  return `<main id="portfolio-fallback" class="min-h-screen bg-white dark:bg-slate-900 dark:text-slate-300">
    <div class="pt-20 md:pt-28 mx-10 md:grid md:grid-cols-6">
      <section id="landing-page" class="md:col-start-2 md:col-span-4 max-w-full 2xl:max-w-6xl mx-auto ${heroClasses.section}">
        <div class="${heroClasses.layout}">
          <img class="${heroClasses.portrait}" src="${escapeHtml(portrait)}" alt="${escapeHtml(`Portrait of ${greeting.name}`)}" loading="eager" fetchpriority="high" decoding="async" width="384" height="384">
          <div class="${heroClasses.copy}">
            <p class="${heroClasses.intro}">${escapeHtml(greeting.intro)}</p>
            <h1 class="${heroClasses.name}">${escapeHtml(greeting.name)}</h1>
            <p class="${heroClasses.message}">${escapeHtml(greeting.message)}</p>
          </div>
        </div>
      </section>
    </div>
    <div class="portfolio-fallback-details">
    ${paragraph(`Based in ${greeting.basedLocation}`)}
    <nav aria-label="Portfolio sections"><a href="#about-section">About</a> <a href="#education-section">Education</a> <a href="#experience-section">Experience</a> <a href="#work-section">Work</a> <a href="#contact-section">Contact</a></nav>
    <section id="about-section"><h2>About Me</h2>${about.autobiography.map(paragraph).join('')}<h3>Skills</h3>${list(about.techStack)}</section>
    <section id="education-section"><h2>Education</h2>${paragraph(`Background in ${education.field}.`)}</section>
    <section id="experience-section"><h2>Experience</h2>${experiences.map(experience => `<article>
      <h3>${escapeHtml(experience.position)} at ${link(experience.company.link, experience.company.name) || escapeHtml(experience.company.name)}</h3>
      ${paragraph(experience.duration)}${experience.content.map(section => `${section.sectionHeader ? `<h4>${escapeHtml(Array.isArray(section.sectionHeader) ? section.sectionHeader.join(' ') : section.sectionHeader)}</h4>` : ''}${list(section.bulletPoints)}`).join('')}
      ${paragraph(experience.hashtags.join(', '))}</article>`).join('')}</section>
    <section id="work-section"><h2>Projects</h2>${works.map(project => `<article>
      <h3>${escapeHtml(project.projectName)}</h3>${paragraph(project.yearCompleted)}${paragraph(project.description)}${paragraph(project.techStack)}
      ${(project.links ?? []).map(item => link(item.url, item.label || (item.type === 'git' ? 'Source code' : 'Live project'))).filter(Boolean).join(' ')}
    </article>`).join('')}</section>
    <section id="contact-section"><h2>${escapeHtml(contactDetails.shortTitle)}</h2>${contactDetails.note.map(paragraph).join('')}${contactLink}${contactDetails.responseTimeMessage ? paragraph(contactDetails.responseTimeMessage) : ''}${contact.formEmbedLink ? link(contact.formEmbedLink, 'Contact form') : ''}</section>
    <footer><h2>Professional Links</h2><nav aria-label="Professional links">${professionalLinks.filter(Boolean).join(' ')}</nav></footer>
    </div>
  </main>`
}

export default function publicHtmlFallback() {
  return {
    name: 'public-html-fallback',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const outlet = '<div id="app"></div>'
        if (!html.includes(outlet)) throw new Error('Missing public portfolio HTML outlet')
        return {
          html: html.replace(outlet, () => `<div id="app">${renderPublicPortfolio(portfolio)}</div>`),
          tags: [
            // Apply the saved theme to the public hero before Vue starts.
            { tag: 'script', injectTo: 'head-prepend', children: `
              let portfolioTheme;
              try { portfolioTheme = localStorage.theme; } catch {}
              if (portfolioTheme === 'dark' || (!portfolioTheme && matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
              }
            ` },
            { tag: 'style', injectTo: 'head', children: `
              #portfolio-fallback { overflow-wrap: anywhere; user-select: text; }
              .portfolio-fallback-details { max-width: 72rem; margin: auto; padding: 2rem; }
              .portfolio-fallback-details :is(section, article, footer) { margin-block: 2rem; }
              .portfolio-fallback-details :is(h2, h3, h4) { font-weight: bold; margin-block: 1rem; }
              .portfolio-fallback-details h2 { font-size: 1.5rem; }
              .portfolio-fallback-details p { margin-block: 1rem; }
              .portfolio-fallback-details ul { padding-left: 1.5rem; list-style: disc; }
              .portfolio-fallback-details a { color: #1d4ed8; text-decoration: underline; }
              .dark .portfolio-fallback-details a { color: #93c5fd; }
              .portfolio-fallback-details nav { display: flex; flex-wrap: wrap; gap: 1rem; }
            ` },
          ],
        }
      },
    },
  }
}
