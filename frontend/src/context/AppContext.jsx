import { createContext } from "react";
import axios from "axios"
import { useState } from "react";
import { useEffect } from "react";


export const AppContext = createContext()

const AppContextProvider = (props) => {

    const rupeeSymbol = "\u20B9"
    const backendUrl = import.meta.env.VITE_BACKEND_URL

    const [doctors, setDoctors] = useState([])
    const [doctorsLoading, setDoctorsLoading] = useState(true)
    const [token, setToken] = useState(localStorage.getItem('token') ? localStorage.getItem('token') : false)
    const [userData, setUserData] = useState(false)

    const getDoctorsData = async () => {
        setDoctorsLoading(true)
        if (!backendUrl) {
            setDoctorsLoading(false)
            return
        }
        try {
            const { data } = await axios.get(backendUrl + '/api/doctor/list')
            if (data.success) {
                setDoctors(data.doctors)
            }
        } catch (error) {
            console.log(error)
        } finally {
            setDoctorsLoading(false)
        }
    }

    const loadUserProfileData = async () => {
        try {

            const { data } = await axios.get(backendUrl + '/api/user/get-profile', { headers: { token } })
            if (data.success) {
                setUserData(data.userData)
            } else {
                const message = data.message?.toLowerCase() || ''
                if (message.includes('token') || message.includes('signature') || message.includes('authorized')) {
                    localStorage.removeItem('token')
                    setToken(false)
                }
            }
        } catch (error) {
            console.log(error)
        }
    }

    const value = {
        doctors, doctorsLoading, getDoctorsData,
        rupeeSymbol,
        token, setToken,
        backendUrl,
        userData, setUserData,
        loadUserProfileData
    }

    useEffect(() => {
        getDoctorsData()
    }, [])

    useEffect(() => {
        if (token) {
            loadUserProfileData()
        } else {
            setUserData(false)
        }
    }, [token])

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider