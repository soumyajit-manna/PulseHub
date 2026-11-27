import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import heroConsultation from "../assets/pulsehub-hero-consultation.jpg";
import "./Header.css";

const Header = () => {
  return (
    <section className="pulse-hero" aria-labelledby="pulse-hero-title">
      <div className="pulse-hero__copy">
        <p className="pulse-hero__eyebrow">
          <span aria-hidden="true" />
          A SIMPLER WAY TO SEE A DOCTOR
        </p>
        <h1 id="pulse-hero-title">
          Care that fits
          <br />
          <span>real life.</span>
        </h1>
        <p className="pulse-hero__description">
          Meet trusted doctors, find the right care, and book your next
          appointment in just a few clicks.
        </p>

        <div className="pulse-hero__actions">
          <Link to="/doctors" className="pulse-hero__primary">
            Find your doctor
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </Link>
          <a href="#speciality" className="pulse-hero__secondary">
            Explore specialities
          </a>
        </div>

        <div className="pulse-hero__trust">
          <img src={assets.group_profiles} alt="" />
          <span className="pulse-hero__trust-copy">
            <strong>100+ trusted doctors</strong>
            <small>Care for every stage of life</small>
          </span>
        </div>
      </div>

      <div className="pulse-hero__visual">
        <div className="pulse-hero__frame">
          <span className="pulse-hero__visual-label">
            <span aria-hidden="true" />
            CARE, CONNECTED
          </span>
          <img
            className="pulse-hero__photo"
            src={heroConsultation}
            alt="Doctor discussing care with a patient in a clinic"
            loading="eager"
          />
          <div className="pulse-hero__note">
            <span className="pulse-hero__note-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M7.5 3.75v3m9-3v3m-12 3h15m-13.5-4.5h12a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 6 18.75v-12a1.5 1.5 0 0 1 1.5-1.5Z" />
                <path d="m9 14 2 2 4-4" />
              </svg>
            </span>
            <span>
              <strong>Appointments, made easy</strong>
              <small>Find care in a few taps</small>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Header;
