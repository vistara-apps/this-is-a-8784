import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Lock, CheckCircle, AlertCircle } from 'lucide-react'
import CTAButton from '../components/CTAButton'
import authService from '../services/authService'

const ResetPasswordPage = () => {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  
  // Check for reset token in URL
  useEffect(() => {
    const hash = location.hash
    if (hash && hash.includes('type=recovery')) {
      setShowForm(true)
    } else {
      setError('Invalid or missing reset token. Please request a new password reset link.')
    }
  }, [location])
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate passwords
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }
    
    try {
      setLoading(true)
      setError(null)
      
      // Update password using Supabase Auth
      await authService.updatePassword(password)
      
      setSuccess(true)
      
      // Redirect to login after a delay
      setTimeout(() => {
        navigate('/auth')
      }, 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  
  const handleRequestReset = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Show email input form
      const email = prompt('Please enter your email address to receive a password reset link')
      
      if (!email) {
        return
      }
      
      // Send password reset email
      await authService.resetPassword(email)
      
      alert('Password reset link has been sent to your email address')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  
  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-surface p-8 rounded-lg shadow-card">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-textPrimary mb-2">
              Password Reset Successful
            </h2>
            <p className="text-gray-600 mb-6">
              Your password has been updated successfully. You will be redirected to the login page.
            </p>
            <CTAButton onClick={() => navigate('/auth')}>
              Go to Login
            </CTAButton>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-surface p-8 rounded-lg shadow-card">
        <div>
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center">
              <Lock className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold text-textPrimary">
            Reset Your Password
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Enter your new password below
          </p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-600">{error}</p>
              {!showForm && (
                <button
                  onClick={handleRequestReset}
                  className="mt-2 text-sm font-medium text-primary hover:text-blue-600"
                >
                  Request a new reset link
                </button>
              )}
            </div>
          </div>
        )}
        
        {showForm ? (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter your new password"
                />
              </div>
              
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Confirm your new password"
                />
              </div>
            </div>
            
            <div>
              <CTAButton
                type="submit"
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Updating...' : 'Reset Password'}
              </CTAButton>
            </div>
          </form>
        ) : (
          <div className="mt-8 text-center">
            <p className="text-gray-600 mb-4">
              The reset link is invalid or has expired. Please request a new password reset link.
            </p>
            <CTAButton
              onClick={handleRequestReset}
              disabled={loading}
            >
              Request New Reset Link
            </CTAButton>
          </div>
        )}
        
        <div className="text-center mt-4">
          <button
            onClick={() => navigate('/auth')}
            className="text-sm text-primary hover:text-blue-600 transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  )
}

export default ResetPasswordPage

