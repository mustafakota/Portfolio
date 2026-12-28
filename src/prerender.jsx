import { renderToStaticMarkup } from 'react-dom/server'
import LoaderMarkup from './components/ui/LoaderMarkup'
import HomePage from './pages/HomePage'

/** The homepage as plain HTML, for the build. React replaces it when it starts. */
export const render = () =>
  renderToStaticMarkup(
    <div className="prerendered">
      <HomePage />
    </div>
  )
/** The loader sits outside React's part of the page, so it keeps moving while React starts. */
export const renderLoader = () =>
  renderToStaticMarkup(
    <div id="loader" className="loader" role="status" aria-label="Loading">
      <LoaderMarkup />
    </div>
  )
