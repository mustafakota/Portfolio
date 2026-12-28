import { navigationData } from './navigationData.js'
import { whatsappLink } from './whatsapp.js'

const whatsapp = whatsappLink('Hi Mustafa, I found your website and wanted to say hello.')

/** One footer for the whole site: SiteFooter.jsx on the homepage, scripts/siteParts.js on every other page. */
export const footerData = {
  name: 'Mustafa Kota',
  about: 'Product designer in India. I design and build SaaS products, websites and apps.',
  status: 'Available for freelance',
  columns: [
    {
      title: 'Work',
      wide: true,
      links: [
        { name: 'Diamond Fibre', url: '/work/diamond-fibre/' },
        { name: 'ALUXSYSTEM', url: '/work/aluxsystem/' },
        { name: 'Dayora', url: '/work/dayora/' },
        { name: 'Unroll', url: '/work/unroll/' },
        { name: 'WanderEase', url: '/work/wanderease/' },
        { name: 'Shoewave', url: '/work/shoewave/' }
      ]
    },
    {
      title: 'Services',
      links: [
        { name: 'SaaS product design', url: '/services/saas-design/' },
        { name: 'Website design', url: '/services/website-design/' }
      ]
    },
    {
      title: 'Find me',
      profiles: true, // rel="me" tells search engines these accounts are the same person
      links: [
        { name: 'LinkedIn', url: 'https://www.linkedin.com/in/mustafa-kota/' },
        { name: 'Behance', url: 'https://www.behance.net/mustafakotaxib' },
        { name: 'GitHub', url: 'https://github.com/mustafakota' },
        { name: 'Instagram', url: 'https://www.instagram.com/ux.by.mustafa' }
      ]
    },
    {
      title: 'Contact',
      links: [
        { name: 'Email me', url: 'mailto:mustafakota88@gmail.com?subject=Project%20Inquiry' },
        ...(whatsapp ? [{ name: 'WhatsApp', url: whatsapp }] : []),
        { name: 'Resume', url: navigationData.resumeUrl }
      ]
    }
  ]
}

/** The rel and target a footer link needs. */
export const linkProps = (url, profiles) =>
  url.startsWith('http') ? { target: '_blank', rel: `${profiles ? 'me ' : ''}noopener noreferrer` } : {}
