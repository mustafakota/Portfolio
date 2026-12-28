import { footerData, linkProps } from '../src/data/footerData.js'
import { whatsappLink } from '../src/data/whatsapp.js'

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

const link = ({ name, url }, profiles) => {
  const props = Object.entries(linkProps(url, profiles)).map(([key, value]) => ` ${key}="${value}"`)
  return `<li><a href="${escape(url)}"${props.join('')}>${escape(name)}</a></li>`
}

const column = ({ title, wide, profiles, links }) => `
      <nav${wide ? ' class="is-wide"' : ''} aria-label="Footer: ${title}">
        <p>${title}</p>
        <ul>${links.map((item) => link(item, profiles)).join('')}</ul>
      </nav>`

/** Keep the markup the same as SiteFooter.jsx. */
const footer = () => `<footer class="footer">
    <div class="footer-main">
      <div class="footer-about">
        <p class="footer-name">${footerData.name}</p>
        <p>${footerData.about}</p>
        <p class="footer-status"><span aria-hidden="true"></span>${footerData.status}</p>
      </div>${footerData.columns.map(column).join('')}
    </div>
    <div class="footer-end">
      <p>© ${new Date().getFullYear()} ${footerData.name}</p>
      <p>Based in India</p>
      <a href="#top">Back to the top</a>
    </div>
  </footer>
  <script type="module" src="/src/lib/trackContact.js"></script>`

const whatsapp = (slot, message) => {
  const url = whatsappLink(message)
  return url && `<a href="${escape(url)}" class="cs-whatsapp" target="_blank" rel="noopener noreferrer">Message me on WhatsApp</a>`
}

/**
 * The font services can take seconds to answer on a phone, and a normal stylesheet link
 * keeps the page blank until they do. This way the page shows first and the fonts follow.
 */
const laterFonts = (tag, url) =>
  `<link rel="preload" as="style" href="${url}"><link rel="stylesheet" href="${url}" media="print" onload="this.media='all'" data-font><noscript>${tag}</noscript>`

/** Fills <!--footer--> and <!--whatsapp: message--> on the pages that aren't built with React, and loads the fonts later on all of them. */
export default function siteParts() {
  return {
    name: 'site-parts',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace('<!--footer-->', footer)
          .replace(/<!--whatsapp: (.+?)-->/g, whatsapp)
          .replace(/<link href="(https:\/\/(?:fonts\.googleapis|api\.fontshare)\.com[^"]+)" rel="stylesheet">/g, laterFonts)
    }
  }
}
