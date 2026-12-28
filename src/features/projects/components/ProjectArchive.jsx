import { useState } from 'react'
import { archiveProjects } from '../data/projectsData'
import { shotSet } from '../data/shotSizes'

export default function ProjectArchive({ onOpen }) {
  const [active, setActive] = useState(null)

  return (
    <div className="work-archive">
      <h3>More projects</h3>
      <div className="archive-grid">
        {archiveProjects.map((project) => {
          const here = project.id === 'unroll' // opens on this page, the others have their own
          return (
            <a
              key={project.id}
              className="archive-card"
              href={`/work/${project.id}/`}
              onClick={here ? (e) => onOpen(e, project) : undefined}
              data-strand="frame"
              data-strand-group="archive"
              data-strand-gap="1"
              data-strand-radius="18"
              data-strand-active={active === project.id ? '' : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(project.id)}
              onFocus={() => setActive(project.id)}
              onBlur={() => setActive(null)}
            >
              <div className={`archive-shot is-${project.device}`}>
                <img
                  src={project.image}
                  srcSet={shotSet(project.image)}
                  sizes="(max-width: 900px) 90vw, 440px"
                  alt={`${project.title} main screen`}
                  loading="lazy"
                  data-shot={here ? project.id : undefined}
                />
              </div>
              <h4>{project.title}</h4>
              <p>{project.desc}</p>
              <span className="archive-go">View case study</span>
            </a>
          )
        })}
      </div>
    </div>
  )
}
