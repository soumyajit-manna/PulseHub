import './AdminPages.css'

const workspaceSections = [
  {
    title: 'Appointments',
    description: 'Keep clinic bookings and schedules organized.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
        <path d="M7.5 3v4m9-4v4M3.5 10h17m-12 4h3m-3 3h7" />
      </svg>
    ),
  },
  {
    title: 'Care team',
    description: 'Add doctors and keep provider details current.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.8 20a6.2 6.2 0 0 1 12.4 0m1.3-15a3.5 3.5 0 0 1 0 6.8m1.4 2.2a5.8 5.8 0 0 1 3.3 5.3" />
      </svg>
    ),
  },
  {
    title: 'Patient activity',
    description: 'Stay informed as patients book their care.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20.5 8.8c0 4.7-8.5 10-8.5 10s-8.5-5.3-8.5-10A4.3 4.3 0 0 1 12 6.5a4.3 4.3 0 0 1 8.5 2.3Z" />
        <path d="M3 12h4l2-3 3 6 2-3h7" />
      </svg>
    ),
  },
]

const Dashboard = () => (
  <main className="admin-dashboard admin-dashboard--welcome">
    <section className="admin-welcome" aria-labelledby="admin-welcome-title">
      <div className="admin-welcome__copy">
        <p className="admin-welcome__eyebrow"><span aria-hidden="true" /> PULSEHUB ADMIN WORKSPACE</p>
        <h1 id="admin-welcome-title">Welcome back, administrator.</h1>
        <p className="admin-welcome__description">
          Your clinic&apos;s people and appointments are all within reach.
        </p>
        <div className="admin-welcome__prompt">
          <span className="admin-welcome__prompt-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 3v18m-6-6 6 6 6-6" />
              <path d="M5 4h14" />
            </svg>
          </span>
          <span>
            <strong>Choose a section above to get started</strong>
            <small>Use the panel navigation to manage your clinic workspace.</small>
          </span>
        </div>
      </div>
      <div className="admin-welcome__art" aria-hidden="true">
        <svg viewBox="0 0 300 240" fill="none">
          <circle cx="162" cy="120" r="100" />
          <circle cx="162" cy="120" r="76" />
          <path d="M35 122h58l19-39 24 78 22-49 14 10h82" />
        </svg>
        <div className="admin-welcome__art-card">
          <span className="admin-welcome__art-mark">P</span>
          <span>
            <strong>Clinic workspace</strong>
            <small>Care, connected</small>
          </span>
        </div>
      </div>
    </section>

    <section className="admin-welcome__sections" aria-label="Workspace sections">
      {workspaceSections.map((section) => (
        <article className="admin-welcome-card" key={section.title}>
          <span className="admin-welcome-card__icon">{section.icon}</span>
          <span>
            <strong>{section.title}</strong>
            <small>{section.description}</small>
          </span>
        </article>
      ))}
    </section>
  </main>
)

export default Dashboard
