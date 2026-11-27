import { useContext, useEffect, useMemo, useState } from 'react'
import { AppContext } from '../../context/AppContext'
import { DoctorContext } from '../../context/DoctorContext'
import './DoctorPages.css'

const statusOptions = [
  { key: 'all', label: 'All appointments' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const getStatus = (appointment) => {
  if (appointment.cancelled) return 'cancelled'
  if (appointment.isCompleted) return 'completed'
  return 'upcoming'
}

const getInitials = (name = '') => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0])
  .join('')
  .toUpperCase() || 'P'

const formatAppointmentDate = (appointment, slotDateFormat) => {
  const date = typeof appointment.slotDate === 'string'
    ? slotDateFormat(appointment.slotDate)
    : 'Date to be confirmed'
  return appointment.slotTime ? `${date} · ${appointment.slotTime}` : date
}

const DoctorAppointments = () => {
  const {
    dToken,
    appointments,
    getAppointments,
    completeAppointment,
    cancelAppointment,
    appointmentsLoading,
    appointmentsError,
  } = useContext(DoctorContext)
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext)
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('soonest')
  const [changingId, setChangingId] = useState(null)

  useEffect(() => {
    if (dToken) getAppointments()
  }, [dToken, getAppointments])

  const counts = useMemo(() => appointments.reduce((result, appointment) => {
    result[getStatus(appointment)] += 1
    result.all += 1
    return result
  }, { all: 0, upcoming: 0, completed: 0, cancelled: 0 }), [appointments])

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matchingAppointments = appointments.filter((appointment) => {
      const status = getStatus(appointment)
      if (activeFilter !== 'all' && status !== activeFilter) return false
      if (!query) return true

      const patient = appointment.userData || {}
      return [
        patient.name,
        patient.email,
        appointment.slotDate,
        appointment.slotTime,
      ].some((value) => String(value || '').toLowerCase().includes(query))
    })

    return matchingAppointments.sort((first, second) => {
      if (sortBy === 'latest') return Number(second.date || 0) - Number(first.date || 0)
      if (sortBy === 'patient') {
        return String(first.userData?.name || '').localeCompare(String(second.userData?.name || ''))
      }
      return Number(first.date || 0) - Number(second.date || 0)
    })
  }, [appointments, activeFilter, search, sortBy])

  const handleAppointmentAction = async (action, appointmentId) => {
    setChangingId(appointmentId)
    await action(appointmentId)
    setChangingId(null)
  }

  const clearFilters = () => {
    setActiveFilter('all')
    setSearch('')
    setSortBy('soonest')
  }

  return (
    <main className="doctor-page">
      <header className="doctor-page__hero">
        <div className="doctor-page__hero-copy">
          <p className="doctor-page__eyebrow"><span aria-hidden="true" /> YOUR DAILY RHYTHM</p>
          <h1>Appointments, made clearer.</h1>
          <p>Find the right visit quickly and keep your patient schedule moving smoothly.</p>
        </div>
        <div className="doctor-page__hero-actions">
          <button
            className="doctor-page__button doctor-page__button--light"
            type="button"
            onClick={getAppointments}
            disabled={appointmentsLoading}
          >
            <svg viewBox="0 0 20 20"><path d="M16.5 8a6.5 6.5 0 0 0-11.2-2L3.5 8m0-4v4h4m-4 4a6.5 6.5 0 0 0 11.2 2l1.8-2m0 4v-4h-4" /></svg>
            {appointmentsLoading ? 'Refreshing…' : 'Refresh schedule'}
          </button>
        </div>
      </header>

      <section className="doctor-appointment-filters" aria-label="Appointment status filters">
        {statusOptions.map((option) => (
          <button
            className={`doctor-appointment-filter${activeFilter === option.key ? ' is-active' : ''}`}
            type="button"
            key={option.key}
            aria-pressed={activeFilter === option.key}
            onClick={() => setActiveFilter(option.key)}
          >
            <span>{option.label}</span>
            <strong>{counts[option.key]}</strong>
          </button>
        ))}
      </section>

      <section className="doctor-panel" aria-labelledby="doctor-appointments-title">
        <header className="doctor-panel__header">
          <div>
            <p className="doctor-panel__eyebrow">PATIENT SCHEDULE</p>
            <h2 id="doctor-appointments-title">Your appointments</h2>
          </div>
          <span className="doctor-page__result-count">
            Showing <strong>{filteredAppointments.length}</strong> of {appointments.length}
          </span>
        </header>

        <div className="doctor-appointments-toolbar">
          <label className="doctor-search">
            <svg viewBox="0 0 20 20"><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13 13 4 4" /></svg>
            <input
              type="search"
              aria-label="Search appointments"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search patient, date, or time"
            />
          </label>
          <label className="doctor-sort">
            <span>Sort by</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="soonest">Soonest first</option>
              <option value="latest">Latest first</option>
              <option value="patient">Patient name</option>
            </select>
            <svg viewBox="0 0 20 20"><path d="m6 8 4 4 4-4" /></svg>
          </label>
        </div>

        {appointmentsError && appointments.length > 0 && (
          <div className="doctor-inline-alert" role="status">
            <span>We couldn&apos;t refresh your schedule. Showing the appointments loaded earlier.</span>
            <button type="button" onClick={getAppointments}>Refresh schedule</button>
          </div>
        )}

        {appointmentsLoading && appointments.length === 0 ? (
          <div className="doctor-state" role="status">
            <span className="doctor-spinner" aria-hidden="true" />
            <strong>Loading your schedule</strong>
            <span>Your appointments will be ready in a moment.</span>
          </div>
        ) : appointmentsError && appointments.length === 0 ? (
          <div className="doctor-state doctor-state--error" role="alert">
            <span className="doctor-state__icon" aria-hidden="true">!</span>
            <strong>We couldn&apos;t load your appointments.</strong>
            <span>Check your connection and try again.</span>
            <button className="doctor-page__button doctor-page__button--primary" type="button" onClick={getAppointments}>
              Load appointments
            </button>
          </div>
        ) : filteredAppointments.length > 0 ? (
          <div className="doctor-appointment-list" aria-live="polite">
            {filteredAppointments.map((appointment, index) => {
              const patient = appointment.userData || {}
              const patientName = patient.name || 'Patient'
              const age = patient.dob ? calculateAge(patient.dob) : null
              const status = getStatus(appointment)
              const appointmentId = appointment._id || `${patientName}-${appointment.slotDate}-${index}`

              return (
                <article className="doctor-appointment-card" key={appointmentId}>
                  <div className="doctor-appointment-card__head">
                    <div className="doctor-avatar">
                      <span>{getInitials(patientName)}</span>
                      {patient.image && (
                        <img src={patient.image} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} />
                      )}
                    </div>
                    <div className="doctor-appointment-card__identity">
                      <h3>{patientName}</h3>
                      <p>{patient.email || 'Patient details'}</p>
                    </div>
                    <span className={`doctor-status doctor-status--${status}`}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>
                  <div className="doctor-appointment-card__details">
                    <div className="doctor-appointment-detail">
                      <span>Appointment</span>
                      <strong>{formatAppointmentDate(appointment, slotDateFormat)}</strong>
                    </div>
                    <div className="doctor-appointment-detail">
                      <span>Patient age</span>
                      <strong>{Number.isFinite(age) ? `${age} years` : 'Not provided'}</strong>
                    </div>
                    <div className="doctor-appointment-detail">
                      <span>Payment</span>
                      <strong className={`doctor-payment${appointment.payment ? '' : ' doctor-payment--cash'}`}>
                        {appointment.payment ? 'Paid online' : 'Pay at clinic'}
                      </strong>
                    </div>
                    <div className="doctor-appointment-detail">
                      <span>Consultation fee</span>
                      <strong>{currency}{Number(appointment.amount || 0).toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                  <footer className="doctor-appointment-card__footer">
                    <span className="doctor-appointment-detail__note">
                      {status === 'upcoming' ? 'Please review this visit before your next consultation.' : 'Appointment record'}
                    </span>
                    {status === 'upcoming' && (
                      <div className="doctor-appointment-card__actions">
                        <button
                          className="doctor-appointment-action"
                          type="button"
                          disabled={changingId === appointment._id}
                          onClick={() => handleAppointmentAction(completeAppointment, appointment._id)}
                        >
                          <svg viewBox="0 0 20 20"><path d="m4 10 4 4 8-8" /></svg>
                          {changingId === appointment._id ? 'Saving…' : 'Mark completed'}
                        </button>
                        <button
                          className="doctor-appointment-action doctor-appointment-action--cancel"
                          type="button"
                          disabled={changingId === appointment._id}
                          onClick={() => handleAppointmentAction(cancelAppointment, appointment._id)}
                        >
                          Cancel visit
                        </button>
                      </div>
                    )}
                  </footer>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="doctor-state doctor-state--compact">
            <span className="doctor-state__icon" aria-hidden="true">⌕</span>
            <strong>{appointments.length ? 'No matching appointments.' : 'Your schedule is clear.'}</strong>
            <span>{appointments.length ? 'Try another search or status filter.' : 'New patient visits will appear here when booked.'}</span>
            {appointments.length > 0 && (
              <button className="doctor-page__button doctor-page__button--quiet" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

export default DoctorAppointments
