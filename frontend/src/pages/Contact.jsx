import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import './Contact.css'

const Contact = () => {
  return (
    <main className="pulse-contact">
      <section className="pulse-contact__hero" aria-labelledby="pulse-contact-title">
        <div className="pulse-contact__copy">
          <p className="pulse-contact__eyebrow">
            <span aria-hidden="true" />
            CONTACT PULSEHUB
          </p>
          <h1 id="pulse-contact-title">
            Better care
            <br />
            starts with a <span>conversation.</span>
          </h1>
          <p className="pulse-contact__intro">
            Need a hand finding the right doctor or have a question about
            booking? Reach out directly. We are happy to help you find your next
            step.
          </p>

          <div
            className="pulse-contact__methods"
            role="group"
            aria-label="Contact options"
          >
            <a className="pulse-contact__method" href="mailto:mannasoumyajit47@gmail.com">
              <span className="pulse-contact__method-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3.75 6.75A1.5 1.5 0 0 1 5.25 5.25h13.5a1.5 1.5 0 0 1 1.5 1.5v10.5a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5V6.75Z" />
                  <path d="m4.5 6.75 7.5 6 7.5-6" />
                </svg>
              </span>
              <span className="pulse-contact__method-copy">
                <small>Send us an email</small>
                <strong>mannasoumyajit47@gmail.com</strong>
              </span>
              <svg className="pulse-contact__method-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </a>

            <a className="pulse-contact__method" href="tel:+919382869803">
              <span className="pulse-contact__method-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M7.1 3.75h2.5a1.5 1.5 0 0 1 1.46 1.16l.68 2.98a1.5 1.5 0 0 1-.75 1.66l-1.73.98a13.4 13.4 0 0 0 6.21 6.21l.98-1.73a1.5 1.5 0 0 1 1.66-.75l2.98.68a1.5 1.5 0 0 1 1.16 1.46v2.5a1.5 1.5 0 0 1-1.5 1.5h-.75C10.52 20.4 3.6 13.48 3.6 4.5v-.75a1.5 1.5 0 0 1 1.5-1.5H7.1Z" />
                </svg>
              </span>
              <span className="pulse-contact__method-copy">
                <small>Give us a call</small>
                <strong>+91 93828 69803</strong>
              </span>
              <svg className="pulse-contact__method-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </a>
          </div>

          <p className="pulse-contact__browse">
            Looking for a specialist?
            <Link to="/doctors">
              Explore doctors
              <span aria-hidden="true">↗</span>
            </Link>
          </p>
        </div>

        <figure className="pulse-contact__visual">
          <img
            src={assets.contact_image}
            alt="A doctor providing care to a young patient in a clinic"
            className="pulse-contact__photo"
          />
          <figcaption className="pulse-contact__photo-label">
            <span aria-hidden="true" />
            CARE STARTS WITH A CONVERSATION
          </figcaption>
        </figure>
      </section>
    </main>
  )
}

export default Contact
