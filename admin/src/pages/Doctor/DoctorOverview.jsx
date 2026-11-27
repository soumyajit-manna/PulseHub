import { useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../../context/AppContext'
import { DoctorContext } from '../../context/DoctorContext'
import './DoctorPages.css'

const formatCount = (value) => Number(value || 0).toLocaleString('en-IN')

const getStatus = (appointment) => {
  if (appointment.cancelled) return { key: 'cancelled', label: 'Cancelled' }
  if (appointment.isCompleted) return { key: 'completed', label: 'Completed' }
  return { key: 'upcoming', label: 'Upcoming' }
}

const DoctorOverview = () => {
  const {
    dToken,
    dashData,
    getDashData,
    dashboardLoading,
    dashboardError,
  } = useContext(DoctorContext)
  const { currency, slotDateFormat } = useContext(AppContext)

  useEffect(() => {
    if (dToken) getDashData()
  }, [dToken, getDashData])

  const stats = [
    {
      label: 'Earnings',
      value: `${currency}${formatCount(dashData?.earnings)}`,
      detail: 'From completed or paid visits',
      className: 'doctor-stat-card--earnings',
      icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18m5-14.5c-.8-1-2.2-1.5-4-1.5-2.4 0-4 1.1-4 3s1.2 2.7 4 3.5 4 1.5 4 3.5-1.7 3.5-4.5 3.5c-1.9 0-3.6-.7-4.5-1.9" /></svg>,
    },
    {
      label: 'Appointments',
      value: formatCount(dashData?.appointments),
      detail: 'All appointments on your schedule',
      className: 'doctor-stat-card--appointments',
      href: '/doctor-appointments',
      icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4m9-4v4M3.5 10h17m-12 4h3m-3 3h7" /></svg>,
    },
    {
      label: 'Patients',
      value: formatCount(dashData?.patients),
      detail: 'Unique patients seen',
      className: 'doctor-stat-card--patients',
      href: '/doctor-appointments',
      icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0m3.3-11h4m-2-2v4" /></svg>,
    },
  ]

  const latestAppointments = dashData?.latestAppointments || []

  return (
    <main className="doctor-page doctor-page--overview">
      <header className="doctor-page__hero">
        <div className="doctor-page__hero-copy">
          <p className="doctor-page__eyebrow"><span aria-hidden="true" /> YOUR PRACTICE OVERVIEW</p>
          <h1>Your day, at a glance.</h1>
          <p>Track your appointments, patients, and earnings in one place.</p>
        </div>
        <div className="doctor-page__hero-actions">
          <button
            className="doctor-page__button doctor-page__button--light"
            type="button"
            onClick={getDashData}
            disabled={dashboardLoading}
          >
            <svg viewBox="0 0 20 20"><path d="M16.5 8a6.5 6.5 0 0 0-11.2-2L3.5 8m0-4v4h4m-4 4a6.5 6.5 0 0 0 11.2 2l1.8-2m0 4v-4h-4" /></svg>
            {dashboardLoading ? 'Refreshing…' : 'Refresh overview'}
          </button>
        </div>
      </header>

      {dashboardError && (
        <div className="doctor-inline-alert" role="alert">
          <span>{dashData ? 'We could not refresh your dashboard. Showing the last loaded data.' : 'We could not load dashboard data.'}</span>
          <button type="button" onClick={getDashData}>Try again</button>
        </div>
      )}

      <section className="doctor-stat-grid" aria-label="Practice statistics" aria-live="polite">
        {stats.map((stat) => {
          const content = (
            <>
              <span className="doctor-stat-card__icon">{stat.icon}</span>
              <span className="doctor-stat-card__copy">
                <span className="doctor-stat-card__label">{stat.label}</span>
                <strong className="doctor-stat-card__value">
                  {dashData ? stat.value : dashboardLoading ? '…' : '—'}
                </strong>
                <span className="doctor-stat-card__detail">{stat.detail}</span>
              </span>
            </>
          )

          return stat.href ? (
            <Link className={`doctor-stat-card doctor-stat-card--link ${stat.className}`} to={stat.href} key={stat.label}>
              {content}
            </Link>
          ) : (
            <article className={`doctor-stat-card ${stat.className}`} key={stat.label}>
              {content}
            </article>
          )
        })}
      </section>

      <section className="doctor-panel" aria-labelledby="doctor-dashboard-appointments">
        <header className="doctor-panel__header">
          <div>
            <p className="doctor-panel__eyebrow">LATEST ACTIVITY</p>
            <h2 id="doctor-dashboard-appointments">Recent appointments</h2>
          </div>
          <Link className="doctor-panel__link" to="/doctor-appointments">
            Full schedule
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
          </Link>
        </header>

        {dashboardLoading && !dashData ? (
          <div className="doctor-state doctor-state--compact" role="status">
            <span className="doctor-spinner" aria-hidden="true" />
            <strong>Loading your overview</strong>
            <span>Your latest activity will appear shortly.</span>
          </div>
        ) : latestAppointments.length === 0 ? (
          <div className="doctor-state doctor-state--compact" role="status">
            <strong>Your schedule is clear.</strong>
            <span>New patient appointments will appear here.</span>
          </div>
        ) : (
          <div className="doctor-dashboard-list">
            {latestAppointments.map((appointment) => {
              const patient = appointment.userData || {}
              const status = getStatus(appointment)
              const appointmentDate = appointment.slotDate
                ? slotDateFormat(appointment.slotDate)
                : 'Date unavailable'

              return (
                <article className="doctor-dashboard-row" key={appointment._id}>
                  <span className="doctor-avatar">
                    {patient.image && <img src={patient.image} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} />}
                    {!patient.image && (patient.name || 'P').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                  </span>
                  <span className="doctor-dashboard-row__patient">
                    <strong>{patient.name || 'Patient unavailable'}</strong>
                    <span>{appointmentDate} · {appointment.slotTime || 'Time unavailable'} · {currency}{Number(appointment.amount || 0).toLocaleString('en-IN')}</span>
                  </span>
                  <span className={`doctor-status doctor-status--${status.key}`}>{status.label}</span>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}

export default DoctorOverview
