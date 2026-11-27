import { useContext, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import './AdminPages.css'

const availabilityFilters = [
  { key: 'all', label: 'All doctors' },
  { key: 'available', label: 'Available' },
  { key: 'unavailable', label: 'Unavailable' },
]

const getInitials = (name) => String(name || 'Doctor')
    .replace(/^Dr\.?\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

const getExperienceYears = (experience) => {
  const value = Number.parseInt(String(experience || ''), 10)
  return Number.isNaN(value) ? 0 : value
}

const DoctorsList = () => {
  const {
    doctors,
    aToken,
    getAllDoctors,
    changeAvailability,
    deleteDoctor,
    doctorsLoading,
    doctorsError,
  } = useContext(AdminContext)
  const { currency } = useContext(AppContext)
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [speciality, setSpeciality] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [changingId, setChangingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    if (aToken) getAllDoctors()
  }, [aToken, getAllDoctors])

  const counts = useMemo(() => ({
    all: doctors.length,
    available: doctors.filter((doctor) => doctor.available).length,
    unavailable: doctors.filter((doctor) => !doctor.available).length,
  }), [doctors])

  const specialities = useMemo(() => [
    ...new Set(doctors.map((doctor) => doctor.speciality).filter(Boolean)),
  ].sort((first, second) => first.localeCompare(second)), [doctors])

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matchingDoctors = doctors.filter((doctor) => {
      if (activeFilter === 'available' && !doctor.available) return false
      if (activeFilter === 'unavailable' && doctor.available) return false
      if (speciality !== 'all' && doctor.speciality !== speciality) return false
      if (!query) return true
      const searchableValues = [
        doctor.name,
        doctor.email,
        doctor.speciality,
        doctor.degree,
        doctor.experience,
        doctor.address?.line1,
        doctor.address?.line2,
      ]
      return searchableValues.some((value) => String(value || '').toLowerCase().includes(query))
    })

    return [...matchingDoctors].sort((first, second) => {
      if (sortBy === 'fee-asc') return Number(first.fees || 0) - Number(second.fees || 0)
      if (sortBy === 'experience-desc') return getExperienceYears(second.experience) - getExperienceYears(first.experience)
      return String(first.name || '').localeCompare(String(second.name || ''))
    })
  }, [doctors, activeFilter, search, speciality, sortBy])

  const handleAvailabilityChange = async (doctorId) => {
    setChangingId(doctorId)
    try {
      await changeAvailability(doctorId)
    } finally {
      setChangingId(null)
    }
  }

  const handleDeleteDoctor = async (doctor) => {
    const confirmed = window.confirm(
      `Delete ${doctor.name || 'this doctor'}'s profile? It will be removed from the patient directory and database. Appointment history will be kept. This cannot be undone.`
    )
    if (!confirmed) return

    setDeletingId(doctor._id)
    try {
      await deleteDoctor(doctor._id)
    } finally {
      setDeletingId(null)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setSpeciality('all')
    setActiveFilter('all')
  }

  return (
    <main className="admin-doctors">
      <header className="admin-doctors__hero">
        <div className="admin-doctors__hero-copy">
          <p className="admin-doctors__eyebrow"><span aria-hidden="true" /> YOUR CARE TEAM</p>
          <h1>Meet your doctors.</h1>
          <p>Manage your providers, specialties, and booking availability in one place.</p>
        </div>
        <div className="admin-doctors__hero-actions">
          <button
            className="admin-doctors__refresh"
            type="button"
            onClick={getAllDoctors}
            disabled={doctorsLoading}
          >
            <svg className={doctorsLoading ? 'is-spinning' : ''} viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16 8a6 6 0 0 0-10.4-2L4 7.5M4 4v3.5h3.5M4 12a6 6 0 0 0 10.4 2l1.6-1.5M16 16v-3.5h-3.5" />
            </svg>
            {doctorsLoading ? 'Refreshing…' : 'Refresh team'}
          </button>
          <Link className="admin-doctors__add-link" to="/add-doctor">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M10 4v12m6-6H4" />
            </svg>
            Add doctor
          </Link>
        </div>
        <svg className="admin-doctors__hero-art" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <circle cx="152" cy="88" r="76" />
          <circle cx="152" cy="88" r="57" />
          <path d="M44 98h44l15-32 19 63 17-39 11 8h42" />
        </svg>
      </header>

      <section className="admin-doctors__stats" aria-label="Doctor availability overview">
        {availabilityFilters.map((filter) => (
          <button
            className={`admin-doctor-stat admin-doctor-stat--${filter.key}${activeFilter === filter.key ? ' is-active' : ''}`}
            type="button"
            key={filter.key}
            aria-pressed={activeFilter === filter.key}
            onClick={() => setActiveFilter(filter.key)}
          >
            <span>{filter.label}</span>
            <strong>{counts[filter.key]}</strong>
            <span className="admin-doctor-stat__indicator" aria-hidden="true" />
          </button>
        ))}
      </section>

      {doctorsError && doctors.length > 0 && (
        <p className="admin-dashboard__refresh-note" role="status">
          We couldn&apos;t refresh your care team. Showing the information loaded earlier.
          <button type="button" onClick={getAllDoctors}>Refresh list</button>
        </p>
      )}

      <section className="admin-doctors__directory" aria-labelledby="doctor-directory-title">
        <header className="admin-doctors__directory-heading">
          <div>
            <p className="admin-doctors__directory-eyebrow">PROVIDER DIRECTORY</p>
            <h2 id="doctor-directory-title">Care team</h2>
          </div>
          <span className="admin-doctors__results">
            Showing <strong>{filteredDoctors.length}</strong> of {counts.all}
          </span>
        </header>

        <div className="admin-doctors__toolbar">
          <label className="admin-doctors__search">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.8" cy="8.8" r="5.8" />
              <path d="m13 13 4 4" />
            </svg>
            <span className="admin-visually-hidden" id="doctor-search-label">Search doctors</span>
            <input
              type="search"
              aria-labelledby="doctor-search-label"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, specialty, or email"
            />
            {search && (
              <button
                type="button"
                className="admin-doctors__search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                ×
              </button>
            )}
          </label>
          <label className="admin-doctors__select">
            <span>Specialty</span>
            <span className="admin-doctors__select-value" aria-hidden="true">
              {speciality === 'all' ? 'All specialties' : speciality}
            </span>
            <select
              aria-label="Filter by specialty"
              value={speciality}
              onChange={(event) => setSpeciality(event.target.value)}
            >
              <option value="all">All specialties</option>
              {specialities.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m6 8 4 4 4-4" />
            </svg>
          </label>
          <label className="admin-doctors__select admin-doctors__sort">
            <span>Sort by</span>
            <span className="admin-doctors__select-value" aria-hidden="true">
              {sortBy === 'fee-asc' ? 'Lowest fee' : sortBy === 'experience-desc' ? 'Experience' : 'Name'}
            </span>
            <select
              aria-label="Sort doctors"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="name">Name</option>
              <option value="fee-asc">Lowest fee</option>
              <option value="experience-desc">Experience</option>
            </select>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m6 8 4 4 4-4" />
            </svg>
          </label>
        </div>

        {doctorsLoading && doctors.length === 0 ? (
          <div className="admin-doctors__message" role="status">
            <span className="admin-appointments__spinner" aria-hidden="true" />
            Loading your care team…
          </div>
        ) : doctorsError && doctors.length === 0 ? (
          <div className="admin-doctors__message admin-doctors__message--error" role="alert">
            <strong>We couldn&apos;t load your care team.</strong>
            <span>Check your connection, then try again.</span>
            <button type="button" onClick={getAllDoctors}>Load doctors</button>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="admin-doctors__message">
            <span className="admin-doctors__empty-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="10" r="5" />
                <path d="M6 27v-2a10 10 0 0 1 20 0v2m-10-8v5m-2.5-2.5h5" />
              </svg>
            </span>
            <strong>{counts.all === 0 ? 'Your care team is ready to grow' : 'No doctors match these filters'}</strong>
            <span>
              {counts.all === 0
                ? 'Add your first doctor to start building your provider directory.'
                : 'Try a different search, specialty, or availability filter.'}
            </span>
            {counts.all === 0 ? (
              <Link to="/add-doctor" className="admin-doctors__empty-link">Add your first doctor</Link>
            ) : (
              <button type="button" className="admin-doctors__clear" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        ) : (
          <div className="admin-doctors__grid">
            {filteredDoctors.map((doctor) => (
              <article className="admin-doctor-card" key={doctor._id}>
                <div className="admin-doctor-card__top">
                  <span className="admin-doctor-card__avatar-shell">
                    <span className="admin-doctor-card__avatar-fallback" aria-hidden="true">
                      {getInitials(doctor.name)}
                    </span>
                    {doctor.image && (
                      <img
                        className="admin-doctor-card__avatar"
                        src={doctor.image}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.style.visibility = 'hidden'
                        }}
                      />
                    )}
                  </span>
                  <span className={`admin-doctor-card__status${doctor.available ? ' is-available' : ''}`}>
                    <span aria-hidden="true" />
                    {doctor.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div className="admin-doctor-card__identity">
                  <h3>{doctor.name || 'Doctor'}</h3>
                  <p>{doctor.speciality || 'Specialty not set'}</p>
                </div>
                <div className="admin-doctor-card__credentials">
                  <span>{doctor.degree || 'Degree not listed'}</span>
                  <span>{doctor.experience || 'Experience not listed'}</span>
                </div>
                <p className="admin-doctor-card__about">
                  {doctor.about || 'A dedicated member of the care team.'}
                </p>
                <div className="admin-doctor-card__details">
                  <span>
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M10 17s6-4.1 6-9a6 6 0 1 0-12 0c0 4.9 6 9 6 9Z" />
                      <circle cx="10" cy="8" r="2" />
                    </svg>
                    {doctor.address?.line1 || 'Clinic address not listed'}
                  </span>
                  <strong>{currency}{doctor.fees ?? 0}<small> / visit</small></strong>
                </div>
                {doctor.email && <p className="admin-doctor-card__email">{doctor.email}</p>}
                <footer className="admin-doctor-card__footer">
                  <span>Booking availability</span>
                  <label className="admin-doctor-card__switch">
                    <input
                      type="checkbox"
                      checked={Boolean(doctor.available)}
                      disabled={changingId === doctor._id}
                      aria-label={`${doctor.available ? 'Disable' : 'Enable'} bookings for ${doctor.name || 'doctor'}`}
                      onChange={() => handleAvailabilityChange(doctor._id)}
                    />
                    <span className="admin-doctor-card__switch-track" aria-hidden="true" />
                  </label>
                </footer>
                <button
                  className="admin-doctor-card__delete"
                  type="button"
                  disabled={deletingId === doctor._id}
                  onClick={() => handleDeleteDoctor(doctor)}
                >
                  {deletingId === doctor._id ? 'Deleting profile…' : 'Delete doctor profile'}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default DoctorsList
