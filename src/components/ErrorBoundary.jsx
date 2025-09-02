import React from 'react'
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import CTAButton from './CTAButton'

/**
 * Fallback component to display when an error occurs
 */
const ErrorFallback = ({ error, resetErrorBoundary }) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-surface rounded-lg shadow-card p-8 max-w-lg w-full">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          
          <h2 className="text-2xl font-bold text-textPrimary mb-4">
            Something went wrong
          </h2>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 w-full text-left">
            <p className="text-sm text-red-600 font-mono overflow-auto">
              {error.message || 'An unexpected error occurred'}
            </p>
          </div>
          
          <p className="text-gray-600 mb-6">
            We apologize for the inconvenience. You can try refreshing the page or contact support if the problem persists.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <CTAButton
              onClick={resetErrorBoundary}
              className="flex items-center justify-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </CTAButton>
            
            <CTAButton
              variant="outline"
              onClick={() => window.location.href = '/'}
            >
              Go to Homepage
            </CTAButton>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Error boundary component to catch and handle unexpected errors
 */
const ErrorBoundary = ({ children }) => {
  const handleError = (error, info) => {
    // Log error to console in development
    console.error('Error caught by ErrorBoundary:', error, info)
    
    // In production, you would log to an error tracking service like Sentry
    // if (process.env.NODE_ENV === 'production') {
    //   Sentry.captureException(error, { extra: info })
    // }
  }
  
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={handleError}
      onReset={() => {
        // Reset application state here if needed
        window.location.reload()
      }}
    >
      {children}
    </ReactErrorBoundary>
  )
}

export default ErrorBoundary

