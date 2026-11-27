import { useContext, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import './AdminPages.css'
import './PatientManagement.css'

const filters = [
  { key: 'all', label: 'All visits' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const getStatus = (appointment) => {
  if (appointment.cancelled) return { key: 'cancelled', label: 'Cancelled' }
  if (appointment.isCompleted) return { key: 'completed', label: 'Completed' }
  return { key: 'upcoming', label: 'Upcoming' }
}

const getDateValue = (slotDate) => {
  const [day, month, year] = String(slotDate || '').split('_').map(Number)
  if (!day || !month || !year) return 0
  const date = new Date(year, month - 1, day)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

const PatientHistory = () => {
  const {
    aToken,
    patients,
    patientsLoading,
    patientsError,
    getAllPatients,
    appointments,
    appointmentsLoading,
    appointmentsError,
    getAllAppointments,
  } = useContext(AdminContext)
  const { currency, slotDateFormat } = useContext(AppContext)
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedPatientId = searchParams.get('patientId') || 'all'
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (aToken) {
      getAllPatients()
      getAllAppointments()
    }
  }, [aToken, getAllPatients, getAllAppointments])

  const selectedPatient = patients.find((patient) => String(patient._id) === selectedPatientId)

  const patientAppointments = useMemo(() => appointments.filter((appointment) => {
    if (selectedPatientId === 'all') return true
    return String(appointment.userId || '') === selectedPatientId
      || (selectedPatient?.email && String(appointment.userData?.email || '').toLowerCase() === selectedPatient.email.toLowerCase())
  }), [appointments, selectedPatientId, selectedPatient])

  const counts = useMemo(() => ({
    all: patientAppointments.length,
    upcoming: patientAppointments.filter((item) => getStatus(item).key === 'upcoming').length,
    completed: patientAppointments.filter((item) => getStatus(item).key === 'completed').length,
    cancelled: patientAppointments.filter((item) => getStatus(item).key === 'cancelled').length,
  }), [patientAppointments])

  const visibleAppointments = useMemo(() => {
    const query = search.trim().toLowerCase()
    return patientAppointments
      .filter((appointment) => {
        if (activeFilter !== 'all' && getStatus(appointment).key !== activeFilter) return false
        if (!query) return true
        return [
          appointment.userData?.name,
          appointment.userData?.email,
          appointment.docData?.name,
          appointment.docData?.speciality,
          appointment.slotDate,
          appointment.slotTime,
        ].some((value) => String(value || '').toLowerCase().includes(query))
      })
      .sort((first, second) => getDateValue(second.slotDate) - getDateValue(first.slotDate))
  }, [patientAppointments, activeFilter, search])

  const refreshing = appointmentsLoading || patientsLoading
  const refreshHistory = () => Promise.all([getAllAppointments(), getAllPatients()])
  const selectedPatientLabel = selectedPatient?.name || 'Selected patient'

  return (
    <main className="admin-appointments admin-patient-management">
      <header className="admin-appointments__hero admin-patient-history__hero">
        <div className="admin-appointments__hero-copy">
          <p className="admin-appointments__eyebrow"><span aria-hidden="true" /> PATIENT CARE RECORDS</p>
          <h1>Every visit, clearly recorded.</h1>
          <p>Review appointment activity by patient, provider, date, and visit status.</p>
          <span className="admin-appointments__today">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" />
              <path d="M10 5.5v4.8l3 1.8M3 3v4h4" />
            </svg>
            {selectedPatientId === 'all' ? 'Clinic-wide patient history' : `History for ${selectedPatientLabel}`}
          </span>
        </div>
        <div className="admin-appointments__hero-actions">
          <button
            className="admin-appointments__refresh"
            type="button"
            onClick={refreshHistory}
            disabled={refreshing}
          >
            <svg className={refreshing ? 'is-spinning' : ''} viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16 8a6 6 0 0 0-10.4-2L4 7.5M4 4v3.5h3.5M4 12a6 6 0 0 0 10.4 2l1.6-1.5M16 16v-3.5h-3.5" />
            </svg>
            {refreshing ? 'Refreshing…' : 'Refresh history'}
          </button>
          <Link className="admin-history__back-link" to="/patients">Patient directory</Link>
        </div>
        <svg className="admin-appointments__hero-art" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <circle cx="152" cy="88" r="76" />
          <circle cx="152" cy="88" r="57" />
          <path d="M44 98h44l15-32 19 63 17-39 11 8h42" />
        </svg>
      </header>

      <section className="admin-appointments__stats" aria-label="Patient appointment status" aria-live="polite">
        {filters.map((filter) => (
          <button
            className={`admin-appointment-stat admin-appointment-stat--${filter.key}${activeFilter === filter.key ? ' is-active' : ''}`}
            type="button"
            key={filter.key}
            aria-pressed={activeFilter === filter.key}
            onClick={() => setActiveFilter(filter.key)}
          >
            <span className="admin-appointment-stat__icon" aria-hidden="true">
              {filter.key === 'all' && <svg viewBox="0 0 24 24" fill="none"><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4m8-4v4M4 10h16" /></svg>}
              {filter.key === 'upcoming' && <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg>}
              {filter.key === 'completed' && <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" /><circle cx="12" cy="12" r="9" /></svg>}
              {filter.key === 'cancelled' && <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>}
            </span>
            <span className="admin-appointment-stat__copy">
              <span>{filter.label}</span>
              <strong>{appointmentsError && appointments.length === 0 ? '—' : counts[filter.key]}</strong>
            </span>
            <span className="admin-appointment-stat__indicator" aria-hidden="true" />
          </button>
        ))}
      </section>

      {patientsError && (
        <p className="admin-dashboard__refresh-note" role={patients.length > 0 ? 'status' : 'alert'}>
          {patients.length > 0
            ? 'The patient list could not be refreshed. Showing the last loaded list.'
            : 'We could not load the patient list. Appointment records are still available.'}
          <button type="button" onClick={getAllPatients}>Reload patients</button>
        </p>
      )}

      <section className="admin-appointments__panel" aria-labelledby="admin-patient-history-heading">
        <header className="admin-appointments__list-heading">
          <div>
            <p className="admin-appointments__list-eyebrow">VISIT TIMELINE</p>
            <h2 id="admin-patient-history-heading">
              {selectedPatientId === 'all' ? 'Patient appointment history' : `${selectedPatientLabel}’s appointments`}
            </h2>
          </div>
          <span className="admin-appointments__result-count">
            Showing <strong>{visibleAppointments.length}</strong> of {appointmentsError && appointments.length === 0 ? '—' : counts.all}
          </span>
        </header>

        <div className="admin-appointments__toolbar admin-patient-history__toolbar">
          <div className="admin-appointments__search">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13 13 4 4" /></svg>
            <label className="admin-visually-hidden" htmlFor="admin-history-search">Search appointment history</label>
            <input
              id="admin-history-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search patient, doctor, or date"
            />
            {search && (
              <button type="button" className="admin-appointments__search-clear" aria-label="Clear search" onClick={() => setSearch('')}>
                ×
              </button>
            )}
          </div>
          <label className="admin-patient-filter">
            <span>Patient</span>
            <select
              value={selectedPatientId}
              onChange={(event) => {
                const nextPatientId = event.target.value
                if (nextPatientId === 'all') {
                  setSearchParams({})
                } else {
                  setSearchParams({ patientId: nextPatientId })
                }
              }}
            >
              <option value="all">All patients</option>
              {selectedPatientId !== 'all' && !selectedPatient && (
                <option value={selectedPatientId}>Selected patient</option>
              )}
              {patients.map((patient) => (
                <option value={patient._id} key={patient._id}>{patient.name}</option>
              ))}
            </select>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m6 8 4 4 4-4" /></svg>
          </label>
        </div>

        {appointmentsLoading && appointments.length === 0 ? (
          <div className="admin-appointments__message" role="status">
            <span className="admin-appointments__spinner" aria-hidden="true" />
            Loading appointment history…
          </div>
        ) : appointmentsError && appointments.length === 0 ? (
          <div className="admin-appointments__message admin-appointments__message--error" role="alert">
            <strong>We couldn&apos;t load appointment history.</strong>
            <span>Check your connection, then try again.</span>
            <button type="button" onClick={getAllAppointments}>Load history</button>
          </div>
        ) : visibleAppointments.length === 0 ? (
          <div className="admin-appointments__message">
            <span className="admin-dashboard__empty-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><rect x="5" y="6" width="22" height="22" rx="3" /><path d="M10 4v5m12-5v5M5 12h22m-15 5h4m-4 5h8" /></svg>
            </span>
            <strong>{search || activeFilter !== 'all' ? 'No matching visits' : 'No appointment history yet'}</strong>
            <span>
              {search || activeFilter !== 'all'
                ? 'Try a different search or visit status.'
                : selectedPatientId === 'all'
                  ? 'Patient appointments will appear here when they are booked.'
                  : 'This patient has no appointment records yet.'}
            </span>
            {(search || activeFilter !== 'all') && (
              <button
                type="button"
                className="admin-appointments__clear"
                onClick={() => {
                  setSearch('')
                  setActiveFilter('all')
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="admin-appointments__table-wrap">
            <table className="admin-appointments__table admin-history__table">
              <thead>
                <tr>
                  <th scope="col">Patient</th>
                  <th scope="col">Doctor</th>
                  <th scope="col">Appointment date</th>
                  <th scope="col">Fee</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleAppointments.map((appointment) => {
                  const status = getStatus(appointment)
                  return (
                    <tr key={appointment._id}>
                      <td data-label="Patient">
                        <div className="admin-appointments__person">
                          <span className="admin-patient-avatar" aria-hidden="true">
                            {String(appointment.userData?.name || 'P').trim().slice(0, 1).toUpperCase()}
                          </span>
                          <span>
                            <strong>{appointment.userData?.name || 'Patient unavailable'}</strong>
                            <small>{appointment.userData?.email || 'Patient account'}</small>
                          </span>
                        </div>
                      </td>
                      <td data-label="Doctor">
                        <div className="admin-appointments__person admin-appointments__doctor">
                          {appointment.docData?.image && <img src={appointment.docData.image} alt="" />}
                          <span>
                            <strong>{appointment.docData?.name || 'Doctor unavailable'}</strong>
                            <small>{appointment.docData?.speciality || 'Care provider'}</small>
                          </span>
                        </div>
                      </td>
                      <td data-label="Appointment date">
                        <span className="admin-appointments__date">
                          <strong>{appointment.slotDate ? slotDateFormat(appointment.slotDate) : 'Date unavailable'}</strong>
                          <small>{appointment.slotTime || 'Time unavailable'}</small>
                        </span>
                      </td>
                      <td data-label="Fee">
                        <span className="admin-appointments__fee">
                          {currency}{Number(appointment.amount || 0).toLocaleString('en-IN')}
                          <small className={`admin-appointments__payment admin-appointments__payment--${appointment.payment ? 'paid' : 'due'}`}>
                            {appointment.payment ? 'Paid' : 'Payment due'}
                          </small>
                        </span>
                      </td>
                      <td data-label="Status">
                        <span className={`admin-status admin-status--${status.key}`}>{status.label}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default PatientHistory
