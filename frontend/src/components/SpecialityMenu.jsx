import { specialityData } from "../assets/assets";
import { Link } from "react-router-dom";
import "./SpecialityMenu.css";

const specialityIcons = {
  "General physician": (
    <>
      <circle cx="32" cy="32" r="29" fill="#E7F5F1" />
      <path d="M21 17v13a11 11 0 0 0 22 0V17" stroke="#178E86" strokeWidth="4" strokeLinecap="round" />
      <circle cx="21" cy="17" r="4" fill="#fff" stroke="#178E86" strokeWidth="2.5" />
      <circle cx="43" cy="17" r="4" fill="#fff" stroke="#178E86" strokeWidth="2.5" />
      <path d="M32 41v3a8 8 0 0 0 8 8h2" stroke="#178E86" strokeWidth="3" strokeLinecap="round" />
      <circle cx="46" cy="52" r="4" fill="#78D9C6" stroke="#178E86" strokeWidth="2" />
    </>
  ),
  Gynecologist: (
    <>
      <circle cx="32" cy="32" r="29" fill="#FFF0F1" />
      <path d="M32 49S12 36 12 24a10 10 0 0 1 20-4 10 10 0 0 1 20 4c0 12-20 25-20 25Z" fill="#F4C4CC" />
      <path d="M32 22v15m-7.5-7.5h15" stroke="#A85870" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="48" cy="15" r="4" fill="#F2A9B7" />
    </>
  ),
  Dermatologist: (
    <>
      <circle cx="32" cy="32" r="29" fill="#FFF2E8" />
      <path d="M32 14c-10 0-17 8-17 19v2c0 11 7 18 17 18s17-7 17-18v-2c0-11-7-19-17-19Z" fill="#F4D6BF" />
      <path d="M16 28c1-10 7-17 16-17s15 6 16 16c-4-1-8-4-10-8-4 5-12 8-22 9Z" fill="#53616A" />
      <path d="M24 34h.01M40 34h.01M27 42c3 2 7 2 10 0" stroke="#72564A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m49 13 1.2 3.1 3.1 1.2-3.1 1.2-1.2 3.1-1.2-3.1-3.1-1.2 3.1-1.2 1.2-3.1Z" fill="#E8A76B" />
    </>
  ),
  Pediatricians: (
    <>
      <circle cx="32" cy="32" r="29" fill="#FFF5D9" />
      <circle cx="20" cy="23" r="8" fill="#E7B38D" />
      <circle cx="44" cy="23" r="8" fill="#E7B38D" />
      <path d="M15 31a17 17 0 0 1 34 0v4a17 17 0 0 1-34 0v-4Z" fill="#F1C8A7" />
      <path d="M21 34h.01M43 34h.01" stroke="#55463F" strokeWidth="4" strokeLinecap="round" />
      <path d="M27 42c3 3 7 3 10 0" stroke="#A6655B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M15 30c2-9 7-15 17-15s15 6 17 15c-4-1-8-4-10-8-6 4-14 6-24 8Z" fill="#66524B" />
    </>
  ),
  Neurologist: (
    <>
      <circle cx="32" cy="32" r="29" fill="#EFEEFF" />
      <path d="M31 15a9 9 0 0 0-15 7 8 8 0 0 0-3 13 8 8 0 0 0 9 12h9V15Z" fill="#C9C8F3" />
      <path d="M33 15a9 9 0 0 1 15 7 8 8 0 0 1 3 13 8 8 0 0 1-9 12h-9V15Z" fill="#D9D7FA" />
      <path d="M32 16v31M21 24h7m-12 8h11m16-8h-7m12 8H37m-9 6h8" stroke="#6867B1" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="24" cy="24" r="2" fill="#8A88D0" />
      <circle cx="41" cy="24" r="2" fill="#8A88D0" />
    </>
  ),
  Gastroenterologist: (
    <>
      <circle cx="32" cy="32" r="29" fill="#E8F4FB" />
      <path d="M26 13c4 0 6 4 5 10-1 6 1 9 6 8 7-1 13 3 13 10s-6 12-14 12H27c-11 0-18-7-18-16 0-7 4-12 11-14 4-1 4-10 6-10Z" fill="#B7E3DE" stroke="#378C89" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 38c3-2 6-2 9 0m-7 7h12" stroke="#378C89" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="45" cy="20" r="3" fill="#74C8BA" />
    </>
  ),
};

const SpecialityMenu = () => {
  return (
    <section className="speciality-section" id="speciality" aria-labelledby="speciality-title">
      <div className="speciality-section__story">
        <p className="speciality-section__eyebrow">
          <span />
          SPECIALIST CARE
        </p>
        <h2 id="speciality-title">
          Find the right
          <br />
          <span>kind of care.</span>
        </h2>
        <p className="speciality-section__intro">
          From everyday health to specialist support, explore care that feels right for you.
        </p>
        <div className="speciality-section__count">
          <strong>{String(specialityData.length).padStart(2, "0")}</strong>
          <span>
            areas of care
            <br />
            to explore
          </span>
        </div>
      </div>

      <nav className="speciality-section__directory" aria-label="Browse medical specialities">
        <p className="speciality-section__directory-label">
          Choose a speciality
          <span>01 - {String(specialityData.length).padStart(2, "0")}</span>
        </p>
        <div className="speciality-section__list">
          {specialityData.map((item, index) => (
            <Link
              onClick={() => window.scrollTo(0, 0)}
              className="speciality-link"
              key={item.speciality}
              to={`/doctors/${item.speciality}`}
              style={{ animationDelay: `${index * 65}ms` }}
            >
              <span className="speciality-link__number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="speciality-link__icon" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  {specialityIcons[item.speciality]}
                </svg>
              </span>
              <span className="speciality-link__name">{item.speciality}</span>
              <svg className="speciality-link__arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </Link>
          ))}
        </div>
      </nav>
    </section>
  );
};

export default SpecialityMenu;
