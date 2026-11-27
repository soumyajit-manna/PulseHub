import { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import './PortalNavigation.css'

const adminItems = [
  { to: '/admin-welcome', label: 'Welcome', icon: assets.home_icon },
  { to: '/admin-dashboard', label: 'Dashboard', icon: assets.home_icon },
  { to: '/all-appointments', label: 'Appointments', icon: assets.appointment_icon },
  { to: '/patients', label: 'Patients', icon: assets.people_icon },
  { to: '/patient-history', label: 'Patient History', icon: assets.appointment_icon },
  { to: '/add-doctor', label: 'Add Doctor', icon: assets.add_icon },
  { to: '/doctor-list', label: 'Doctors List', icon: assets.people_icon },
]

const doctorItems = [
  { to: '/doctor-welcome', label: 'Welcome', icon: assets.home_icon },
  { to: '/doctor-dashboard', label: 'Dashboard', icon: assets.home_icon },
  { to: '/doctor-appointments', label: 'Appointments', icon: assets.appointment_icon },
  { to: '/doctor-profile', label: 'Profile', icon: assets.people_icon },
]

const PortalNavigation = () => {
  const { aToken } = useContext(AdminContext)
  const { dToken } = useContext(DoctorContext)
  const isDoctor = !aToken && Boolean(dToken)
  const items = isDoctor ? doctorItems : adminItems
  const portalLabel = isDoctor ? 'Your practice' : 'Administration'
  const navigationLabel = isDoctor ? 'CLINICIAN SPACE' : 'WORKSPACE'

  return (
    <nav
      className={`portal-navigation${isDoctor ? ' portal-navigation--doctor' : ''}`}
      aria-label={`${portalLabel} navigation`}
    >
      <div className="portal-navigation__inner">
        <div className="portal-navigation__caption">
          <span>{navigationLabel}</span>
          <strong>{portalLabel}</strong>
        </div>
        <div className="portal-navigation__links">
          {items.map((item) => (
            <NavLink
              className={({ isActive }) => `portal-navigation__link${isActive ? ' is-active' : ''}`}
              to={item.to}
              key={item.to}
            >
              <span className="portal-navigation__icon">
                <img src={item.icon} alt="" aria-hidden="true" />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default PortalNavigation
