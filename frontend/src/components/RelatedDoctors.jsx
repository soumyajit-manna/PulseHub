import { useContext, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import './RelatedDoctors.css'

const RelatedDoctors = () => {
  const { docId } = useParams()
  const { doctors } = useContext(AppContext)
  const speciality = doctors.find((doctor) => doctor._id === docId)?.speciality

  const relatedDoctors = useMemo(
    () => speciality
      ? doctors.filter((doctor) => doctor.speciality === speciality && doctor._id !== docId)
      : [],
    [doctors, docId, speciality]
  )

  if (!relatedDoctors.length) return null

  return (
    <section className="related-doctors" aria-labelledby="related-doctors-title">
      <header className="related-doctors__header">
        <div>
          <p className="related-doctors__eyebrow">
            <span aria-hidden="true" />
            MORE CARE TO EXPLORE
          </p>
          <h2 id="related-doctors-title">Other specialists in {speciality}</h2>
        </div>
        <span className="related-doctors__count">
          {String(relatedDoctors.length).padStart(2, '0')} profiles
        </span>
      </header>

      <div className="related-doctors__grid">
        {relatedDoctors.slice(0, 4).map((doctor, index) => (
          <Link
            to={`/appointment/${doctor._id}`}
            onClick={() => window.scrollTo(0, 0)}
            className="related-doctors__card"
            key={doctor._id}
            aria-label={`View ${doctor.name}'s profile and book an appointment`}
          >
            <div className="related-doctors__photo-wrap">
              <img
                src={doctor.image}
                alt={`Portrait of ${doctor.name}`}
                loading="lazy"
              />
              <span className="related-doctors__index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className={`related-doctors__availability${doctor.available ? ' is-available' : ''}`}>
                <span aria-hidden="true" />
                {doctor.available ? 'Available' : 'Not available'}
              </span>
            </div>
            <div className="related-doctors__info">
              <span>{doctor.speciality}</span>
              <strong>{doctor.name}</strong>
              <span className="related-doctors__action">
                View profile
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" />
                </svg>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default RelatedDoctors
