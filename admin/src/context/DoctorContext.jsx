import { useCallback, useState } from "react";
import { createContext } from "react";
import axios from 'axios'
import { friendlyPanelApiError, friendlyPanelRequestError, panelNotifications } from '../utils/notifications'



export const DoctorContext = createContext()

const DoctorContextProvider = (props) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL

    const [dToken, setDToken] = useState(localStorage.getItem('dToken') ? localStorage.getItem('dToken') : '')

    const [appointments, setAppointments] = useState([])
    const [appointmentsLoading, setAppointmentsLoading] = useState(false)
    const [appointmentsError, setAppointmentsError] = useState(false)
    const [dashData, setDashData] = useState(false)
    const [dashboardLoading, setDashboardLoading] = useState(false)
    const [dashboardError, setDashboardError] = useState(false)
    const [profileData, setProfileData] = useState(false)
    const [profileLoading, setProfileLoading] = useState(false)
    const [profileError, setProfileError] = useState(false)
    const [profileUpdating, setProfileUpdating] = useState(false)
    const [profileDeleting, setProfileDeleting] = useState(false)


    const getAppointments = useCallback(async () => {
        setAppointmentsLoading(true)
        setAppointmentsError(false)
        try {
            const { data } = await axios.get(backendUrl + '/api/doctor/appointments', { headers: { dToken } })

            if (data.success) {
                setAppointments(data.appointments || [])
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
    }, [backendUrl, dToken])

    const completeAppointment = useCallback(async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/doctor/complete-appointment', { appointmentId }, { headers: { dToken } })
            if (data.success) {
                panelNotifications.success('Visit marked complete.')
                await getAppointments()
                return true
            } else {
                panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't complete this visit. Please try again."))
                return false
            }
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't complete this visit. Please try again."))
            return false
        }
    }, [backendUrl, dToken, getAppointments])


    const cancelAppointment = useCallback(async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/doctor/cancel-appointment', { appointmentId }, { headers: { dToken } })
            if (data.success) {
                panelNotifications.success('Appointment cancelled.')
                await getAppointments()
                return true
            } else {
                panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't cancel this appointment. Please try again."))
                return false
            }
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't cancel this appointment. Please try again."))
            return false
        }
    }, [backendUrl, dToken, getAppointments])

    const getDashData = useCallback(async () => {
        setDashboardLoading(true)
        setDashboardError(false)
        try {
            const { data } = await axios.get(backendUrl + '/api/doctor/dashboard', { headers: { dToken } })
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
    }, [backendUrl, dToken])

    const getProfileData = useCallback(async () => {
        setProfileLoading(true)
        setProfileError(false)
        try {
            const { data } = await axios.get(backendUrl + '/api/doctor/profile', { headers: { dToken } })
            if (data.success) {
                setProfileData(data.profileData)
                return true
            }
            setProfileError(true)
            return false
        } catch (error) {
            console.error(error)
            setProfileError(true)
            return false
        } finally {
            setProfileLoading(false)
        }
    }, [backendUrl, dToken])

    const updateDoctorProfile = useCallback(async (profileUpdate) => {
        setProfileUpdating(true)
        try {
            const { data } = await axios.post(
                backendUrl + '/api/doctor/update-profile',
                profileUpdate,
                { headers: { dToken } }
            )

            if (data.success) {
                setProfileData(data.profileData)
                panelNotifications.success('Your profile changes are saved.')
                return true
            }

            panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't save your profile. Please try again."))
            return false
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't save your profile. Please try again."))
            return false
        } finally {
            setProfileUpdating(false)
        }
    }, [backendUrl, dToken])

    const deleteDoctorProfile = useCallback(async () => {
        setProfileDeleting(true)
        try {
            const { data } = await axios.delete(
                backendUrl + '/api/doctor/profile',
                { headers: { dToken } }
            )

            if (data.success) {
                panelNotifications.success('Your profile was deleted. Appointment history was kept.')
                localStorage.removeItem('dToken')
                setDToken('')
                setProfileData(false)
                return true
            }

            panelNotifications.error(friendlyPanelApiError(data.message, "We couldn't delete your profile. Please try again."))
            return false
        } catch (error) {
            console.error(error)
            panelNotifications.error(friendlyPanelRequestError(error, "We couldn't delete your profile. Please try again."))
            return false
        } finally {
            setProfileDeleting(false)
        }
    }, [backendUrl, dToken])

    const value = {
        dToken, setDToken,
        backendUrl,
        appointments, setAppointments,
        getAppointments, appointmentsLoading, appointmentsError,
        completeAppointment, cancelAppointment,
        dashData, setDashData, getDashData, dashboardLoading, dashboardError,
        profileData, setProfileData, getProfileData, profileLoading, profileError,
        updateDoctorProfile, profileUpdating,
        deleteDoctorProfile, profileDeleting
    }

    return (
        <DoctorContext.Provider value={value}>
            {props.children}
        </DoctorContext.Provider>
    )
}

export default DoctorContextProvider