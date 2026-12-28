import { toggleTheme, useTheme } from './theme'

export default function ThemeToggle() {
  const theme = useTheme()
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <mask id="moon-bite" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <circle className="is-bite" cx="16.500" cy="8" r="7" fill="#000" />
        </mask>
        <g mask="url(#moon-bite)">
          <circle className="is-disc" cx="12" cy="12" r="5" />
        </g>
        <path className="is-rays" d="M12 2v2M12 20v2M2 12h2M20 12h2M4.930 4.930l1.410 1.410M17.660 17.660l1.410 1.410M4.930 19.070l1.410-1.410M17.660 6.340l1.410-1.410" />
      </svg>
    </button>
  )
}
