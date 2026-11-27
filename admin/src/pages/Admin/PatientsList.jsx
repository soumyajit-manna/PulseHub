import { useContext, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import './AdminPages.css'
import './PatientManagement.css'

const getDateValue = (slotDate) => {
  const [day, month, year] = String(slotDate || '').split('_').map(Number)
  if (!day || !month || !year) return 0
  const date = new Date(year, month - 1, day)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

const getInitials = (name) => String(name || 'Patient')
  .trim()
  .split(/\s+/)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase() || '')
  .join('')

const PatientsList = () => {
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
  const { slotDateFormat } = useContext(AppContext)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (aToken) {
      getAllPatients()
      getAllAppointments()
    }
  }, [aToken, getAllPatients, getAllAppointments])

  const patientVisits = useMemo(() => {
    const visitMap = new Map()

    appointments.forEach((appointment) => {
      const patientId = String(appointment.userId || '')
      if (!patientId) return

      const current = visitMap.get(patientId) || { count: 0, latest: null }
      current.count += 1
      if (!current.latest || getDateValue(appointment.slotDate) > getDateValue(current.latest.slotDate)) {
        current.latest = appointment
      }
      visitMap.set(patientId, current)
    })

    return visitMap
  }, [appointments])

  const patientRows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return patients
      .map((patient) => ({
        ...patient,
        visitSummary: patientVisits.get(String(patient._id)) || { count: 0, latest: null },
      }))
      .filter((patient) => {
        if (!query) return true
        return [
          patient.name,
          patient.email,
          patient.phone,
          patient.gender,
        ].some((value) => String(value || '').toLowerCase().includes(query))
      })
  }, [patients, patientVisits, search])

  const withVisits = patients.filter((patient) => (patientVisits.get(String(patient._id))?.count || 0) > 0).length
  const refreshing = patientsLoading || appointmentsLoading
  const refreshLists = () => Promise.all([getAllPatients(), getAllAppointments()])

  return (
    <main className="admin-appointments admin-patient-management">
      <header className="admin-appointments__hero admin-patients__hero">
        <div className="admin-appointments__hero-copy">
          <p className="admin-appointments__eyebrow"><span aria-hidden="true" /> PATIENT CARE</p>
          <h1>Every patient, in one place.</h1>
          <p>Find patient details quickly and open their appointment history whenever you need it.</p>
          <span className="admin-appointments__today">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="3" />
              <path d="M1.8 17a5.2 5.2 0 0 1 10.4 0M14 5.5a3 3 0 0 1 0 5.8m1 2a4 4 0 0 1 3.2 3.7" />
            </svg>
            Patient directory
          </span>
        </div>
        <div className="admin-appointments__hero-actions">
          <button
            className="admin-appointments__refresh"
            type="button"
            onClick={refreshLists}
            disabled={refreshing}
          >
            <svg className={refreshing ? 'is-spinning' : ''} viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16 8a6 6 0 0 0-10.4-2L4 7.5M4 4v3.5h3.5M4 12a6 6 0 0 0 10.4 2l1.6-1.5M16 16v-3.5h-3.5" />
            </svg>
            {refreshing ? 'Refreshing…' : 'Refresh patients'}
          </button>
          <span className="admin-appointments__hero-total">
            <strong>{patientsError && patients.length === 0 ? '—' : patients.length}</strong>
            <span>{patients.length === 1 ? 'registered patient' : 'registered patients'}</span>
          </span>
        </div>
        <svg className="admin-appointments__hero-art" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <circle cx="152" cy="88" r="76" />
          <circle cx="152" cy="88" r="57" />
          <path d="M44 98h44l15-32 19 63 17-39 11 8h42" />
        </svg>
      </header>

      <section className="admin-patients__metrics" aria-label="Patient overview" aria-live="polite">
        <article className="admin-patients__metric">
          <span className="admin-patients__metric-icon admin-patients__metric-icon--patients" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8" r="3.5" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0m3.3-11h4m-2-2v4" /></svg>
          </span>
          <span><small>REGISTERED PATIENTS</small><strong>{patientsError && patients.length === 0 ? '—' : patients.length}</strong><em>All patient accounts</em></span>
        </article>
        <article className="admin-patients__metric">
          <span className="admin-patients__metric-icon admin-patients__metric-icon--visits" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4m9-4v4M3.5 10h17m-12 4h3m-3 3h7" /></svg>
          </span>
          <span><small>PATIENTS WITH APPOINTMENTS</small><strong>{appointmentsError && appointments.length === 0 ? '—' : withVisits}</strong><em>Patients with appointment records</em></span>
        </article>
        <article className="admin-patients__metric">
          <span className="admin-patients__metric-icon admin-patients__metric-icon--history" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2M4 4v4h4" /></svg>
          </span>
          <span><small>TOTAL APPOINTMENTS</small><strong>{appointmentsError && appointments.length === 0 ? '—' : appointments.length}</strong><em>Across all registered patients</em></span>
        </article>
      </section>

      {appointmentsError && (
        <p className="admin-dashboard__refresh-note" role={appointments.length > 0 ? 'status' : 'alert'}>
          {appointments.length > 0
            ? 'Appointment summaries could not be refreshed. Showing the last loaded data.'
            : 'We could not load appointment summaries. Patient records are still available.'}
          <button type="button" onClick={getAllAppointments}>Reload summaries</button>
        </p>
      )}

      <section className="admin-appointments__panel" aria-labelledby="admin-patients-heading">
        <header className="admin-appointments__list-heading">
          <div>
            <p className="admin-appointments__list-eyebrow">PATIENT DIRECTORY</p>
            <h2 id="admin-patients-heading">Registered patients</h2>
          </div>
          <span className="admin-appointments__result-count">
            Showing <strong>{patientRows.length}</strong> of {patientsError && patients.length === 0 ? '—' : patients.length}
          </span>
        </header>

        <div className="admin-appointments__toolbar">
          <div className="admin-appointments__search">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13 13 4 4" /></svg>
            <label className="admin-visually-hidden" htmlFor="admin-patient-search">Search patients</label>
            <input
              id="admin-patient-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone"
            />
            {search && (
              <button type="button" className="admin-appointments__search-clear" aria-label="Clear search" onClick={() => setSearch('')}>
                ×
              </button>
            )}
          </div>
          <span className="admin-patients__privacy-note">Patient account credentials are never shown.</span>
        </div>

        {patientsLoading && patients.length === 0 ? (
          <div className="admin-appointments__message" role="status">
            <span className="admin-appointments__spinner" aria-hidden="true" />
            Loading patient directory…
          </div>
        ) : patientsError && patients.length === 0 ? (
          <div className="admin-appointments__message admin-appointments__message--error" role="alert">
            <strong>We couldn&apos;t load the patient directory.</strong>
            <span>Check your connection, then try again.</span>
            <button type="button" onClick={getAllPatients}>Load patients</button>
          </div>
        ) : patientRows.length === 0 ? (
          <div className="admin-appointments__message">
            <span className="admin-dashboard__empty-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><circle cx="12" cy="10" r="5" /><path d="M3 28a9 9 0 0 1 18 0m4-14h7m-3.5-3.5v7" /></svg>
            </span>
            <strong>{search ? 'No patients match your search' : 'No patient accounts yet'}</strong>
            <span>{search ? 'Try another name, email, or phone number.' : 'Patient accounts will appear here when they register.'}</span>
            {search && <button type="button" className="admin-appointments__clear" onClick={() => setSearch('')}>Clear search</button>}
          </div>
        ) : (
          <div className="admin-appointments__table-wrap">
            <table className="admin-appointments__table admin-patients__table">
              <thead>
                <tr>
                  <th scope="col">Patient</th>
                  <th scope="col">Contact</th>
                  <th scope="col">Appointments</th>
                  <th scope="col">Latest appointment</th>
                  <th scope="col"><span className="admin-visually-hidden">Patient history</span></th>
                </tr>
              </thead>
              <tbody>
                {patientRows.map((patient) => (
                  <tr key={patient._id}>
                    <td data-label="Patient">
                      <div className="admin-patient-cell">
                        <span className="admin-patient-avatar" aria-hidden="true">{getInitials(patient.name)}</span>
                        <span>
                          <strong>{patient.name || 'Patient'}</strong>
                          <small>{patient.gender && patient.gender !== 'Not Selected' ? patient.gender : 'Patient account'}</small>
                        </span>
                      </div>
                    </td>
                    <td data-label="Contact">
                      <span className="admin-patient-contact">
                        <strong>{patient.email || 'Email not provided'}</strong>
                        <small>{patient.phone && patient.phone !== '0000000000' ? patient.phone : 'Phone not provided'}</small>
                      </span>
                    </td>
                    <td data-label="Appointments">
                      <span className="admin-patient-visit-count">
                        {appointmentsError && appointments.length === 0 ? '—' : patient.visitSummary.count}
                      </span>
                    </td>
                    <td data-label="Latest appointment">
                      <span className="admin-appointments__date">
                        <strong>
                          {patient.visitSummary.latest?.slotDate
                            ? slotDateFormat(patient.visitSummary.latest.slotDate)
                            : 'No visits yet'}
                        </strong>
                        {patient.visitSummary.latest?.slotTime && <small>{patient.visitSummary.latest.slotTime}</small>}
                      </span>
                    </td>
                    <td className="admin-patient-history-cell" data-label="Patient history">
                      <Link className="admin-patient-history-link" to={`/patient-history?patientId=${encodeURIComponent(patient._id)}`}>
                        View history
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default PatientsList
