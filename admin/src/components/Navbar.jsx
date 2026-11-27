import { useContext } from 'react'
import { AdminContext } from '../context/AdminContext'
import { useNavigate } from 'react-router-dom'
import { DoctorContext } from '../context/DoctorContext'
import './Navbar.css'

const Navbar = () => {

    const { aToken, setAToken } = useContext(AdminContext)
    const { dToken, setDToken } = useContext(DoctorContext)
    const navigate = useNavigate()

    const logout = () => {
        navigate('/')
        aToken && setAToken('')
        aToken && localStorage.removeItem('aToken')
        dToken && setDToken('')
        dToken && localStorage.removeItem('dToken')
    }

    return (
        <header className="portal-topbar">
            <div className="portal-topbar__inner">
                <div className="portal-topbar__identity">
                    <div className="portal-topbar__brand" aria-label="PulseHub">
                        <span className="portal-topbar__mark" aria-hidden="true">
                            <svg viewBox="0 0 40 40" fill="none">
                                <path d="M5 21h7l4-9 7 17 4-9h8" />
                            </svg>
                        </span>
                        <span className="portal-topbar__brand-copy">
                            <span className="portal-topbar__wordmark">Pulse<span>Hub</span></span>
                            <span className="portal-topbar__tagline">CARE, CONNECTED</span>
                        </span>
                    </div>
                    <span className={`portal-topbar__role${dToken && !aToken ? ' portal-topbar__role--doctor' : ''}`}>
                        <span aria-hidden="true" />
                        {aToken ? 'Admin workspace' : 'Doctor workspace'}
                    </span>
                </div>
                <button onClick={logout} className="portal-topbar__logout" type="button">
                    <span>Logout</span>
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M8 4H4v12h4m3-3 4-3-4-3m4 3H7" />
                    </svg>
                </button>
            </div>
        </header>
    )
}

export default Navbar
