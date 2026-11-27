import { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import heroImage from '../assets/pulsehub-hero-consultation.jpg'
import { friendlyApiError, friendlyRequestError, notifications } from '../utils/notifications'
import './Login.css'

const Login = () => {
  const { backendUrl, token, setToken } = useContext(AppContext)
  const navigate = useNavigate()
  const [state, setState] = useState('Sign Up')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSignUp = state === 'Sign Up'

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const endpoint = isSignUp ? '/api/user/register' : '/api/user/login'
      const payload = isSignUp ? { name, email, password } : { email, password }
      const { data } = await axios.post(backendUrl + endpoint, payload)

      if (data.success) {
        localStorage.setItem('token', data.token)
        setToken(data.token)
      } else {
        notifications.error(friendlyApiError(data.message, "We couldn't sign you in. Please check your details and try again."))
      }
    } catch (error) {
      notifications.error(friendlyRequestError(error, "We couldn't sign you in. Please try again."))
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (token) {
      navigate('/')
    }
  }, [token, navigate])

  return (
    <main className="pulse-auth">
      <img className="pulse-auth__backdrop" src={heroImage} alt="" aria-hidden="true" />
      <div className="pulse-auth__scrim" aria-hidden="true" />
      <div className="pulse-auth__layout">
        <section className="pulse-auth__form-side">
          <div className="pulse-auth__form-wrap">
            <div
              key={state}
              className={`pulse-auth__form-content ${isSignUp ? 'pulse-auth__form-content--signup' : 'pulse-auth__form-content--login'}`}
            >
              <div className="pulse-auth__form-kicker">
                <span className="pulse-auth__kicker-line" />
                {isSignUp ? 'YOUR PULSEHUB ACCOUNT' : 'WELCOME BACK'}
              </div>

              <h1 className="pulse-auth__title">
                {isSignUp ? 'Care starts here.' : 'Good to see you again.'}
              </h1>
              <p className="pulse-auth__subtitle">
                {isSignUp
                  ? 'Create an account to find and book the care you need.'
                  : 'Sign in to pick up where you left off.'}
              </p>

              <form className="pulse-auth__form" onSubmit={onSubmitHandler}>
                {isSignUp && (
                  <label className="pulse-auth__field">
                    <span>Full name</span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                    />
                  </label>
                )}

                <label className="pulse-auth__field">
                  <span>Email address</span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>

                <label className="pulse-auth__field">
                  <span>Password</span>
                  <span className="pulse-auth__password-wrap">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete={isSignUp ? 'new-password' : 'current-password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      className="pulse-auth__password-toggle"
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? 'HIDE' : 'SHOW'}
                    </button>
                  </span>
                </label>

                <button
                  className="pulse-auth__submit"
                  type="submit"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}</span>
                  {!isSubmitting && (
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M4 10h11m-4-4 4 4-4 4" />
                    </svg>
                  )}
                </button>
              </form>
            </div>

            <p className="pulse-auth__switch">
              {isSignUp ? 'Already have an account?' : 'New to PulseHub?'}
              <button
                type="button"
                onClick={() => setState(isSignUp ? 'Login' : 'Sign Up')}
              >
                {isSignUp ? 'Sign in' : 'Create an account'}
              </button>
            </p>

            <div className="pulse-auth__secure-note">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 2.5 4 5v4.3c0 3.8 2.6 6.7 6 8.2 3.4-1.5 6-4.4 6-8.2V5l-6-2.5Z" />
                <path d="m7.5 9.8 1.7 1.7 3.5-3.7" />
              </svg>
              <span>Your health journey, on your terms.</span>
            </div>
          </div>
        </section>

        <section className="pulse-auth__story" aria-label="Welcome to PulseHub">
          <div className="pulse-auth__eyebrow">
            <span className="pulse-auth__eyebrow-dot" />
            A BETTER WAY TO FIND CARE
          </div>

          <div className="pulse-auth__headline">
            <span>Care that</span>
            <span>feels more</span>
            <span className="pulse-auth__headline-accent">human.</span>
          </div>

          <p className="pulse-auth__intro">
            Meet the right doctor, book with confidence, and make your next
            health decision feel a little simpler.
          </p>

          <div className="pulse-auth__story-footer">
            <span className="pulse-auth__footer-line" />
            <span>Thoughtful care starts here</span>
          </div>
          <div className="pulse-auth__corner-mark" aria-hidden="true">PH<span>•</span></div>
        </section>
      </div>
    </main>
  )
}

export default Login
