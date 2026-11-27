import { Link } from 'react-router-dom'
import aboutDigitalCare from '../assets/about-digital-care-unsplash.jpg'
import './About.css'

const values = [
  {
    number: '01',
    title: 'Make the first step easier',
    description:
      'Find a doctor and book a visit without making healthcare feel like another chore.',
  },
  {
    number: '02',
    title: 'Put people before process',
    description:
      'A thoughtful experience should feel clear, calm, and respectful of your time.',
  },
  {
    number: '03',
    title: 'Keep care within reach',
    description:
      'Bring helpful choices together so you can focus on what matters: feeling well.',
  },
]

const About = () => {
  return (
    <main className="pulse-about">
      <section className="pulse-about__hero" aria-labelledby="pulse-about-title">
        <div className="pulse-about__intro">
          <p className="pulse-about__eyebrow">
            <span aria-hidden="true" />
            THE STORY BEHIND PULSEHUB
          </p>
          <h1 id="pulse-about-title">
            Better care,
            <br />
            <span>without the runaround.</span>
          </h1>
          <p className="pulse-about__lead">
            Finding the right doctor should feel reassuring, not overwhelming.
            PulseHub makes it easier to explore your options and take the next
            step with confidence.
          </p>
          <div className="pulse-about__actions">
            <Link to="/doctors" className="pulse-about__primary">
              Find your doctor
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </Link>
            <a className="pulse-about__secondary" href="#our-approach">
              Get to know us
            </a>
          </div>
        </div>

        <div className="pulse-about__visual">
          <img
            src={aboutDigitalCare}
            alt="A doctor using a mobile phone, representing connected digital care"
            className="pulse-about__photo"
          />
          <div className="pulse-about__image-label">
            <span aria-hidden="true" />
            CARE, CONNECTED
          </div>
          <div className="pulse-about__image-note">
            <span className="pulse-about__note-mark" aria-hidden="true">
              +
            </span>
            <span>
              <strong>Healthcare, made more human</strong>
              <small>Here for your next step</small>
            </span>
          </div>
        </div>
      </section>

      <section
        className="pulse-about__approach"
        id="our-approach"
        aria-labelledby="pulse-about-approach-title"
      >
        <p className="pulse-about__section-label">A MORE HUMAN WAY TO GET CARE</p>
        <div>
          <h2 id="pulse-about-approach-title">
            Your health is personal.
            <br />
            Getting care should be, too.
          </h2>
          <p>
            We bring doctor discovery and appointment booking into one simple
            experience. So whether you are planning a routine check-up or looking
            for help today, you can spend less time figuring out where to start
            and more time focusing on yourself.
          </p>
        </div>
      </section>

      <section className="pulse-about__values" aria-labelledby="pulse-about-values-title">
        <div className="pulse-about__values-heading">
          <p className="pulse-about__section-label">WHAT MATTERS TO US</p>
          <h2 id="pulse-about-values-title">
            Good care starts
            <br />
            with a better experience.
          </h2>
        </div>
        <div className="pulse-about__value-list">
          {values.map((value) => (
            <article className="pulse-about__value" key={value.number}>
              <span className="pulse-about__value-number">{value.number}</span>
              <div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
              <span className="pulse-about__value-arrow" aria-hidden="true">
                ↗
              </span>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default About
