import './DoctorPages.css'

const practiceSections = [
  {
    title: 'Your schedule',
    description: 'Review upcoming visits and keep your day on track.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
        <path d="M7.5 3v4m9-4v4M3.5 10h17m-12 4h3m-3 3h7" />
      </svg>
    ),
  },
  {
    title: 'Patient visits',
    description: 'Manage each appointment as care progresses.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.8 20a6.2 6.2 0 0 1 12.4 0m1.3-15a3.5 3.5 0 0 1 0 6.8m1.4 2.2a5.8 5.8 0 0 1 3.3 5.3" />
      </svg>
    ),
  },
  {
    title: 'Your profile',
    description: 'Keep your practice details clear and up to date.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0m-4-10 1.5 1.5L20 9.5" />
      </svg>
    ),
  },
]

const DoctorDashboard = () => (
  <main className="doctor-page doctor-page--welcome">
    <section className="doctor-welcome" aria-labelledby="doctor-welcome-title">
      <div className="doctor-welcome__copy">
        <p className="doctor-welcome__eyebrow"><span aria-hidden="true" /> YOUR PRACTICE, CONNECTED</p>
        <h1 id="doctor-welcome-title">Welcome to your practice.</h1>
        <p className="doctor-welcome__description">
          A calm place to manage your schedule, care for patients, and keep your profile current.
        </p>
        <div className="doctor-welcome__prompt">
          <span className="doctor-welcome__prompt-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 3v18m-6-6 6 6 6-6" />
              <path d="M5 4h14" />
            </svg>
          </span>
          <span>
            <strong>Choose a section above to get started</strong>
            <small>Your appointments and profile are just a click away.</small>
          </span>
        </div>
      </div>
      <div className="doctor-welcome__art" aria-hidden="true">
        <svg viewBox="0 0 300 240" fill="none">
          <circle cx="162" cy="120" r="100" />
          <circle cx="162" cy="120" r="76" />
          <path d="M35 122h58l19-39 24 78 22-49 14 10h82" />
        </svg>
        <div className="doctor-welcome__art-card">
          <span className="doctor-welcome__art-mark">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 3v18m-9-9h18" />
            </svg>
          </span>
          <span>
            <strong>Care, connected</strong>
            <small>Your clinician workspace</small>
          </span>
        </div>
      </div>
    </section>

    <section className="doctor-welcome__sections" aria-label="Practice sections">
      {practiceSections.map((section) => (
        <article className="doctor-welcome-card" key={section.title}>
          <span className="doctor-welcome-card__icon">{section.icon}</span>
          <span>
            <strong>{section.title}</strong>
            <small>{section.description}</small>
          </span>
        </article>
      ))}
    </section>
  </main>
)

export default DoctorDashboard
