import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Doctors from './pages/Doctors'
import Login from './pages/Login'
import About from './pages/About'
import Contact from './pages/Contact'
import MyProfile from './pages/MyProfile'
import MyAppointments from './pages/MyAppointments'
import Appointment from './pages/Appointment'
import NotFound from './pages/NotFound'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './notifications.css'

const StartupLoader = () => (
  <div className="boot-screen" role="status" aria-label="Loading PulseHub">
    <div className="boot-content">
      <div className="boot-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40">
          <path d="M4 21h8l4-9 7 17 4-9h9" />
        </svg>
      </div>
      <p className="boot-brand">Pulse<span>Hub</span></p>
      <p className="boot-caption">Preparing your care experience</p>
      <div className="boot-progress" aria-hidden="true"><span></span></div>
    </div>
  </div>
)

const App = () => {
  const [isStarting, setIsStarting] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsStarting(false), 2400)
    return () => window.clearTimeout(timer)
  }, [])

  if (isStarting) {
    return <StartupLoader />
  }

  return (
    <div className='mx-4 sm:mx-[10%]'>
      <ToastContainer
        position="bottom-right"
        autoClose={3800}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        toastClassName="pulse-toast"
        bodyClassName="pulse-toast__body"
        progressClassName="pulse-toast__progress"
      />
      <Navbar />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/doctors' element={<Doctors />} />
        <Route path='/doctors/:speciality' element={<Doctors />} />
        <Route path='/login' element={<Login />} />
        <Route path='/about' element={<About />} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/my-profile' element={<MyProfile />} />
        <Route path='/my-appointments' element={<MyAppointments />} />
        <Route path='/appointment/:docId' element={<Appointment />} />
        <Route path='*' element={<NotFound />} />
      </Routes>
      <Footer />

    </div>
  )
}

export default App

