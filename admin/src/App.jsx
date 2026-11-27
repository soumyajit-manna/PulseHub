import Login from './pages/Login'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './notifications.css'
import { useContext } from 'react';
import { AdminContext } from './context/AdminContext';
import Navbar from './components/Navbar';
import PortalNavigation from './components/PortalNavigation';
import { Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Admin/Dashboard';
import AdminOverview from './pages/Admin/AdminOverview';
import AllAppointments from './pages/Admin/AllAppointments';
import AddDoctor from './pages/Admin/AddDoctor';
import DoctorsList from './pages/Admin/DoctorsList';
import PatientsList from './pages/Admin/PatientsList';
import PatientHistory from './pages/Admin/PatientHistory';
import { DoctorContext } from './context/DoctorContext';
import DoctorDashboard from './pages/Doctor/DoctorDashboard';
import DoctorOverview from './pages/Doctor/DoctorOverview';
import DoctorAppointments from './pages/Doctor/DoctorAppointments';
import DoctorProfile from './pages/Doctor/DoctorProfile';

const PanelToastContainer = () => (
  <ToastContainer
    position="top-right"
    autoClose={4000}
    newestOnTop
    closeOnClick
    pauseOnFocusLoss
    draggable
    pauseOnHover
    limit={3}
    toastClassName="panel-toast"
    bodyClassName="panel-toast__body"
  />
)

const App = () => {

  const { aToken } = useContext(AdminContext)
  const { dToken } = useContext(DoctorContext)

  return aToken || dToken ? (
    <div className='portal-shell min-h-screen bg-[#F8F9FD]'>
      <PanelToastContainer />
      <Navbar />
      <PortalNavigation />
      <div className='portal-main'>
        <Routes>
          {/* Admin Route */}
          <Route
            path='/'
            element={<Navigate to={aToken ? '/admin-welcome' : '/doctor-welcome'} replace />}
          />
          <Route path='/admin-welcome' element={<Dashboard />} />
          <Route path='/admin-dashboard' element={<AdminOverview />} />
          <Route path='/all-appointments' element={<AllAppointments />} />
          <Route path='/patients' element={aToken ? <PatientsList /> : <Navigate to='/doctor-welcome' replace />} />
          <Route path='/patient-history' element={aToken ? <PatientHistory /> : <Navigate to='/doctor-welcome' replace />} />
          <Route path='/add-doctor' element={<AddDoctor />} />
          <Route path='/doctor-list' element={<DoctorsList />} />

          {/* Doctor Route */}
          <Route path='/doctor-welcome' element={<DoctorDashboard />} />
          <Route path='/doctor-dashboard' element={<DoctorOverview />} />
          <Route path='/doctor-appointments' element={<DoctorAppointments />} />
          <Route path='/doctor-profile' element={<DoctorProfile />} />

        </Routes>
      </div>
    </div>
  ) : (
    <>
      <Login />
      <PanelToastContainer />
    </>
  )
}

export default App
