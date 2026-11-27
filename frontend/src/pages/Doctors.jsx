import { useContext, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { specialityData } from '../assets/assets'
import './Doctors.css'

const Doctors = () => {
  const { speciality } = useParams()
  const navigate = useNavigate()
  const { doctors, doctorsLoading } = useContext(AppContext)
  const [searchTerm, setSearchTerm] = useState('')

  const filteredDoctors = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return doctors.filter((doctor) => {
      const matchesSpeciality = !speciality || doctor.speciality === speciality
      const matchesSearch = !query
        || doctor.name.toLowerCase().includes(query)
        || doctor.speciality.toLowerCase().includes(query)

      return matchesSpeciality && matchesSearch
    })
  }, [doctors, searchTerm, speciality])

  const selectSpeciality = (value) => {
    navigate(value ? `/doctors/${encodeURIComponent(value)}` : '/doctors')
  }

  const clearFilters = () => {
    setSearchTerm('')
    selectSpeciality('')
  }

  const resultsHeading = speciality === 'Pediatricians'
    ? 'Find a pediatrician'
    : speciality
      ? `Find a ${speciality.toLowerCase()}`
      : 'Doctors for every next step'

  return (
    <main className="doctor-directory">
      <header className="doctor-directory__hero">
        <div className="doctor-directory__hero-copy">
          <p className="doctor-directory__eyebrow">
            <span aria-hidden="true" />
            THE PULSEHUB DIRECTORY
          </p>
          <h1>
            Find care that
            <br />
            <span>feels right.</span>
          </h1>
          <p className="doctor-directory__hero-description">
            Explore trusted specialists and take the next step toward feeling
            your best.
          </p>
        </div>

        <div className="doctor-directory__hero-aside" aria-label="Doctor directory">
          <span className="doctor-directory__orbit" aria-hidden="true" />
          <div className="doctor-directory__hero-stat">
            <span className="doctor-directory__stat-label">YOUR CARE, CONNECTED</span>
            <strong>{doctorsLoading ? '--' : String(doctors.length).padStart(2, '0')}</strong>
            <span className="doctor-directory__stat-caption">
              {doctors.length === 1 ? 'doctor to explore' : 'doctors to explore'}
            </span>
          </div>
          <svg className="doctor-directory__pulse-mark" viewBox="0 0 96 40" fill="none" aria-hidden="true">
            <path d="M2 21h20l8-15 14 29 11-22 8 8h31" />
          </svg>
        </div>
      </header>

      <section className="doctor-directory__controls" aria-label="Find a doctor">
        <div className="doctor-directory__search-row">
          <div className="doctor-directory__search" role="search" aria-label="Search doctors by name or speciality">
            <span className="doctor-directory__search-icon" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none">
                <circle cx="8.8" cy="8.8" r="5.8" />
                <path d="m13.2 13.2 4 4" />
              </svg>
            </span>
            <label className="doctor-directory__search-field" htmlFor="doctor-directory-search">
              <span>SEARCH DOCTORS</span>
              <input
                id="doctor-directory-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Name, speciality, or keyword"
              />
            </label>
            {searchTerm ? (
              <button
                className="doctor-directory__search-clear"
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear doctor search"
              >
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
                Clear
              </button>
            ) : (
              <span className="doctor-directory__search-hint" aria-hidden="true">INSTANT</span>
            )}
          </div>

          <p className="doctor-directory__result-count" aria-live="polite">
            <span className={`doctor-directory__result-indicator${doctorsLoading ? ' is-loading' : ''}`} aria-hidden="true" />
            {doctorsLoading ? (
              'Loading the directory…'
            ) : (
              <>
                <strong>{filteredDoctors.length}</strong>
                {filteredDoctors.length === 1 ? 'doctor found' : 'doctors found'}
              </>
            )}
          </p>
        </div>

        <div className="doctor-directory__filters" role="group" aria-label="Filter by speciality">
          <button
            type="button"
            className={`doctor-directory__filter${!speciality ? ' is-active' : ''}`}
            onClick={() => selectSpeciality('')}
            aria-pressed={!speciality}
          >
            All doctors
            <span>{doctors.length}</span>
          </button>
          {specialityData.map(({ speciality: name }, index) => {
            const count = doctors.filter((doctor) => doctor.speciality === name).length
            const isActive = speciality === name

            return (
              <button
                type="button"
                className={`doctor-directory__filter${isActive ? ' is-active' : ''}`}
                onClick={() => selectSpeciality(isActive ? '' : name)}
                aria-pressed={isActive}
                key={name}
              >
                <span className="doctor-directory__filter-index">{String(index + 1).padStart(2, '0')}</span>
                {name}
                <span>{count}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="doctor-directory__results" aria-labelledby="doctor-directory-results-title">
        <div className="doctor-directory__results-heading">
          <div>
            <p className="doctor-directory__results-kicker">
              <span aria-hidden="true" />
              {speciality ? 'SPECIALIST CARE' : 'MEET YOUR CARE TEAM'}
            </p>
            <h2 id="doctor-directory-results-title">
              {resultsHeading}
            </h2>
          </div>
          <span className="doctor-directory__results-note">
            {speciality ? 'Selected speciality' : 'Thoughtful care, closer to you'}
          </span>
        </div>

        {doctorsLoading ? (
          <div
            className="doctor-directory__grid doctor-directory__grid--loading"
            role="status"
            aria-label="Loading doctor directory"
            aria-live="polite"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <div className="doctor-directory__skeleton" key={index}>
                <span className="doctor-directory__skeleton-photo" />
                <span className="doctor-directory__skeleton-line" />
                <span className="doctor-directory__skeleton-line is-short" />
              </div>
            ))}
          </div>
        ) : filteredDoctors.length > 0 ? (
          <div className="doctor-directory__grid">
            {filteredDoctors.map((doctor, index) => (
              <Link
                to={`/appointment/${doctor._id}`}
                onClick={() => window.scrollTo(0, 0)}
                className="doctor-directory__card"
                key={doctor._id}
                aria-label={`View ${doctor.name}'s profile and book an appointment`}
              >
                <div className="doctor-directory__photo-wrap">
                  <img
                    className="doctor-directory__photo"
                    src={doctor.image}
                    alt={`Portrait of ${doctor.name}`}
                    loading="lazy"
                  />
                  <span className="doctor-directory__card-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`doctor-directory__availability${doctor.available ? ' is-available' : ' is-unavailable'}`}
                  >
                    <span aria-hidden="true" />
                    {doctor.available ? 'Available' : 'Not available'}
                  </span>
                </div>
                <div className="doctor-directory__card-info">
                  <span className="doctor-directory__card-speciality">{doctor.speciality}</span>
                  <h3>{doctor.name}</h3>
                  <span className="doctor-directory__card-link">
                    View profile &amp; book
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M4 10h12m-5-5 5 5-5 5" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="doctor-directory__empty" role="status">
            <span className="doctor-directory__empty-icon" aria-hidden="true">
              <svg viewBox="0 0 40 40" fill="none">
                <path d="M4 21h8l4-9 7 17 4-9h9" />
              </svg>
            </span>
            <div className="doctor-directory__empty-copy">
              <span className="doctor-directory__empty-kicker">DIRECTORY UPDATE</span>
              <h3>
                {doctors.length === 0
                  ? 'Doctor profiles are unavailable right now.'
                  : 'No doctors match those filters.'}
              </h3>
              <p>
                {doctors.length === 0
                  ? 'Please check back soon for available specialists.'
                  : 'Try another speciality or clear your search to see more doctors.'}
              </p>
            </div>
            {(searchTerm || speciality) && (
              <button className="doctor-directory__clear" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

export default Doctors
