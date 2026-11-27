import { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { friendlyApiError, friendlyRequestError, notifications } from '../utils/notifications'
import './MyProfile.css'

const MyProfile = () => {
  const { userData, token, backendUrl, loadUserProfileData } = useContext(AppContext)
  const [isEditing, setIsEditing] = useState(false)
  const [draftProfile, setDraftProfile] = useState(null)
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!image) {
      setImagePreview('')
      return undefined
    }

    const previewUrl = URL.createObjectURL(image)
    setImagePreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [image])

  const startEditing = () => {
    setDraftProfile({
      name: userData.name ?? '',
      phone: userData.phone ?? '',
      address: {
        line1: userData.address?.line1 ?? '',
        line2: userData.address?.line2 ?? '',
      },
      gender: userData.gender ?? '',
      dob: userData.dob ?? '',
      email: userData.email ?? '',
      image: userData.image ?? '',
    })
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setDraftProfile(null)
    setImage(null)
  }

  const handleProfileChange = (event) => {
    const { name, value } = event.target
    setDraftProfile((current) => ({ ...current, [name]: value }))
  }

  const handleAddressChange = (event) => {
    const { name, value } = event.target
    setDraftProfile((current) => ({
      ...current,
      address: { ...current.address, [name]: value },
    }))
  }

  const updateUserProfileData = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    try {
      const formData = new FormData()
      formData.append('name', draftProfile.name)
      formData.append('phone', draftProfile.phone)
      formData.append('address', JSON.stringify(draftProfile.address))
      formData.append('gender', draftProfile.gender)
      formData.append('dob', draftProfile.dob)
      if (image) formData.append('image', image)

      const { data } = await axios.post(backendUrl + '/api/user/update-profile', formData, { headers: { token } })

      if (data.success) {
        notifications.success('Your profile has been updated.')
        await loadUserProfileData()
        setIsEditing(false)
        setDraftProfile(null)
        setImage(null)
      } else {
        notifications.error(friendlyApiError(data.message, "We couldn't save your profile. Please try again."))
      }
    } catch (error) {
      console.error(error)
      notifications.error(friendlyRequestError(error, "We couldn't save your profile. Please try again."))
    } finally {
      setIsSaving(false)
    }
  }

  const activeProfile = isEditing ? draftProfile : userData
  const ProfileContainer = isEditing ? 'form' : 'div'

  return (
    <main className="my-profile-page">
      <header className="my-profile-header">
        <p className="my-profile-eyebrow"><span aria-hidden="true" /> YOUR PULSEHUB ACCOUNT</p>
        <h1>My <span>profile.</span></h1>
        <p>Keep your personal details current for a smoother care experience.</p>
      </header>

      {!userData ? (
        <section className="my-profile-message" role="status">
          {token ? (
            <>
              <span className="my-profile-spinner" aria-hidden="true" />
              <div>
                <h2>Preparing your profile</h2>
                <p>Your account details are on their way.</p>
              </div>
            </>
          ) : (
            <div>
              <h2>Sign in to view your profile.</h2>
              <p>Your personal details are only available after signing in.</p>
              <Link to="/login">Sign in</Link>
            </div>
          )}
        </section>
      ) : (
        <ProfileContainer
          className="my-profile-form"
          onSubmit={isEditing ? updateUserProfileData : undefined}
        >
          <section className="my-profile-overview" aria-label="Profile overview">
            <div className="my-profile-overview__identity">
              <div className="my-profile-avatar">
                <img
                  src={imagePreview || activeProfile.image || assets.profile_pic}
                  alt={`Profile of ${activeProfile.name}`}
                />
                {isEditing && (
                  <label className="my-profile-avatar__upload" htmlFor="my-profile-image">
                    <input
                      id="my-profile-image"
                      type="file"
                      accept="image/*"
                      onChange={(event) => setImage(event.target.files?.[0] ?? null)}
                    />
                    <img src={assets.upload_icon} alt="" />
                    <span>Change photo</span>
                  </label>
                )}
              </div>
              <div className="my-profile-overview__copy">
                <p className="my-profile-eyebrow"><span aria-hidden="true" /> PROFILE DETAILS</p>
                {isEditing ? (
                  <label className="my-profile-field my-profile-field--name">
                    <span>Full name</span>
                    <input
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={activeProfile.name}
                      onChange={handleProfileChange}
                      required
                    />
                  </label>
                ) : (
                  <h2>{activeProfile.name}</h2>
                )}
                <p className="my-profile-overview__email">{activeProfile.email}</p>
              </div>
            </div>

            <div className="my-profile-overview__actions">
              {isEditing ? (
                <>
                  <button className="my-profile-button" type="submit" disabled={isSaving}>
                    {isSaving ? 'Saving…' : 'Save changes'}
                    {!isSaving && (
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M4 10h12m-5-5 5 5-5 5" />
                      </svg>
                    )}
                  </button>
                  <button className="my-profile-cancel" type="button" onClick={cancelEditing} disabled={isSaving}>
                    Discard changes
                  </button>
                </>
              ) : (
                <button className="my-profile-edit" type="button" onClick={startEditing}>
                  Edit profile
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="m12.8 4.2 3 3M5 15l.7-3.4L13.8 3.5a1.4 1.4 0 0 1 2 0l.7.7a1.4 1.4 0 0 1 0 2L8.4 14.3 5 15Z" />
                  </svg>
                </button>
              )}
            </div>
          </section>

          <div className="my-profile-details">
            <section className="my-profile-section" aria-labelledby="profile-contact-title">
              <div className="my-profile-section__heading">
                <p>01 / CONTACT</p>
                <h2 id="profile-contact-title">How to reach you</h2>
              </div>
              <div className="my-profile-fields">
                <div className="my-profile-field">
                  <span>Email address</span>
                  <p>{activeProfile.email || 'Not provided'}</p>
                </div>
                <label className="my-profile-field">
                  <span>Phone number</span>
                  {isEditing ? (
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={activeProfile.phone}
                      onChange={handleProfileChange}
                    />
                  ) : (
                    <p>{activeProfile.phone || 'Not provided'}</p>
                  )}
                </label>
                <label className="my-profile-field my-profile-field--wide">
                  <span>Address line 1</span>
                  {isEditing ? (
                    <input
                      name="line1"
                      type="text"
                      autoComplete="address-line1"
                      value={activeProfile.address?.line1 ?? ''}
                      onChange={handleAddressChange}
                    />
                  ) : (
                    <p>{activeProfile.address?.line1 || 'Not provided'}</p>
                  )}
                </label>
                <label className="my-profile-field my-profile-field--wide">
                  <span>Address line 2</span>
                  {isEditing ? (
                    <input
                      name="line2"
                      type="text"
                      autoComplete="address-line2"
                      value={activeProfile.address?.line2 ?? ''}
                      onChange={handleAddressChange}
                    />
                  ) : (
                    <p>{activeProfile.address?.line2 || 'Not provided'}</p>
                  )}
                </label>
              </div>
            </section>

            <section className="my-profile-section" aria-labelledby="profile-personal-title">
              <div className="my-profile-section__heading">
                <p>02 / ABOUT YOU</p>
                <h2 id="profile-personal-title">Personal details</h2>
              </div>
              <div className="my-profile-fields">
                <label className="my-profile-field">
                  <span>Gender</span>
                  {isEditing ? (
                    <select name="gender" value={activeProfile.gender} onChange={handleProfileChange}>
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  ) : (
                    <p>{activeProfile.gender || 'Not provided'}</p>
                  )}
                </label>
                <label className="my-profile-field">
                  <span>Date of birth</span>
                  {isEditing ? (
                    <input
                      name="dob"
                      type="date"
                      value={activeProfile.dob}
                      onChange={handleProfileChange}
                    />
                  ) : (
                    <p>{activeProfile.dob || 'Not provided'}</p>
                  )}
                </label>
              </div>
            </section>
          </div>
        </ProfileContainer>
      )}
    </main>
  )
}

export default MyProfile
