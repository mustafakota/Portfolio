import { useState } from 'react'
import { whatsappLink } from '../../../data/whatsapp'
import { opening } from '../../hero/openingStore'
import { contactData } from '../data/contactData'

const mailLink = (tangle) => {
  const subject = encodeURIComponent(tangle?.subject ?? contactData.subject)
  const link = `mailto:${contactData.email}?subject=${subject}`
  if (!tangle) return link
  const body = ['Hi Mustafa,', ...tangle.lines, ''].join('\r\n\r\n')
  return `${link}&body=${encodeURIComponent(body)}`
}

const chatLink = (tangle) =>
  whatsappLink(tangle ? [`Hi Mustafa, ${tangle.chat}`, ...tangle.lines].join('\n\n') : contactData.chat)

export default function ContactSection() {
  const [picked, setPicked] = useState(null)
  const [copied, setCopied] = useState(null)
  const chat = chatLink(picked)

  const pick = (tangle) => {
    setPicked(tangle === picked ? null : tangle)
    opening.ripple?.()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactData.email)
      setCopied('Email copied')
    } catch {
      setCopied(contactData.email)
    }
    setTimeout(() => setCopied(null), 4000)
  }

  return (
    <section id="contact" className="contact">
      <div className="contact-main">
        <h2>{contactData.heading}</h2>
        <div className="contact-tangles" role="group" aria-label="What’s tangled?">
          {contactData.tangles.map((tangle) => (
            <button key={tangle.name} type="button" aria-pressed={tangle === picked} onClick={() => pick(tangle)}>
              {tangle.name}
            </button>
          ))}
        </div>
        <p role="status">{picked?.reply ?? contactData.prompt}</p>
        <a
          className="contact-button"
          data-strand="button"
          href={mailLink(picked)}
          onPointerEnter={(e) => e.pointerType === 'mouse' && opening.ripple?.()}
        >
          {picked?.ctaLabel ?? contactData.ctaLabel}
        </a>
        <div className="contact-other">
          {chat && (
            <a href={chat} target="_blank" rel="noopener noreferrer">
              Message me on WhatsApp
            </a>
          )}
          <button type="button" data-contact="copy" onClick={copy} aria-live="polite">
            {copied ?? (chat ? 'Copy my email' : 'Copy my email instead')}
          </button>
        </div>
      </div>
    </section>
  )
}
