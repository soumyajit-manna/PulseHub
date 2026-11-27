import { useContext, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import RelatedDoctors from '../components/RelatedDoctors'
import { friendlyApiError, friendlyRequestError, notifications } from '../utils/notifications'
import './Appointment.css'

const Appointment = () => {
  const { docId } = useParams()
  const { doctors, doctorsLoading, rupeeSymbol, backendUrl, token, getDoctorsData } = useContext(AppContext)
  const navigate = useNavigate()
  const [slotIndex, setSlotIndex] = useState(0)
  const [slotTime, setSlotTime] = useState('')
  const [isBooking, setIsBooking] = useState(false)
  const docInfo = doctors.find((doctor) => doctor._id === docId)

  const docSlots = useMemo(() => {
    if (!docInfo) return []

    const now = new Date()
    const days = []

    for (let offset = 0; offset < 7; offset += 1) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
      const start = new Date(date)
      const end = new Date(date)

      if (offset === 0) {
        start.setHours(Math.max(now.getHours() + 1, 10), now.getMinutes() > 30 ? 30 : 0, 0, 0)
      } else {
        start.setHours(10, 0, 0, 0)
      }

      end.setHours(21, 0, 0, 0)

      const slotDate = `${date.getDate()}_${date.getMonth() + 1}_${date.getFullYear()}`
      const bookedSlots = docInfo.slots_booked?.[slotDate] ?? []
      const slots = []

      while (start < end) {
        const time = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

        if (!bookedSlots.includes(time)) {
          slots.push({ datetime: new Date(start), time })
        }

        start.setMinutes(start.getMinutes() + 30)
      }

      days.push({ date, slots })
    }

    return days
  }, [docInfo])

  const selectedDay = docSlots[slotIndex]
  const selectedSlot = selectedDay?.slots.find((slot) => slot.time === slotTime)

  useEffect(() => {
    const firstAvailableDay = docSlots.findIndex((day) => day.slots.length > 0)
    setSlotIndex(firstAvailableDay >= 0 ? firstAvailableDay : 0)
    setSlotTime('')
  }, [docSlots])

  const bookAppointment = async () => {
    if (!token) {
      notifications.warning('Please sign in before booking an appointment.')
      navigate('/login')
      return
    }

    if (!docInfo?.available) {
      notifications.warning("This doctor isn't available right now. Please choose another.")
      return
    }

    if (!selectedDay || !selectedSlot) {
      notifications.warning('Choose an available date and time to continue.')
      return
    }

    const { date } = selectedDay
    const slotDate = `${date.getDate()}_${date.getMonth() + 1}_${date.getFullYear()}`

    setIsBooking(true)
    try {
      const { data } = await axios.post(
        backendUrl + '/api/user/book-appointment',
        { docId, slotDate, slotTime: selectedSlot.time },
        { headers: { token } }
      )

      if (data.success) {
        notifications.success('Your appointment has been booked.')
        getDoctorsData()
        navigate('/my-appointments')
      } else {
        notifications.error(friendlyApiError(data.message, "We couldn't book your appointment. Please try again."))
      }
    } catch (error) {
      notifications.error(friendlyRequestError(error, "We couldn't book your appointment. Please try again."))
    } finally {
      setIsBooking(false)
    }
  }

  if (doctorsLoading) {
    return (
      <main className="appointment-page">
        <div className="appointment-page__loading" role="status" aria-live="polite">
          <span className="appointment-page__spinner" aria-hidden="true" />
          <span>
            <strong>Preparing your appointment</strong>
            <small>Loading doctor details and available times.</small>
          </span>
        </div>
      </main>
    )
  }

  if (!docInfo) {
    return (
      <main className="appointment-page">
        <section className="appointment-page__not-found" role="status">
          <span className="appointment-page__not-found-mark" aria-hidden="true">PH</span>
          <p className="appointment-page__eyebrow">DOCTOR PROFILE</p>
          <h1>This doctor profile is unavailable.</h1>
          <p>Browse the directory to find another specialist.</p>
          <Link to="/doctors" className="appointment-page__back-link">
            Back to doctors
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="appointment-page">
      <nav className="appointment-page__breadcrumb" aria-label="Breadcrumb">
        <Link to="/doctors">Doctors</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/doctors/${encodeURIComponent(docInfo.speciality)}`}>{docInfo.speciality}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Appointment</span>
      </nav>

      <section className="appointment-profile" aria-labelledby="appointment-doctor-name">
        <div className="appointment-profile__photo-panel">
          <img
            className="appointment-profile__photo"
            src={docInfo.image}
            alt={`Portrait of ${docInfo.name}`}
          />
          <span className="appointment-profile__photo-shade" aria-hidden="true" />
          <span className={`appointment-profile__availability${docInfo.available ? ' is-available' : ' is-unavailable'}`}>
            <span aria-hidden="true" />
            {docInfo.available ? 'Accepting appointments' : 'Not available right now'}
          </span>
          <span className="appointment-profile__photo-label">PULSEHUB VERIFIED</span>
        </div>

        <div className="appointment-profile__details">
          <p className="appointment-page__eyebrow">
            <span aria-hidden="true" />
            YOUR CARE, CONNECTED
          </p>

          <h1 id="appointment-doctor-name">
            {docInfo.name}
            <img src={assets.verified_icon} alt="Verified doctor" />
          </h1>

          <div className="appointment-profile__credentials">
            <span>{docInfo.degree}</span>
            <span className="appointment-profile__credential-separator" aria-hidden="true" />
            <span>{docInfo.speciality}</span>
            <span className="appointment-profile__experience">{docInfo.experience} experience</span>
          </div>

          <div className="appointment-profile__about">
            <h2>About</h2>
            <p>{docInfo.about}</p>
          </div>

          <div className="appointment-profile__footer">
            <div className="appointment-profile__fee">
              <span>Consultation fee</span>
              <strong>{rupeeSymbol}{docInfo.fees}</strong>
            </div>
            <a className="appointment-profile__jump-link" href="#booking-slots">
              Choose a time
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 4v12m-5-5 5 5 5-5" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      <section className="appointment-booking" id="booking-slots" aria-labelledby="booking-title">
        <div className="appointment-booking__heading">
          <div>
            <p className="appointment-page__eyebrow">
              <span aria-hidden="true" />
              YOUR NEXT STEP
            </p>
            <h2 id="booking-title">Choose a time that works.</h2>
            <p>Select a day and an available time to request your appointment.</p>
          </div>
          <span className="appointment-booking__step">01 <span>/ 02</span></span>
        </div>

        {!docInfo.available ? (
          <div className="appointment-booking__unavailable" role="status">
            <span className="appointment-booking__status-dot" aria-hidden="true" />
            <div>
              <strong>Appointments are paused for this doctor.</strong>
              <p>Please check back later or explore another specialist.</p>
            </div>
            <Link to={`/doctors/${encodeURIComponent(docInfo.speciality)}`}>Find another doctor</Link>
          </div>
        ) : (
          <div className="appointment-booking__content">
            <div className="appointment-booking__choices">
              <div className="appointment-booking__section-title">
                <span>01</span>
                <strong>Select a day</strong>
                <small>Next 7 days</small>
              </div>

              <div className="appointment-booking__days" role="group" aria-label="Available appointment days">
                {docSlots.map(({ date, slots }, index) => {
                  const isSelected = slotIndex === index
                  const isToday = index === 0

                  return (
                    <button
                      className={`appointment-booking__day${isSelected ? ' is-selected' : ''}`}
                      type="button"
                      key={date.toISOString()}
                      disabled={!slots.length}
                      onClick={() => {
                        setSlotIndex(index)
                        setSlotTime('')
                      }}
                      aria-pressed={isSelected}
                      aria-label={`${isToday ? 'Today, ' : ''}${date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}${slots.length ? `, ${slots.length} times available` : ', no times available'}`}
                    >
                      <span className="appointment-booking__day-name">
                        {isToday ? 'TODAY' : date.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase()}
                      </span>
                      <strong>{date.getDate()}</strong>
                      <span className="appointment-booking__day-month">
                        {date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()}
                      </span>
                      <span className="appointment-booking__day-count">
                        {slots.length ? `${slots.length} times` : 'Full'}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="appointment-booking__section-title appointment-booking__section-title--times">
                <span>02</span>
                <strong>Select a time</strong>
                {selectedDay && (
                  <small>
                    {selectedDay.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </small>
                )}
              </div>

              {selectedDay?.slots.length ? (
                <div className="appointment-booking__times" role="group" aria-label="Available appointment times">
                  {selectedDay.slots.map(({ time }) => (
                    <button
                      className={`appointment-booking__time${slotTime === time ? ' is-selected' : ''}`}
                      type="button"
                      key={time}
                      onClick={() => setSlotTime(time)}
                      aria-pressed={slotTime === time}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="appointment-booking__no-times" role="status">
                  No open times on this day. Choose another date to see more options.
                </p>
              )}
            </div>

            <aside className="appointment-booking__summary" aria-label="Appointment summary">
              <p className="appointment-page__eyebrow">
                <span aria-hidden="true" />
                YOUR VISIT
              </p>
              <h3>Appointment summary</h3>

              <div className="appointment-booking__summary-doctor">
                <img src={docInfo.image} alt="" />
                <div>
                  <strong>{docInfo.name}</strong>
                  <span>{docInfo.speciality}</span>
                </div>
              </div>

              <div className="appointment-booking__summary-details">
                <div>
                  <span>Date</span>
                  <strong>
                    {selectedDay
                      ? selectedDay.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
                      : 'Select a day'}
                  </strong>
                </div>
                <div>
                  <span>Time</span>
                  <strong>{selectedSlot?.time ?? 'Select a time'}</strong>
                </div>
              </div>

              <div className="appointment-booking__summary-fee">
                <span>Consultation fee</span>
                <strong>{rupeeSymbol}{docInfo.fees}</strong>
              </div>

              <button
                className="appointment-booking__submit"
                type="button"
                onClick={bookAppointment}
                disabled={!selectedSlot || isBooking}
              >
                {isBooking ? 'Booking…' : 'Book appointment'}
                {!isBooking && (
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M4 10h12m-5-5 5 5-5 5" />
                  </svg>
                )}
              </button>
              <p className="appointment-booking__summary-note" aria-live="polite">
                {selectedSlot ? 'Your chosen time is ready to book.' : 'Select a day and time to continue.'}
              </p>
            </aside>
          </div>
        )}
      </section>

      <RelatedDoctors />
    </main>
  )
}

export default Appointment
