import { Link, useNavigate } from "react-router-dom";
import doctorPhoto from "../assets/pulsehub-doctor-photo.jpg";
import doctorAvatar from "../assets/pulsehub-doctor-avatar.svg";
import "./Banner.css";

const Banner = () => {
  const navigate = useNavigate();

  return (
    <section className="appointment-cta" aria-labelledby="appointment-cta-title">
      <div className="appointment-cta__glow" aria-hidden="true" />
      <div className="appointment-cta__copy">
        <p className="appointment-cta__eyebrow">
          <span className="appointment-cta__pulse" aria-hidden="true" />
          CARE THAT MOVES WITH YOU
        </p>
        <h2 id="appointment-cta-title">
          Your health,
          <br />
          <span>in good hands.</span>
        </h2>
        <p className="appointment-cta__description">
          Find your fit from 100+ trusted doctors and book your next appointment
          with confidence.
        </p>

        <div className="appointment-cta__actions">
          <button
            type="button"
            className="appointment-cta__button"
            onClick={() => {
              navigate("/login");
              window.scrollTo(0, 0);
            }}
          >
            Create your account
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </button>
          <Link to="/doctors" className="appointment-cta__link">
            Meet our doctors
          </Link>
        </div>

        <div className="appointment-cta__assurance">
          <span className="appointment-cta__check" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="m3.5 8.2 2.8 2.7 6.2-6.1" />
            </svg>
          </span>
          A simpler way to put your health first
        </div>
      </div>

      <div className="appointment-cta__art">
        <div className="appointment-cta__photo-frame">
          <img
            className="appointment-cta__doctor"
            src={doctorPhoto}
            alt="Doctor in a white coat, ready to help"
          />
          <span className="appointment-cta__photo-shade" aria-hidden="true" />
        </div>
        <div className="appointment-cta__floating-card appointment-cta__floating-card--doctors">
          <img
            className="appointment-cta__avatar"
            src={doctorAvatar}
            alt=""
          />
          <span>
            <strong>100+ trusted doctors</strong>
            <small>Care for every stage of life</small>
          </span>
        </div>
        <div className="appointment-cta__floating-card appointment-cta__floating-card--booking">
          <span className="appointment-cta__booking-dot" aria-hidden="true" />
          Appointments, made easy
        </div>
      </div>
    </section>
  );
};

export default Banner;
