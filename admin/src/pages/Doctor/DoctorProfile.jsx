import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../../context/AppContext'
import { DoctorContext } from '../../context/DoctorContext'
import { experienceOptions } from '../../utils/doctorOptions'
import './DoctorPages.css'

const getInitials = (name = '') => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0])
  .join('')
  .toUpperCase() || 'DR'

const DoctorProfile = () => {
  const {
    dToken,
    profileData,
    getProfileData,
    profileLoading,
    profileError,
    updateDoctorProfile,
    profileUpdating,
    deleteDoctorProfile,
    profileDeleting,
  } = useContext(DoctorContext)
  const { currency } = useContext(AppContext)
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(null)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (dToken) getProfileData()
  }, [dToken, getProfileData])

  const beginEditing = () => {
    setDraft({
      fees: profileData.fees ?? '',
      degree: profileData.degree || '',
      experience: profileData.experience || '',
      address: {
        line1: profileData.address?.line1 || '',
        line2: profileData.address?.line2 || '',
      },
      available: Boolean(profileData.available),
      about: profileData.about || '',
    })
    setFormError('')
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setDraft(null)
    setFormError('')
  }

  const handleSave = async (event) => {
    event.preventDefault()
    const fees = Number(draft.fees)
    if (!Number.isFinite(fees) || fees <= 0) {
      setFormError('Please enter a consultation fee greater than zero.')
      return
    }

    const degree = draft.degree.trim()
    const experience = draft.experience.trim()
    const about = draft.about.trim()
    const address = {
      line1: draft.address.line1.trim(),
      line2: draft.address.line2.trim(),
    }

    if (!degree || !experience || !address.line1 || !about) {
      setFormError('Please complete all required profile details.')
      return
    }

    setFormError('')
    const updated = await updateDoctorProfile({
      fees,
      degree,
      experience,
      address,
      available: draft.available,
      about,
    })
    if (updated) {
      setIsEditing(false)
      setDraft(null)
    }
  }

  const handleDeleteProfile = async () => {
    const confirmed = window.confirm(
      'Delete your profile? It will be removed from the patient directory and database. Appointment history will be kept. This cannot be undone.'
    )
    if (!confirmed) return

    const deleted = await deleteDoctorProfile()
    if (deleted) navigate('/', { replace: true })
  }

  if (!profileData && profileLoading) {
    return (
      <main className="doctor-page">
        <div className="doctor-state" role="status">
          <span className="doctor-spinner" aria-hidden="true" />
          <strong>Loading your professional profile</strong>
          <span>Your practice information will be ready in a moment.</span>
        </div>
      </main>
    )
  }

  if (!profileData && profileError) {
    return (
      <main className="doctor-page">
        <div className="doctor-state doctor-state--error" role="alert">
          <span className="doctor-state__icon" aria-hidden="true">!</span>
          <strong>We couldn&apos;t load your profile.</strong>
          <span>Check your connection and try again.</span>
          <button className="doctor-page__button doctor-page__button--primary" type="button" onClick={getProfileData}>
            Load profile
          </button>
        </div>
      </main>
    )
  }

  if (!profileData) return null

  const address = [profileData.address?.line1, profileData.address?.line2].filter(Boolean).join(', ')

  return (
    <main className="doctor-page">
      <header className="doctor-page__hero">
        <div className="doctor-page__hero-copy">
          <p className="doctor-page__eyebrow"><span aria-hidden="true" /> YOUR PROFESSIONAL PRESENCE</p>
          <h1>Your profile, your practice.</h1>
          <p>Keep the details patients see accurate, welcoming, and up to date.</p>
        </div>
        <div className="doctor-page__hero-actions">
          <button
            className="doctor-page__button doctor-page__button--light"
            type="button"
            onClick={getProfileData}
            disabled={profileLoading || isEditing}
          >
            <svg viewBox="0 0 20 20"><path d="M16.5 8a6.5 6.5 0 0 0-11.2-2L3.5 8m0-4v4h4m-4 4a6.5 6.5 0 0 0 11.2 2l1.8-2m0 4v-4h-4" /></svg>
            {profileLoading ? 'Refreshing…' : 'Refresh profile'}
          </button>
          <button
            className="doctor-page__button doctor-page__button--danger-light"
            type="button"
            onClick={handleDeleteProfile}
            disabled={profileDeleting || profileLoading || isEditing}
          >
            {profileDeleting ? 'Deleting…' : 'Delete my profile'}
          </button>
        </div>
      </header>

      {profileError && (
        <div className="doctor-inline-alert" role="status">
          <span>We couldn&apos;t refresh your profile. Showing the details loaded earlier.</span>
          <button type="button" onClick={getProfileData}>Refresh profile</button>
        </div>
      )}

      <div className="doctor-profile-grid">
        <section className="doctor-profile-card" aria-label="Doctor identity">
          <div className="doctor-profile-card__avatar">
            <span>{getInitials(profileData.name)}</span>
            {profileData.image && (
              <img src={profileData.image} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} />
            )}
          </div>
          <h2>{profileData.name || 'Doctor profile'}</h2>
          <p className="doctor-profile-card__specialty">{profileData.speciality || 'Specialty not listed'}</p>
          <p className="doctor-profile-card__email">{profileData.email || 'Email not provided'}</p>
          <div className="doctor-profile-card__credentials">
            <span>{profileData.degree || 'Degree not listed'}</span>
            <span>{profileData.experience || 'Experience not listed'}</span>
          </div>
          <span className={`doctor-status doctor-status--${profileData.available ? 'available' : 'unavailable'}`}>
            {profileData.available ? 'Available for bookings' : 'Bookings paused'}
          </span>
        </section>

        <section className="doctor-profile-details" aria-labelledby="doctor-practice-details">
          <header className="doctor-profile-details__header">
            <div>
              <p className="doctor-panel__eyebrow">PATIENT-FACING INFORMATION</p>
              <h2 id="doctor-practice-details">Practice details</h2>
            </div>
            {!isEditing && (
              <button className="doctor-page__button doctor-page__button--quiet" type="button" onClick={beginEditing}>
                <svg viewBox="0 0 20 20"><path d="m13.5 4.5 2 2M4 16l3.8-.8 8.5-8.5a1.4 1.4 0 0 0-2-2l-8.5 8.5L5 17h11" /></svg>
                Edit details
              </button>
            )}
          </header>

          {isEditing ? (
            <form className="doctor-profile-edit-form" onSubmit={handleSave}>
              <label>
                Consultation fee ({currency})
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={draft.fees}
                  onChange={(event) => setDraft((current) => ({ ...current, fees: event.target.value }))}
                />
              </label>
              <div className="doctor-profile-edit-form__credentials">
                <label>
                  Degree
                  <input
                    type="text"
                    required
                    value={draft.degree}
                    onChange={(event) => setDraft((current) => ({ ...current, degree: event.target.value }))}
                  />
                </label>
                <label>
                  Experience
                  <select
                    required
                    value={draft.experience}
                    onChange={(event) => setDraft((current) => ({ ...current, experience: event.target.value }))}
                  >
                    {!experienceOptions.includes(draft.experience) && (
                      <option value={draft.experience}>{draft.experience} (current)</option>
                    )}
                    {experienceOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </label>
              </div>
              <div className="doctor-profile-edit-form__address">
                <label>
                  Address line 1
                  <input
                    type="text"
                    required
                    value={draft.address.line1}
                    onChange={(event) => setDraft((current) => ({
                      ...current,
                      address: { ...current.address, line1: event.target.value },
                    }))}
                  />
                </label>
                <label>
                  Address line 2
                  <input
                    type="text"
                    value={draft.address.line2}
                    onChange={(event) => setDraft((current) => ({
                      ...current,
                      address: { ...current.address, line2: event.target.value },
                    }))}
                  />
                </label>
              </div>
              <label>
                About your care
                <textarea
                  required
                  rows="4"
                  value={draft.about}
                  onChange={(event) => setDraft((current) => ({ ...current, about: event.target.value }))}
                />
              </label>
              <label className="doctor-profile-edit-form__availability">
                <input
                  type="checkbox"
                  checked={draft.available}
                  onChange={(event) => setDraft((current) => ({ ...current, available: event.target.checked }))}
                />
                Accepting new appointments
              </label>
              {formError && <p className="doctor-profile-form-error" role="alert">{formError}</p>}
              <div className="doctor-profile-edit-form__actions">
                <button className="doctor-page__button doctor-page__button--quiet" type="button" onClick={cancelEditing}>
                  Discard
                </button>
                <button className="doctor-page__button doctor-page__button--primary" type="submit" disabled={profileUpdating}>
                  {profileUpdating ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="doctor-profile-details__body">
              <div className="doctor-profile-detail">
                <span>Consultation fee</span>
                <strong>{currency}{Number(profileData.fees || 0).toLocaleString('en-IN')} / visit</strong>
              </div>
              <div className="doctor-profile-detail">
                <span>Clinic address</span>
                <strong>{address || 'Address not provided'}</strong>
              </div>
              <div className="doctor-profile-detail">
                <span>Booking status</span>
                <strong>{profileData.available ? 'Accepting appointments' : 'Not accepting appointments'}</strong>
              </div>
              <div className="doctor-profile-detail">
                <span>Specialty</span>
                <strong>{profileData.speciality || 'Not listed'}</strong>
              </div>
            </div>
          )}
        </section>

        <section className="doctor-profile-about" aria-labelledby="doctor-about-title">
          <p className="doctor-panel__eyebrow">A NOTE FOR YOUR PATIENTS</p>
          <h2 id="doctor-about-title">About your care</h2>
          <p>{profileData.about || 'Add a short introduction to help patients get to know your approach to care.'}</p>
        </section>
      </div>
    </main>
  )
}

export default DoctorProfile
