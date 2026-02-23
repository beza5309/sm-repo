import { createContext, useContext, useEffect, useState } from 'react'
import { loginUser as loginAPI, registerUser as registerAPI, getUser } from '../api/userAPI'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // On mount, restore user from localStorage
    useEffect(() => {
        const token = localStorage.getItem('token')
        const id = localStorage.getItem('userId')
        if (token && id) {
            getUser(id)
                .then((res) => setCurrentUser(res.data))
                .catch(() => logout())
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const login = async (data) => {
        const res = await loginAPI(data)
        localStorage.setItem('token', res.data.token)
        localStorage.setItem('userId', res.data.id)
        const userRes = await getUser(res.data.id)
        setCurrentUser(userRes.data)
    }

    const register = async (data) => {
        await registerAPI(data)
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        setCurrentUser(null)
    }

    const refreshUser = async () => {
        const id = localStorage.getItem('userId')
        if (id) {
            const res = await getUser(id)
            setCurrentUser(res.data)
        }
    }

    return (
        <AuthContext.Provider value={{ currentUser, loading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
