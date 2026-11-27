import { Link } from 'react-router-dom'
import './NotFound.css'

const NotFound = () => (
  <main className="pulse-not-found" aria-labelledby="not-found-title">
    <div className="pulse-not-found__content">
      <p className="pulse-not-found__eyebrow">
        <span aria-hidden="true" />
        404 — PAGE NOT FOUND
      </p>

      <div className="pulse-not-found__visual" aria-hidden="true">
        <span className="pulse-not-found__orbit pulse-not-found__orbit--outer" />
        <span className="pulse-not-found__orbit pulse-not-found__orbit--inner" />
        <svg viewBox="0 0 96 48" fill="none">
          <path d="M4 25h20l8-15 14 29 10-21 7 11h29" />
        </svg>
        <span className="pulse-not-found__visual-code">404</span>
      </div>

      <h1 id="not-found-title">This page took a wrong turn.</h1>
      <p className="pulse-not-found__description">
        We couldn&apos;t find the page you&apos;re looking for. Check the address
        or head back to explore PulseHub.
      </p>

      <div className="pulse-not-found__actions">
        <Link to="/" className="pulse-not-found__primary">
          Back to home
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 10h12m-5-5 5 5-5 5" />
          </svg>
        </Link>
        <Link to="/doctors" className="pulse-not-found__secondary">
          Find a doctor
        </Link>
      </div>
    </div>
  </main>
)

export default NotFound
