import { useContext, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { assets } from '../../assets/assets'
import { AdminContext } from '../../context/AdminContext'
import { friendlyPanelApiError, friendlyPanelRequestError, panelNotifications } from '../../utils/notifications'
import './AdminPages.css'

const specialties = [
  'General physician',
  'Gynecologist',
  'Dermatologist',
  'Pediatricians',
  'Neurologist',
  'Gastroenterologist',
]

const AddDoctor = () => {
  const [docImg, setDocImg] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [experience, setExperience] = useState('1 Year')
  const [fees, setFees] = useState('')
  const [about, setAbout] = useState('')
  const [speciality, setSpeciality] = useState(specialties[0])
  const [degree, setDegree] = useState('')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const previewRef = useRef('')
  const { backendUrl, aToken, getAllDoctors } = useContext(AdminContext)

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
  }, [])

  const setImage = (file) => {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      panelNotifications.error('Choose a JPG, PNG, or WebP profile photo.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      panelNotifications.error('That photo is too large. Choose an image under 5 MB.')
      return
    }

    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    const preview = URL.createObjectURL(file)
    previewRef.current = preview
    setDocImg(file)
    setImagePreview(preview)
  }

  const clearImage = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = ''
    setDocImg(null)
    setImagePreview('')
  }

  const resetForm = () => {
    clearImage()
    setName('')
    setEmail('')
    setPassword('')
    setShowPassword(false)
    setFees('')
    setAbout('')
    setAddress1('')
    setAddress2('')
    setDegree('')
    setExperience('1 Year')
    setSpeciality(specialties[0])
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    if (!docImg) {
      panelNotifications.error('Add a profile photo before creating the doctor profile.')
      return
    }
    if (password.length < 8) {
      panelNotifications.error('Use at least 8 characters for the temporary password.')
      return
    }
    if (!Number.isFinite(Number(fees)) || Number(fees) <= 0) {
      panelNotifications.error('Enter a consultation fee greater than zero.')
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('image', docImg)
      formData.append('name', name.trim())
      formData.append('email', email.trim())
      formData.append('password', password)
      formData.append('experience', experience)
      formData.append('fees', Number(fees))
      formData.append('about', about.trim())
      formData.append('speciality', speciality)
      formData.append('degree', degree.trim())
      formData.append('address', JSON.stringify({ line1: address1.trim(), line2: address2.trim() }))

      const { data } = await axios.post(
        backendUrl + '/api/admin/add-doctor',
        formData,
        { headers: { aToken } },
      )

      if (data.success) {
        panelNotifications.success('Doctor added to your care team.')
        resetForm()
        await getAllDoctors()
      } else {
        panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't add this doctor. Please check the details and try again."))
      }
    } catch (error) {
      console.error(error)
      panelNotifications.error(friendlyPanelRequestError(error, "We couldn't add this doctor. Please try again."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-add-doctor">
      <header className="admin-add-doctor__hero">
        <div>
          <p className="admin-add-doctor__eyebrow"><span aria-hidden="true" /> PROVIDER MANAGEMENT</p>
          <h1>Welcome a new doctor.</h1>
          <p>Add a trusted provider to your care team and set up their clinic profile.</p>
        </div>
        <Link to="/doctor-list" className="admin-add-doctor__hero-link">
          View doctor team
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 10h12m-5-5 5 5-5 5" />
          </svg>
        </Link>
        <svg className="admin-add-doctor__hero-art" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <circle cx="152" cy="88" r="76" />
          <circle cx="152" cy="88" r="57" />
          <path d="M60 90h28l15-27 17 55 15-35 12 7h34" />
        </svg>
      </header>

      <form className="admin-add-doctor__form" onSubmit={onSubmitHandler}>
        <aside className="admin-add-doctor__photo-card">
          <div className="admin-add-doctor__photo-heading">
            <span className="admin-add-doctor__step">01</span>
            <div>
              <h2>Doctor photo</h2>
              <p>Make the profile personal.</p>
            </div>
          </div>
          <input
            id="doctor-image"
            className="admin-add-doctor__file-input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => setImage(event.target.files?.[0])}
          />
          <label className="admin-add-doctor__dropzone" htmlFor="doctor-image">
            <img src={imagePreview || assets.upload_area} alt={imagePreview ? `Preview of ${name || 'doctor profile'}` : ''} />
            <span>{imagePreview ? 'Change photo' : 'Choose a photo'}</span>
            <small>JPG, PNG or WebP · up to 5 MB</small>
          </label>
          {imagePreview && (
            <button type="button" className="admin-add-doctor__remove-photo" onClick={clearImage}>
              Remove photo
            </button>
          )}
          <div className="admin-add-doctor__photo-tip">
            <span aria-hidden="true">✓</span>
            Use a clear, professional headshot for the best patient experience.
          </div>
          <div className="admin-add-doctor__profile-preview">
            <span className="admin-add-doctor__profile-preview-label">PROFILE PREVIEW</span>
            <div className="admin-add-doctor__preview-person">
              <img src={imagePreview || assets.upload_area} alt="" />
              <span>
                <strong>{name || 'Doctor name'}</strong>
                <small>{speciality}</small>
              </span>
            </div>
            <div className="admin-add-doctor__preview-meta">
              <span>{experience} experience</span>
              <strong>{fees ? `₹${fees}` : 'Fee not set'}</strong>
            </div>
          </div>
        </aside>

        <div className="admin-add-doctor__details">
          <section className="admin-add-doctor__section" aria-labelledby="doctor-account-title">
            <header className="admin-add-doctor__section-heading">
              <span className="admin-add-doctor__step">02</span>
              <div>
                <h2 id="doctor-account-title">Account details</h2>
                <p>Basic contact details and secure sign-in.</p>
              </div>
            </header>
            <div className="admin-add-doctor__fields">
              <label className="admin-add-doctor__field">
                <span>Doctor&apos;s full name <b>*</b></span>
                <input value={name} onChange={(event) => setName(event.target.value)} type="text" placeholder="e.g. Dr. Maya Kapoor" autoComplete="name" required />
              </label>
              <label className="admin-add-doctor__field">
                <span>Email address <b>*</b></span>
                <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="doctor@clinic.com" autoComplete="email" required />
              </label>
              <label className="admin-add-doctor__field admin-add-doctor__field--full">
                <span>Temporary password <b>*</b></span>
                <span className="admin-add-doctor__password">
                  <input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
                  <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </span>
                <small className="admin-add-doctor__hint">Share this securely with the doctor so they can sign in.</small>
              </label>
            </div>
          </section>

          <section className="admin-add-doctor__section" aria-labelledby="doctor-professional-title">
            <header className="admin-add-doctor__section-heading">
              <span className="admin-add-doctor__step">03</span>
              <div>
                <h2 id="doctor-professional-title">Professional profile</h2>
                <p>Help patients understand this doctor&apos;s expertise.</p>
              </div>
            </header>
            <div className="admin-add-doctor__fields">
              <label className="admin-add-doctor__field">
                <span>Speciality <b>*</b></span>
                <select value={speciality} onChange={(event) => setSpeciality(event.target.value)}>
                  {specialties.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="admin-add-doctor__field">
                <span>Degree <b>*</b></span>
                <input value={degree} onChange={(event) => setDegree(event.target.value)} type="text" placeholder="e.g. MBBS, MD" required />
              </label>
              <label className="admin-add-doctor__field">
                <span>Experience <b>*</b></span>
                <select value={experience} onChange={(event) => setExperience(event.target.value)}>
                  {[...Array(10)].map((_, index) => {
                    const years = index + 1
                    return <option key={years} value={`${years} ${years === 1 ? 'Year' : 'Years'}`}>{years} {years === 1 ? 'Year' : 'Years'}</option>
                  })}
                  <option value="10 Years +">10 Years +</option>
                </select>
              </label>
              <label className="admin-add-doctor__field">
                <span>Consultation fee <b>*</b></span>
                <span className="admin-add-doctor__fee-input">
                  <span>₹</span>
                  <input value={fees} onChange={(event) => setFees(event.target.value)} type="number" min="1" step="1" placeholder="500" required />
                </span>
              </label>
              <label className="admin-add-doctor__field admin-add-doctor__field--full">
                <span>Clinic address <b>*</b></span>
                <input value={address1} onChange={(event) => setAddress1(event.target.value)} type="text" placeholder="Address line 1" autoComplete="street-address" required />
                <input value={address2} onChange={(event) => setAddress2(event.target.value)} type="text" placeholder="Address line 2" required />
              </label>
              <label className="admin-add-doctor__field admin-add-doctor__field--full">
                <span>About the doctor <b>*</b></span>
                <textarea value={about} onChange={(event) => setAbout(event.target.value)} rows={4} maxLength={500} placeholder="Share the doctor's experience, approach to care, and areas of expertise." required />
                <small className="admin-add-doctor__hint">{about.length}/500 characters</small>
              </label>
            </div>
          </section>

          <footer className="admin-add-doctor__submit-bar">
            <span>Fields marked <b>*</b> are required.</span>
            <button type="submit" disabled={submitting}>
              {submitting ? 'Creating profile…' : 'Create doctor profile'}
              {!submitting && (
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" />
                </svg>
              )}
            </button>
          </footer>
        </div>
      </form>
    </main>
  )
}

export default AddDoctor
