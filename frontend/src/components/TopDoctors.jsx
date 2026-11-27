import { useContext } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import "./TopDoctors.css";

const TopDoctors = () => {
  const { doctors, doctorsLoading } = useContext(AppContext);
  const featuredDoctors = doctors.slice(0, 10);
  const doctorCount = doctorsLoading
    ? "--"
    : String(featuredDoctors.length).padStart(2, "0");

  return (
    <section
      className="top-doctors"
      aria-labelledby="top-doctors-title"
    >
      <header className="top-doctors__header">
        <div className="top-doctors__intro">
          <p className="top-doctors__eyebrow">
            <span aria-hidden="true" />
            THE PULSEHUB DIRECTORY
          </p>
          <h2 id="top-doctors-title">
            Care starts with the
            <br />
            <span>right doctor.</span>
          </h2>
          <p className="top-doctors__description">
            Meet trusted specialists ready to make your next step in care feel
            easier.
          </p>
        </div>

        <div className="top-doctors__header-action">
          <div
            className="top-doctors__count"
            aria-label={
              doctorsLoading ? "Loading doctor count" : `${doctorCount} doctors`
            }
          >
            <strong>{doctorCount}</strong>
            <span>doctors<br />to explore</span>
          </div>
          <Link
            to="/doctors"
            className="top-doctors__browse"
            onClick={() => window.scrollTo(0, 0)}
          >
            Browse all doctors
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </Link>
        </div>
      </header>

      {doctorsLoading ? (
        <div
          className="top-doctors__loading"
          role="status"
          aria-live="polite"
          aria-label="Loading doctor directory"
        >
          <div className="top-doctors__loading-message">
            <span className="top-doctors__spinner" aria-hidden="true" />
            <span>
              <strong>Finding trusted doctors</strong>
              <small>
                Loading the directory. This may take a little while on a slower
                connection.
              </small>
            </span>
          </div>
          <div className="top-doctors__skeleton-grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="top-doctors__skeleton-card" key={index}>
                <span className="top-doctors__skeleton-image" />
                <span className="top-doctors__skeleton-line" />
                <span className="top-doctors__skeleton-line is-short" />
              </div>
            ))}
          </div>
        </div>
      ) : featuredDoctors.length > 0 ? (
        <div className="top-doctors__grid">
          {featuredDoctors.map((doctor, index) => (
            <Link
              to={`/appointment/${doctor._id}`}
              onClick={() => window.scrollTo(0, 0)}
              className="top-doctors__card"
              key={doctor._id}
              aria-label={`Book an appointment with ${doctor.name}`}
            >
              <img
                className="top-doctors__photo"
                src={doctor.image}
                alt={`Portrait of ${doctor.name}`}
                loading="lazy"
              />
              <span className="top-doctors__number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span
                className={`top-doctors__availability${doctor.available ? " is-available" : " is-unavailable"}`}
              >
                <span aria-hidden="true" />
                {doctor.available ? "Available" : "Not available"}
              </span>
              <span className="top-doctors__details">
                <span className="top-doctors__speciality">{doctor.speciality}</span>
                <strong>{doctor.name}</strong>
                <span className="top-doctors__card-action">
                  Book appointment
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M4 10h12m-5-5 5 5-5 5" />
                  </svg>
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="top-doctors__empty" role="status">
          <span className="top-doctors__empty-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <path d="M4 21h8l4-9 7 17 4-9h9" />
            </svg>
          </span>
          <div>
            <span className="top-doctors__empty-label">DIRECTORY STATUS</span>
            <strong>Doctor profiles are unavailable right now.</strong>
            <p>Check back shortly or browse the full doctor directory.</p>
          </div>
        </div>
      )}
    </section>
  );
};

export default TopDoctors;
