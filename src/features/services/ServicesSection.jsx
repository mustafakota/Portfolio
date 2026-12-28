const services = [
  {
    name: 'SaaS product design',
    text: 'Dashboards, ERP tools and web apps that people use all day.',
    url: '/services/saas-design/'
  },
  {
    name: 'Website design',
    text: 'For manufacturers and family businesses, designed and built.',
    url: '/services/website-design/'
  }
]

export default function ServicesSection() {
  return (
    <section id="services" className="wrap services">
      <h2>How I can help</h2>
      <ul>
        {services.map(({ name, text, url }) => (
          <li key={url}>
            <a href={url}>
              <h3>{name}</h3>
              <p>{text}</p>
              <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
