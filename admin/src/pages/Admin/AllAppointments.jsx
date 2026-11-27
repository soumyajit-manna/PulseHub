import { useContext, useEffect, useMemo, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import './AdminPages.css'
import './RefundManagement.css'

const filters = [
  { key: 'all', label: 'All appointments' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const filterIcons = {
  all: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4m8-4v4M4 10h16" /></svg>,
  upcoming: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg>,
  completed: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4L19 6" /><circle cx="12" cy="12" r="9" /></svg>,
  cancelled: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>,
}

const getStatus = (appointment) => {
  if (appointment.cancelled) return { key: 'cancelled', label: 'Cancelled' }
  if (appointment.isCompleted) return { key: 'completed', label: 'Completed' }
  return { key: 'upcoming', label: 'Upcoming' }
}

const hasPendingRefund = (appointment) => (
  appointment.cancelled && appointment.payment && appointment.refundStatus !== 'processed'
)

const getDateValue = (slotDate) => {
  const [day, month, year] = String(slotDate || '').split('_').map(Number)
  if (!day || !month || !year) return 0
  const date = new Date(year, month - 1, day)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

const AllAppointments = () => {
  const {
    aToken,
    appointments,
    appointmentsLoading,
    appointmentsError,
    getAllAppointments,
    cancelAppointment,
    markRefundProcessed,
  } = useContext(AdminContext)
  const { slotDateFormat, currency } = useContext(AppContext)
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('date-asc')
  const [cancellingId, setCancellingId] = useState(null)
  const [processingRefundId, setProcessingRefundId] = useState(null)

  useEffect(() => {
    if (aToken) getAllAppointments()
  }, [aToken, getAllAppointments])

  const counts = useMemo(() => ({
    all: appointments.length,
    upcoming: appointments.filter((item) => getStatus(item).key === 'upcoming').length,
    completed: appointments.filter((item) => getStatus(item).key === 'completed').length,
    cancelled: appointments.filter((item) => getStatus(item).key === 'cancelled').length,
    refundPending: appointments.filter(hasPendingRefund).length,
  }), [appointments])

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase()
    return appointments.filter((item) => {
      if (activeFilter === 'refund-pending' && !hasPendingRefund(item)) return false
      if (activeFilter !== 'all' && activeFilter !== 'refund-pending' && getStatus(item).key !== activeFilter) return false
      if (!query) return true
      const searchableValues = [
        item.userData?.name,
        item.userData?.email,
        item.docData?.name,
        item.docData?.speciality,
        item.slotDate,
        item.slotTime,
        hasPendingRefund(item) ? 'refund pending' : item.refundStatus,
      ]
      return searchableValues.some((value) => String(value || '').toLowerCase().includes(query))
    })
  }, [appointments, activeFilter, search])

  const sortedAppointments = useMemo(() => [...filteredAppointments].sort((first, second) => {
    if (sortBy === 'date-desc') return getDateValue(second.slotDate) - getDateValue(first.slotDate)
    if (sortBy === 'fee-desc') return Number(second.amount || 0) - Number(first.amount || 0)
    if (sortBy === 'patient-asc') {
      return String(first.userData?.name || '').localeCompare(String(second.userData?.name || ''))
    }
    return getDateValue(first.slotDate) - getDateValue(second.slotDate)
  }), [filteredAppointments, sortBy])

  const handleCancel = async (appointmentId) => {
    setCancellingId(appointmentId)
    try {
      await cancelAppointment(appointmentId)
    } finally {
      setCancellingId(null)
    }
  }

  const handleMarkRefundProcessed = async (appointmentId) => {
    const confirmed = window.confirm(
      'Only continue after issuing the refund through your payment provider. Mark this refund as successful?'
    )
    if (!confirmed) return

    setProcessingRefundId(appointmentId)
    try {
      await markRefundProcessed(appointmentId)
    } finally {
      setProcessingRefundId(null)
    }
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <main className="admin-appointments">
      <header className="admin-appointments__hero">
        <div className="admin-appointments__hero-copy">
          <p className="admin-appointments__eyebrow"><span aria-hidden="true" /> APPOINTMENT CENTER</p>
          <h1>Appointments, made clear.</h1>
          <p>Track every visit, stay ahead of the schedule, and keep care moving.</p>
          <span className="admin-appointments__today">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="3" y="5" width="14" height="12" rx="2" />
              <path d="M6 3v4m8-4v4M3 9h14" />
            </svg>
            {today}
          </span>
        </div>
        <div className="admin-appointments__hero-actions">
          <button
            className="admin-appointments__refresh"
            type="button"
            onClick={getAllAppointments}
            disabled={appointmentsLoading}
          >
            <svg className={appointmentsLoading ? 'is-spinning' : ''} viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16 8a6 6 0 0 0-10.4-2L4 7.5M4 4v3.5h3.5M4 12a6 6 0 0 0 10.4 2l1.6-1.5M16 16v-3.5h-3.5" />
            </svg>
            {appointmentsLoading ? 'Refreshing…' : 'Refresh list'}
          </button>
          <span className="admin-appointments__hero-total">
            <strong>{counts.all}</strong>
            <span>{counts.all === 1 ? 'appointment' : 'appointments'} in your clinic</span>
          </span>
        </div>
        <svg className="admin-appointments__hero-art" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <circle cx="152" cy="88" r="76" />
          <circle cx="152" cy="88" r="57" />
          <path d="M44 98h44l15-32 19 63 17-39 11 8h42" />
        </svg>
      </header>

      {appointmentsError && appointments.length > 0 && (
        <p className="admin-dashboard__refresh-note" role="status">
          We couldn&apos;t refresh the list. Showing the appointments loaded earlier.
          <button type="button" onClick={getAllAppointments}>Reload list</button>
        </p>
      )}

      {counts.refundPending > 0 && (
        <aside className="admin-refund-callout" aria-label="Refunds requiring attention">
          <span className="admin-refund-callout__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2m4-8 2-2" /></svg>
          </span>
          <span className="admin-refund-callout__copy">
            <strong>{counts.refundPending} paid {counts.refundPending === 1 ? 'cancellation needs' : 'cancellations need'} a refund</strong>
            <small>Confirm here only after you have issued the refund through your payment provider.</small>
          </span>
          <button
            type="button"
            className="admin-refund-callout__button"
            aria-pressed={activeFilter === 'refund-pending'}
            onClick={() => {
              setActiveFilter('refund-pending')
              setSearch('')
            }}
          >
            {activeFilter === 'refund-pending' ? 'Showing pending refunds' : 'Review pending refunds'}
          </button>
        </aside>
      )}

      <section className="admin-appointments__stats" aria-label="Appointment status overview">
        {filters.map((filter) => (
          <button
            className={`admin-appointment-stat admin-appointment-stat--${filter.key}${activeFilter === filter.key ? ' is-active' : ''}`}
            type="button"
            key={filter.key}
            aria-pressed={activeFilter === filter.key}
            onClick={() => setActiveFilter(filter.key)}
          >
            <span className="admin-appointment-stat__icon">{filterIcons[filter.key]}</span>
            <span className="admin-appointment-stat__copy">
              <span>{filter.label}</span>
              <strong>{counts[filter.key]}</strong>
            </span>
            <span className="admin-appointment-stat__indicator" aria-hidden="true" />
          </button>
        ))}
      </section>

      <section className="admin-appointments__panel" aria-label="Appointments">
        <div className="admin-appointments__list-heading">
          <div>
            <p className="admin-appointments__list-eyebrow">YOUR SCHEDULE</p>
            <h2>
              {activeFilter === 'refund-pending'
                ? 'Refunds awaiting confirmation'
                : activeFilter === 'all'
                  ? 'All appointments'
                  : `${filters.find((filter) => filter.key === activeFilter)?.label} appointments`}
            </h2>
          </div>
          <span className="admin-appointments__result-count">
            Showing <strong>{sortedAppointments.length}</strong> of {activeFilter === 'refund-pending' ? counts.refundPending : counts.all}
          </span>
        </div>

        <div className="admin-appointments__toolbar">
          <div className="admin-appointments__search">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.8" cy="8.8" r="5.8" />
              <path d="m13 13 4 4" />
            </svg>
            <label className="admin-visually-hidden" htmlFor="admin-appointment-search">
              Search appointments
            </label>
            <input
              id="admin-appointment-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search patient, doctor, or time"
            />
            {search && (
              <button
                type="button"
                className="admin-appointments__search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                ×
              </button>
            )}
          </div>
          <label className="admin-appointments__sort">
            <span>Sort by</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="date-asc">Earliest date</option>
              <option value="date-desc">Latest date</option>
              <option value="fee-desc">Highest fee</option>
              <option value="patient-asc">Patient name</option>
            </select>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m6 8 4 4 4-4" />
            </svg>
          </label>
        </div>

        {appointmentsLoading && appointments.length === 0 ? (
          <div className="admin-appointments__message" role="status">
            <span className="admin-appointments__spinner" aria-hidden="true" />
            Loading appointments…
          </div>
        ) : appointmentsError && appointments.length === 0 ? (
          <div className="admin-appointments__message admin-appointments__message--error" role="alert">
            <strong>We couldn&apos;t load your appointments.</strong>
            <span>Check your connection, then try again.</span>
            <button type="button" onClick={getAllAppointments}>Load appointments</button>
          </div>
        ) : sortedAppointments.length === 0 ? (
          <div className="admin-appointments__message">
            <span className="admin-dashboard__empty-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <rect x="5" y="7" width="22" height="21" rx="3" />
                <path d="M10 4v6m12-6v6M5 13h22m-16 5h4" />
              </svg>
            </span>
            <strong>
              {activeFilter === 'refund-pending'
                ? 'No refunds need attention'
                : search || activeFilter !== 'all'
                  ? 'No matching appointments'
                  : 'No appointments yet'}
            </strong>
            <span>
              {activeFilter === 'refund-pending'
                ? 'Paid cancellations that need a refund confirmation will appear here.'
                : search || activeFilter !== 'all'
                ? 'Try another search or choose a different status.'
                : 'Appointments will appear here when patients book a visit.'}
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
            <table className="admin-appointments__table admin-appointments__table--refunds">
              <thead>
                <tr>
                  <th scope="col">Patient</th>
                  <th scope="col">Doctor</th>
                  <th scope="col">Appointment date</th>
                  <th scope="col">Fee</th>
                  <th scope="col">Status</th>
                  <th scope="col">Refund</th>
                  <th scope="col"><span className="admin-visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {sortedAppointments.map((item) => {
                  const status = getStatus(item)
                  const paymentStatus = item.payment ? 'Paid' : 'Payment due'
                  const refundPending = hasPendingRefund(item)
                  const refundProcessed = item.cancelled && item.payment && item.refundStatus === 'processed'

                  return (
                    <tr key={item._id}>
                      <td data-label="Patient">
                        <div className="admin-appointments__person">
                          <img src={item.userData?.image} alt="" />
                          <span>
                            <strong>{item.userData?.name || 'Patient unavailable'}</strong>
                            <small>{item.userData?.email || 'Patient account'}</small>
                          </span>
                        </div>
                      </td>
                      <td data-label="Doctor">
                        <div className="admin-appointments__person admin-appointments__doctor">
                          <img src={item.docData?.image} alt="" />
                          <span>
                            <strong>{item.docData?.name || 'Doctor unavailable'}</strong>
                            <small>{item.docData?.speciality || 'Care provider'}</small>
                          </span>
                        </div>
                      </td>
                      <td data-label="Appointment date">
                        <span className="admin-appointments__date">
                          <strong>{item.slotDate ? slotDateFormat(item.slotDate) : 'Date unavailable'}</strong>
                          <small>{item.slotTime || 'Time unavailable'}</small>
                        </span>
                      </td>
                      <td data-label="Fee">
                        <span className="admin-appointments__fee">
                          {currency}{item.amount ?? 0}
                          <small className={`admin-appointments__payment admin-appointments__payment--${item.payment ? 'paid' : 'due'}`}>
                            {paymentStatus}
                          </small>
                        </span>
                      </td>
                      <td data-label="Status">
                        <span className={`admin-status admin-status--${status.key}`}>{status.label}</span>
                      </td>
                      <td data-label="Refund">
                        {refundPending ? (
                          <span className="admin-refund-status admin-refund-status--pending">
                            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" /><path d="M10 6v4l2.5 1.5" /></svg>
                            Refund pending
                          </span>
                        ) : refundProcessed ? (
                          <span className="admin-refund-status admin-refund-status--processed">
                            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" /><path d="m6.5 10 2.2 2.2 4.8-4.8" /></svg>
                            Refund successful
                          </span>
                        ) : (
                          <span className="admin-refund-status admin-refund-status--none">Not required</span>
                        )}
                      </td>
                      <td className="admin-appointments__action-cell" data-label="Actions">
                        {refundPending ? (
                          <button
                            type="button"
                            className="admin-refund-action"
                            onClick={() => handleMarkRefundProcessed(item._id)}
                            disabled={processingRefundId === item._id}
                          >
                            {processingRefundId === item._id ? 'Updating…' : 'Mark refund successful'}
                          </button>
                        ) : !item.cancelled && !item.isCompleted ? (
                          <button
                            type="button"
                            className="admin-appointments__cancel"
                            onClick={() => handleCancel(item._id)}
                            disabled={cancellingId === item._id}
                          >
                            {cancellingId === item._id ? 'Cancelling…' : 'Cancel visit'}
                          </button>
                        ) : null}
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

export default AllAppointments
