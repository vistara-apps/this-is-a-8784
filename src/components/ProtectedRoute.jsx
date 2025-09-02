import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'

/**
 * ProtectedRoute component to restrict access to authenticated users
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if authenticated
 * @param {boolean} props.requireSubscription - Whether to require an active subscription
 * @returns {React.ReactNode} Protected route component
 */
const ProtectedRoute = ({ children, requireSubscription = false }) => {
  const { user, isAuthenticated, hasActiveSubscription, loading } = useUser()
  const location = useLocation()
  
  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />
  }
  
  // Redirect to pricing if subscription is required but not active
  if (requireSubscription && !hasActiveSubscription) {
    return <Navigate to="/pricing" state={{ from: location.pathname }} replace />
  }
  
  // Render children if all checks pass
  return children
}

export default ProtectedRoute

