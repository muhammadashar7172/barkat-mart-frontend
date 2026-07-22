import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '@/config/api'

const Auth = createContext()

const AuthContext = ({ children }) => {
  const [state, setState] = useState({ isAuth: false, user: null, userRole: null, isAppLoading: true })

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      api.get('/auth/me')
        .then(data => {
          setState({ isAuth: true, user: data.user, userRole: data.user.role, isAppLoading: false })
        })
        .catch(() => {
          localStorage.removeItem('token')
          setState({ isAuth: false, user: null, userRole: null, isAppLoading: false })
        })
    } else {
      setState({ isAuth: false, user: null, userRole: null, isAppLoading: false })
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    setState({ isAuth: false, user: null, userRole: null, isAppLoading: false })
  }

  return (
    <Auth.Provider value={{ ...state, handleLogout }}>
      {children}
    </Auth.Provider>
  )
}

export default AuthContext

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(Auth)
