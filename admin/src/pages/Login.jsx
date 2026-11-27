import { useContext, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { friendlyPanelApiError, friendlyPanelRequestError, panelNotifications } from '../utils/notifications'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import './Login.css'

const Login = () => {
  const [role, setRole] = useState('Admin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { setAToken, backendUrl } = useContext(AdminContext)
  const { setDToken } = useContext(DoctorContext)
  const navigate = useNavigate()

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const endpoint = role === 'Admin' ? '/api/admin/login' : '/api/doctor/login'
      const { data } = await axios.post(backendUrl + endpoint, { email, password })

      if (!data.success) {
        panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't sign you in. Check your details and try again."))
        return
      }

      if (role === 'Admin') {
        localStorage.setItem('aToken', data.token)
        setAToken(data.token)
        navigate('/admin-dashboard')
      } else {
        localStorage.setItem('dToken', data.token)
        setDToken(data.token)
        navigate('/doctor-dashboard')
      }
    } catch (error) {
      panelNotifications.error(friendlyPanelRequestError(error, "We couldn't sign you in. Please try again."))
    } finally {
      setIsSubmitting(false)
    }
  }

  const isAdmin = role === 'Admin'

  return (
    <main className="portal-login">
      <section className="portal-login__story" aria-label="PulseHub secure workspace">
        <div className="portal-login__brand">
          <span className="portal-login__brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <path d="M5 21h7l4-9 7 17 4-9h8" />
            </svg>
          </span>
          <span>Pulse<span>Hub</span></span>
        </div>

        <div className="portal-login__story-copy">
          <p className="portal-login__eyebrow">
            <span aria-hidden="true" />
            SECURE CARE WORKSPACE
          </p>
          <h1>
            Care teams,
            <br />
            <span>connected.</span>
          </h1>
          <p className="portal-login__story-description">
            A calmer way to keep appointments, people, and great care moving together.
          </p>
          <div className="portal-login__trust">
            <span className="portal-login__trust-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 3 5.5 5.7v5.1c0 4.5 2.8 7.8 6.5 9.5 3.7-1.7 6.5-5 6.5-9.5V5.7L12 3Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <span>
              <strong>One secure workspace</strong>
              <small>Built for the people behind every visit</small>
            </span>
          </div>
        </div>

        <div className="portal-login__art" aria-hidden="true">
          <span className="portal-login__art-orbit portal-login__art-orbit--one" />
          <span className="portal-login__art-orbit portal-login__art-orbit--two" />
          <div className="portal-login__art-core">
            <svg viewBox="0 0 96 48" fill="none">
              <path d="M4 25h20l8-15 14 29 10-21 7 11h29" />
            </svg>
          </div>
          <span className="portal-login__art-label">CARE, CONNECTED</span>
        </div>
        <span className="portal-login__story-footer">Good care. Better days.</span>
      </section>

      <section className="portal-login__form-side">
        <form className="portal-login__form" onSubmit={onSubmitHandler}>
          <p className="portal-login__form-kicker">
            {isAdmin ? 'ADMINISTRATOR ACCESS' : 'CLINICIAN ACCESS'}
          </p>
          <h2>{isAdmin ? 'Welcome back, admin.' : 'Welcome back, doctor.'}</h2>
          <p className="portal-login__form-description">
            {isAdmin
              ? 'Sign in to manage your clinic workspace.'
              : 'Sign in to manage your appointments and profile.'}
          </p>

          <div className="portal-login__role-switch" role="radiogroup" aria-label="Choose sign-in role">
            {['Admin', 'Doctor'].map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={role === option}
                className={role === option ? 'is-active' : ''}
                onClick={() => setRole(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <label className="portal-login__field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              placeholder="you@clinic.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="portal-login__field">
            <span>Password</span>
            <span className="portal-login__password">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </span>
          </label>

          <button className="portal-login__submit" type="submit" disabled={isSubmitting}>
            <span>{isSubmitting ? 'Signing you in…' : `Sign in as ${role.toLowerCase()}`}</span>
            {!isSubmitting && (
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            )}
          </button>

          <p className="portal-login__secure-note">
            <span aria-hidden="true">✓</span>
            Your account details are protected.
          </p>
        </form>
      </section>
    </main>
  )
}

export default Login
