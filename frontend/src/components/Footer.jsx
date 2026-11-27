import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="pulse-footer">
      <div className="pulse-footer__glow pulse-footer__glow--one" aria-hidden="true" />
      <div className="pulse-footer__glow pulse-footer__glow--two" aria-hidden="true" />

      <div className="pulse-footer__inner">
        <section className="pulse-footer__hero">
          <div className="pulse-footer__hero-copy">
            <p className="pulse-footer__eyebrow">
              <span className="pulse-footer__status-dot" />
              YOUR HEALTH, IN GOOD HANDS
            </p>
            <h2>
              Care that moves
              <br />
              at <span>your pace.</span>
            </h2>
            <p className="pulse-footer__intro">
              Find the right doctor, book in a few clicks, and feel good about
              what comes next.
            </p>
            <Link to="/doctors" className="pulse-footer__cta">
              Find your doctor
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </Link>
          </div>

          <div className="pulse-footer__visual" aria-hidden="true">
            <svg className="pulse-footer__orbits" viewBox="0 0 400 400">
              <g className="pulse-footer__orbit--outer">
                <circle className="pulse-footer__orbit-line" cx="200" cy="200" r="185" />
                <circle className="pulse-footer__orbit-dot" cx="69" cy="69" r="5" />
                <circle className="pulse-footer__orbit-dot pulse-footer__orbit-dot--blue" cx="331" cy="331" r="4" />
              </g>
              <g className="pulse-footer__orbit--inner">
                <circle className="pulse-footer__orbit-line pulse-footer__orbit-line--inner" cx="200" cy="200" r="135" />
              </g>
            </svg>
            <div className="pulse-footer__visual-core">
              <svg viewBox="0 0 48 48" fill="none">
                <path
                  d="M5 25h10l5-13 9 25 6-16h8"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="pulse-footer__float-card pulse-footer__float-card--top">
              <span className="pulse-footer__float-icon">+</span>
              Care, connected
            </span>
            <span className="pulse-footer__float-card pulse-footer__float-card--bottom">
              Made for your wellbeing
              <span className="pulse-footer__float-spark" aria-hidden="true" />
            </span>
          </div>
        </section>

        <div className="pulse-footer__links">
          <div className="pulse-footer__brand">
            <Link to="/" className="pulse-footer__brand-link" aria-label="PulseHub home">
              <span className="pulse-footer__mark" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none">
                  <path
                    d="M8 25h8l4-11 8 21 5-13h7"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="pulse-footer__wordmark">Pulse<span>Hub</span></span>
            </Link>
            <p className="pulse-footer__description">
              Healthcare, made a little more human.
            </p>
          </div>

          <nav className="pulse-footer__nav" aria-label="Footer navigation">
            <h3 className="pulse-footer__heading">Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/doctors">Find a doctor</Link>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact us</Link>
          </nav>

          <div className="pulse-footer__contact">
            <h3 className="pulse-footer__heading">Say hello</h3>
            <a href="tel:+919382869803">+91 93828 69803</a>
            <a href="mailto:mannasoumyajit47@gmail.com">
              mannasoumyajit47@gmail.com
            </a>
            <div className="pulse-footer__socials" aria-label="Social profiles">
              <a
                href="https://www.linkedin.com/in/soumyajit-manna-731372270/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PulseHub on LinkedIn"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18H5.67V9.4h2.67ZM7 8.22a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1ZM18.34 18h-2.67v-4.18c0-1-.02-2.28-1.39-2.28s-1.6 1.08-1.6 2.2V18h-2.67V9.4h2.56v1.18h.04a2.8 2.8 0 0 1 2.52-1.39c2.7 0 3.21 1.78 3.21 4.1Z" />
                </svg>
              </a>
              <a
                href="https://github.com/Soumyajit-manna"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PulseHub on GitHub"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.75-1.32-3.75-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.47-.28-5.06-1.24-5.06-5.51 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.28-2.6 5.22-5.08 5.5.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="pulse-footer__bottom">
          <span>© {new Date().getFullYear()} PulseHub. All rights reserved.</span>
          <span className="pulse-footer__credit">
            <span className="pulse-footer__credit-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M2.5 12h5l2.2-5.3 4.1 10.6 2.5-6H21.5" />
              </svg>
            </span>
            <span>
              Designed &amp; developed by <strong>Soumyajit Manna</strong>
            </span>
          </span>
          <span className="pulse-footer__made">Good care. Better days.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
