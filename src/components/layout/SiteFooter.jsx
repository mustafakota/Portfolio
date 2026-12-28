import { useEffect, useState } from 'react'
import { footerData, linkProps } from '../../data/footerData'

// No time in the page the build writes: it would be stale by the time anyone reads it
const timeInIndia = () =>
  typeof window !== 'undefined' &&
  new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })

const backToTop = () => {
  if (window.lenis) window.lenis.scrollTo(0, { duration: 2 })
  else window.scrollTo({ top: 0 })
}

/** Keep the markup the same as scripts/siteParts.js. */
export default function SiteFooter() {
  const [time, setTime] = useState(timeInIndia)

  useEffect(() => {
    const timer = setInterval(() => setTime(timeInIndia()), 15000)
    return () => clearInterval(timer)
  }, [])

  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-about">
          <p className="footer-name">{footerData.name}</p>
          <p>{footerData.about}</p>
          <p className="footer-status">
            <span aria-hidden="true" />
            {footerData.status}
          </p>
        </div>
        {footerData.columns.map(({ title, wide, profiles, links }) => (
          <nav key={title} className={wide ? 'is-wide' : undefined} aria-label={`Footer: ${title}`}>
            <p>{title}</p>
            <ul>
              {links.map(({ name, url }) => (
                <li key={name}>
                  <a href={url} {...linkProps(url, profiles)}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="footer-end">
        <p>
          © {new Date().getFullYear()} {footerData.name}
        </p>
        <p>{time ? `${time} in India` : 'Based in India'}</p>
        <button type="button" onClick={backToTop}>
          Back to the top
        </button>
      </div>
    </footer>
  )
}
