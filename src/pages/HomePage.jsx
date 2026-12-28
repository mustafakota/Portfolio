import Navbar from '../components/layout/Navbar'
import SiteFooter from '../components/layout/SiteFooter'
import { HeroSection } from '../features/hero'
import { AboutSection } from '../features/about'
import { ProjectsSection } from '../features/projects'
import ServicesSection from '../features/services/ServicesSection'
import { JourneySection } from '../features/journey'
import { ContactSection } from '../features/contact'

export default function HomePage() {
  // <main> must not get a z-index: the 3D strand sits between the hero's layers
  return (
    <main>
      <Navbar />
      <HeroSection />
      <div className="page-content">
        <AboutSection />
        <ProjectsSection />
        <ServicesSection />
        <JourneySection />
        <ContactSection />
        <SiteFooter />
      </div>
    </main>
  )
}
