import { useCallback, useContext, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { friendlyApiError, friendlyRequestError, notifications } from '../utils/notifications'
import './MyAppointments.css'

const MyAppointments = () => {
  const { backendUrl, token, getDoctorsData } = useContext(AppContext)
  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(Boolean(token))
  const [hasLoadError, setHasLoadError] = useState(false)
  const months = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const slotDateFormat = (slotDate) => {
    const dateArray = slotDate.split('_')
    return `${dateArray[0]} ${months[Number(dateArray[1])]} ${dateArray[2]}`
  }

  const navigate = useNavigate()

  const getUserAppointments = useCallback(async () => {
    setIsLoading(true)
    setHasLoadError(false)
    try {
      const { data } = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } })

      if (data.success) {
        setAppointments([...data.appointments].reverse())
      } else {
        setHasLoadError(true)
      }
    } catch (error) {
      setHasLoadError(true)
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [backendUrl, token])

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(backendUrl + '/api/user/cancel-appointment', { appointmentId }, { headers: { token } })
      if (data.success) {
        notifications.success('Your appointment has been cancelled.')
        getUserAppointments()
        getDoctorsData()
      } else {
        notifications.error(friendlyApiError(data.message, "We couldn't cancel your appointment. Please try again."))
      }
    } catch (error) {
      console.error(error)
      notifications.error(friendlyRequestError(error, "We couldn't cancel your appointment. Please try again."))
    }
  }

  const initPay = (order) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'Appointment Payment',
      description: 'Appointment Payment',
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        try {
          const { data } = await axios.post(backendUrl + '/api/user/verifyRazorpay', response, { headers: { token } })

          if (data.success) {
            notifications.success('Your payment was successful.')
            getUserAppointments()
            navigate('/my-appointments')
          } else {
            notifications.error(friendlyApiError(data.message, "We couldn't confirm your payment. Please contact support if money was deducted."))
          }
        } catch (error) {
          console.error(error)
          notifications.error(friendlyRequestError(error, "We couldn't confirm your payment. Please contact support if money was deducted."))
        }
      }
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  const appointmentRazorpay = async (appointmentId) => {
    try {
      const { data } = await axios.post(backendUrl + '/api/user/payment-razorpay', { appointmentId }, { headers: { token } })
      if (data.success) {
        initPay(data.order)
      } else {
        notifications.error(friendlyApiError(data.message, "We couldn't start your payment. Please try again."))
      }
    } catch (error) {
      console.error(error)
      notifications.error(friendlyRequestError(error, "We couldn't start your payment. Please try again."))
    }
  }

  useEffect(() => {
    if (token) {
      getUserAppointments()
    } else {
      setAppointments([])
      setHasLoadError(false)
      setIsLoading(false)
    }
  }, [getUserAppointments, token])

  return (
    <main className="my-appointments-page">
      <header className="my-appointments-header">
        <div>
          <p className="my-appointments-eyebrow"><span aria-hidden="true" /> YOUR CARE, AT A GLANCE</p>
          <h1>My <span>appointments.</span></h1>
          <p className="my-appointments-header__description">
            Keep track of your upcoming visits and appointment history.
          </p>
        </div>
        {!isLoading && !hasLoadError && appointments.length > 0 && (
          <p className="my-appointments-header__count">
            <strong>{String(appointments.length).padStart(2, '0')}</strong>
            <span>{appointments.length === 1 ? 'appointment' : 'appointments'}</span>
          </p>
        )}
      </header>

      <section className="my-appointments-list" aria-label="Appointment history" aria-live="polite">
        {isLoading ? (
          <div className="my-appointments-loading" role="status">
            <span className="my-appointments-loading__label">Loading your appointments</span>
            {[0, 1].map((item) => (
              <div className="my-appointment-skeleton" key={item} aria-hidden="true">
                <span />
                <div><i /><i /><i /></div>
                <div><i /><i /></div>
              </div>
            ))}
          </div>
        ) : hasLoadError ? (
          <div className="my-appointments-message" role="alert">
            <p className="my-appointments-eyebrow"><span aria-hidden="true" /> TEMPORARY ISSUE</p>
            <h2>We couldn&apos;t load your appointments.</h2>
            <p>Please check your connection and try again.</p>
            <button type="button" onClick={getUserAppointments}>Try again</button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="my-appointments-message my-appointments-message--empty">
            <span className="my-appointments-message__icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <rect x="5.5" y="8" width="21" height="19" rx="3" />
                <path d="M11 5.5v5M21 5.5v5M6 13h20M11 18h3m4 0h3m-10 4h3" />
              </svg>
            </span>
            <p className="my-appointments-eyebrow"><span aria-hidden="true" /> A FRESH START</p>
            <h2>No appointments yet.</h2>
            <p>Your booked visits will appear here. Find a doctor whenever you&apos;re ready.</p>
            <Link to="/doctors" className="my-appointments-message__link">
              Find a doctor
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </Link>
          </div>
        ) : (
          appointments.map((item) => {
            const doctor = item.docData
            const address = [doctor.address?.line1, doctor.address?.line2].filter(Boolean).join(', ')
            const status = item.cancelled
              ? 'Cancelled'
              : item.isCompleted
                ? 'Completed'
                : item.payment
                  ? 'Paid'
                  : 'Payment due'
            const statusClass = item.cancelled
              ? 'is-cancelled'
              : item.isCompleted
                ? 'is-completed'
                : item.payment
                  ? 'is-paid'
                  : 'is-due'

            return (
              <article className="my-appointment" key={item._id}>
                <div className="my-appointment__doctor">
                  <img src={doctor.image} alt={`Portrait of ${doctor.name}`} />
                  <div>
                    <p className="my-appointment__speciality">{doctor.speciality}</p>
                    <h2>{doctor.name}</h2>
                    <span className={`my-appointment__status ${statusClass}`}>
                      <span aria-hidden="true" />
                      {status}
                    </span>
                  </div>
                </div>

                <dl className="my-appointment__details">
                  <div>
                    <dt>Date</dt>
                    <dd>{slotDateFormat(item.slotDate)}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{item.slotTime}</dd>
                  </div>
                  {address && (
                    <div className="my-appointment__location">
                      <dt>Location</dt>
                      <dd>{address}</dd>
                    </div>
                  )}
                </dl>

                <div className="my-appointment__actions">
                  {!item.cancelled && !item.payment && !item.isCompleted && (
                    <button
                      className="my-appointment__pay"
                      type="button"
                      onClick={() => appointmentRazorpay(item._id)}
                    >
                      Pay online
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M4 10h12m-5-5 5 5-5 5" />
                      </svg>
                    </button>
                  )}
                  {!item.cancelled && !item.isCompleted && (
                    <button
                      className="my-appointment__cancel"
                      type="button"
                      onClick={() => cancelAppointment(item._id)}
                    >
                      Cancel appointment
                    </button>
                  )}
                </div>
              </article>
            )
          })
        )}
      </section>
    </main>
  )
}

export default MyAppointments
