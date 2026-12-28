/**
 * Counts contact clicks in Google Analytics as "contact_click", with how (email, whatsapp,
 * copy) and where on the page. Nothing the visitor writes is read or sent.
 */
const HOW = [
  ['a[href^="mailto:"]', 'email'],
  ['a[href^="https://wa.me/"]', 'whatsapp'],
  ['[data-contact="copy"]', 'copy']
]

const WHERE = [
  ['.footer', 'footer'],
  ['.cs-header', 'top bar'],
  ['#contact', 'contact section'],
  ['.cs-footer-cta', 'end of page']
]

document.addEventListener('click', ({ target }) => {
  if (import.meta.env.DEV) return
  const method = HOW.find(([selector]) => target.closest(selector))?.[1]
  if (!method) return
  const place = WHERE.find(([selector]) => target.closest(selector))?.[1] ?? 'page'
  window.gtag?.('event', 'contact_click', { method, place })
})
