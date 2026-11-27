import { useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import './AdminPages.css'

const formatCount = (value) => Number(value || 0).toLocaleString('en-IN')

const getStatus = (appointment) => {
  if (appointment.cancelled) return { key: 'cancelled', label: 'Cancelled' }
  if (appointment.isCompleted) return { key: 'completed', label: 'Completed' }
  return { key: 'upcoming', label: 'Upcoming' }
}

const AdminOverview = () => {
  const {
    aToken,
    dashData,
    getDashData,
    dashboardLoading,
    dashboardError,
  } = useContext(AdminContext)
  const { currency, slotDateFormat } = useContext(AppContext)

  useEffect(() => {
    if (aToken) getDashData()
  }, [aToken, getDashData])

  const stats = [
    {
      label: 'Doctors',
      value: dashData?.doctors,
      detail: 'Profiles in your care team',
      href: '/doctor-list',
      className: 'admin-stat--doctors',
      icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0m1.3-15a3.5 3.5 0 0 1 0 6.8m1.4 2.2a5.8 5.8 0 0 1 3.3 5.3" /></svg>,
    },
    {
      label: 'Appointments',
      value: dashData?.appointments,
      detail: 'Bookings across your clinic',
      href: '/all-appointments',
      className: 'admin-stat--appointments',
      icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4m9-4v4M3.5 10h17m-12 4h3m-3 3h7" /></svg>,
    },
    {
      label: 'Patients',
      value: dashData?.patients,
      detail: 'Registered patient accounts',
      href: '/patients',
      className: 'admin-stat--patients',
      icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0m3.3-11h4m-2-2v4" /></svg>,
    },
  ]

  const latestAppointments = dashData?.latestAppointments || []

  return (
    <main className="admin-dashboard admin-dashboard--overview">
      <header className="admin-dashboard__hero">
        <div className="admin-dashboard__hero-copy">
          <p className="admin-dashboard__hero-eyebrow"><span aria-hidden="true" /> CLINIC PERFORMANCE</p>
          <h1>Your dashboard, at a glance.</h1>
          <p className="admin-dashboard__hero-description">
            A live overview of your care team, patients, and latest appointments.
          </p>
          <span className="admin-dashboard__today">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3" y="5" width="14" height="12" rx="2" /><path d="M6 3v4m8-4v4M3 9h14" /></svg>
            Clinic overview
          </span>
        </div>
        <div className="admin-dashboard__hero-actions">
          <button
            className="admin-dashboard__refresh"
            type="button"
            onClick={getDashData}
            disabled={dashboardLoading}
          >
            <svg className={dashboardLoading ? 'is-spinning' : ''} viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16 8a6 6 0 0 0-10.4-2L4 7.5M4 4v3.5h3.5M4 12a6 6 0 0 0 10.4 2l1.6-1.5M16 16v-3.5h-3.5" />
            </svg>
            {dashboardLoading ? 'Refreshing…' : 'Refresh overview'}
          </button>
        </div>
        <svg className="admin-dashboard__hero-art" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <circle cx="152" cy="88" r="76" />
          <circle cx="152" cy="88" r="57" />
          <path d="M44 98h44l15-32 19 63 17-39 11 8h42" />
        </svg>
      </header>

      {dashboardError && (
        <div className="admin-dashboard__refresh-note" role="alert">
          <span>{dashData ? 'We could not refresh the dashboard. Showing the last loaded data.' : 'We could not load dashboard data.'}</span>
          <button type="button" onClick={getDashData}>Try again</button>
        </div>
      )}

      <section className="admin-dashboard__stats" aria-label="Clinic statistics" aria-live="polite">
        {stats.map((stat) => {
          const content = (
            <>
              <span className="admin-stat__icon">{stat.icon}</span>
              <span className="admin-stat__content">
                <span className="admin-stat__label">{stat.label}</span>
                <strong>{dashData ? formatCount(stat.value) : dashboardLoading ? '…' : '—'}</strong>
                <span className="admin-stat__detail">{stat.detail}</span>
              </span>
              {stat.href && (
                <span className="admin-stat__link-hint">
                  View list
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
                </span>
              )}
              <span className="admin-stat__spark" aria-hidden="true" />
            </>
          )

          return stat.href ? (
            <Link className={`admin-stat ${stat.className}`} to={stat.href} key={stat.label}>
              {content}
            </Link>
          ) : (
            <article className={`admin-stat ${stat.className}`} key={stat.label}>
              {content}
            </article>
          )
        })}
      </section>

      <section className="admin-appointments__panel" aria-labelledby="admin-dashboard-appointments">
        <header className="admin-appointments__list-heading">
          <div>
            <p className="admin-appointments__list-eyebrow">LATEST ACTIVITY</p>
            <h2 id="admin-dashboard-appointments">Recent appointments</h2>
          </div>
          <Link className="admin-section-heading__link" to="/all-appointments">
            All appointments
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
          </Link>
        </header>

        {dashboardLoading && !dashData ? (
          <div className="admin-appointments__message" role="status">
            <span className="admin-appointments__spinner" aria-hidden="true" />
            Loading recent appointments…
          </div>
        ) : latestAppointments.length === 0 ? (
          <div className="admin-appointments__message" role="status">
            <strong>No appointments yet</strong>
            <span>New patient bookings will appear here.</span>
          </div>
        ) : (
          <div className="admin-appointments__table-wrap">
            <table className="admin-appointments__table">
              <thead>
                <tr>
                  <th scope="col">Patient</th>
                  <th scope="col">Doctor</th>
                  <th scope="col">Appointment</th>
                  <th scope="col">Fee</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {latestAppointments.map((appointment) => {
                  const status = getStatus(appointment)
                  return (
                    <tr key={appointment._id}>
                      <td data-label="Patient">
                        <div className="admin-appointments__person">
                          {appointment.userData?.image && <img src={appointment.userData.image} alt="" />}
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

export default AdminOverview
