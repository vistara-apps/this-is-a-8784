import React, { createContext, useContext, useState, useEffect } from 'react'

const UserContext = createContext()

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('hairrevive_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (userData) => {
    const userWithSubscription = {
      ...userData,
      subscriptionStatus: userData.subscriptionStatus || 'trial',
      createdAt: userData.createdAt || new Date().toISOString()
    }
    setUser(userWithSubscription)
    localStorage.setItem('hairrevive_user', JSON.stringify(userWithSubscription))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('hairrevive_user')
  }

  const updateSubscription = (status) => {
    if (user) {
      const updatedUser = { ...user, subscriptionStatus: status }
      setUser(updatedUser)
      localStorage.setItem('hairrevive_user', JSON.stringify(updatedUser))
    }
  }

  const value = {
    user,
    login,
    logout,
    updateSubscription,
    loading,
    isAuthenticated: !!user,
    hasActiveSubscription: user?.subscriptionStatus === 'active'
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}