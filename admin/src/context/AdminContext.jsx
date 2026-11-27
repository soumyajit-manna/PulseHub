import { useCallback, useState } from "react";
import { createContext } from "react";
import axios from 'axios'
import { friendlyPanelApiError, friendlyPanelRequestError, panelNotifications } from '../utils/notifications'



export const AdminContext = createContext()

const AdminContextProvider = (props) => {

    const [aToken, setAToken] = useState(localStorage.getItem('aToken') ? localStorage.getItem('aToken') : '')

    const [doctors, setDoctors] = useState([])
    const [doctorsLoading, setDoctorsLoading] = useState(false)
    const [doctorsError, setDoctorsError] = useState(false)

    const [patients, setPatients] = useState([])
    const [patientsLoading, setPatientsLoading] = useState(false)
    const [patientsError, setPatientsError] = useState(false)

    const [appointments, setAppointments] = useState([])
    const [dashData, setDashData] = useState(false)
    const [appointmentsLoading, setAppointmentsLoading] = useState(false)
    const [appointmentsError, setAppointmentsError] = useState(false)
    const [dashboardLoading, setDashboardLoading] = useState(false)
    const [dashboardError, setDashboardError] = useState(false)

    const backendUrl = import.meta.env.VITE_BACKEND_URL

    const getAllDoctors = useCallback(async () => {
        setDoctorsLoading(true)
        setDoctorsError(false)
        try {
            const { data } = await axios.post(backendUrl + `/api/admin/all-doctors`, {}, { headers: { aToken } })
            if (data.success) {
                setDoctors(data.doctors)
                return true
            } else {
                setDoctorsError(true)
                return false
            }
        } catch (error) {
            console.error(error)
            setDoctorsError(true)
            return false
        } finally {
            setDoctorsLoading(false)
        }
    }, [backendUrl, aToken])

    const changeAvailability = useCallback(async (docId) => {
        try {
            const { data } = await axios.post(backendUrl + `/api/admin/change-availability`, { docId }, { headers: { aToken } })

            if (data.success) {
                panelNotifications.success('Doctor availability has been updated.')
                await getAllDoctors()
                return true
            } else {
                panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't update availability. Please try again."))
                return false
            }
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't update availability. Please try again."))
            return false
        }
    }, [backendUrl, aToken, getAllDoctors])

    const deleteDoctor = useCallback(async (docId) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/admin/delete-doctor',
                { docId },
                { headers: { aToken } }
            )

            if (data.success) {
                setDoctors((currentDoctors) => currentDoctors.filter((doctor) => doctor._id !== docId))
                panelNotifications.success('Doctor profile deleted. Appointment history was kept.')
                return true
            }

            panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't delete this doctor profile. Please try again."))
            return false
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't delete this doctor profile. Please try again."))
            return false
        }
    }, [backendUrl, aToken])

    const getAllAppointments = useCallback(async () => {
        setAppointmentsLoading(true)
        setAppointmentsError(false)
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/appointments', { headers: { aToken } })

            if (data.success) {
                setAppointments(data.appointments)
                return true
            } else {
                setAppointmentsError(true)
                return false
            }
        } catch (error) {
            console.error(error)
            setAppointmentsError(true)
            return false
        } finally {
            setAppointmentsLoading(false)
        }
    }, [backendUrl, aToken])

    const getAllPatients = useCallback(async () => {
        setPatientsLoading(true)
        setPatientsError(false)
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/patients', { headers: { aToken } })
            if (data.success && Array.isArray(data.patients)) {
                setPatients(data.patients)
                return true
            }

            setPatientsError(true)
            return false
        } catch (error) {
            console.error(error)
            setPatientsError(true)
            return false
        } finally {
            setPatientsLoading(false)
        }
    }, [backendUrl, aToken])

    const cancelAppointment = useCallback(async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/admin/cancel-appointment', { appointmentId }, { headers: { aToken } })
            if (data.success) {
                panelNotifications.success('Appointment cancelled.')
                await getAllAppointments()
                return true
            } else {
                panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't cancel this appointment. Refresh the list and try again."))
                return false
            }
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't cancel this appointment. Refresh the list and try again."))
            return false
        }
    }, [backendUrl, aToken, getAllAppointments])

    const markRefundProcessed = useCallback(async (appointmentId) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/admin/mark-refund-processed',
                { appointmentId },
                { headers: { aToken } }
            )

            if (data.success) {
                setAppointments((currentAppointments) => currentAppointments.map((appointment) => (
                    appointment._id === appointmentId
                        ? { ...appointment, refundStatus: 'processed' }
                        : appointment
                )))
                panelNotifications.success('Refund marked as successful. The patient will see the update.')
                return true
            }

            panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't update the refund status. Please try again."))
            return false
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't update the refund status. Please try again."))
            return false
        }
    }, [backendUrl, aToken])

    const getDashData = useCallback(async () => {
        setDashboardLoading(true)
        setDashboardError(false)
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/dashboard', { headers: { aToken } })
            if (data.success) {
                setDashData(data.dashData)
                return true
            } else {
                setDashboardError(true)
                return false
            }
        } catch (error) {
            console.error(error)
            setDashboardError(true)
            return false
        } finally {
            setDashboardLoading(false)
        }
    }, [backendUrl, aToken])

    const value = {
        aToken, setAToken,
        backendUrl, doctors,
        getAllDoctors, changeAvailability, deleteDoctor, doctorsLoading, doctorsError,
        appointments, setAppointments,
        getAllAppointments,
        appointmentsLoading, appointmentsError,
        patients, getAllPatients, patientsLoading, patientsError,
        cancelAppointment, markRefundProcessed,
        dashData, getDashData, dashboardLoading, dashboardError,

    }

    return (
        <AdminContext.Provider value={value}>
            {props.children}
        </AdminContext.Provider>
    )
}

export default AdminContextProvider