import React from 'react'
import { AlertCircle, X } from 'lucide-react'

/**
 * Error alert component for displaying error messages
 * @param {Object} props - Component props
 * @param {string} props.message - Error message to display
 * @param {Function} props.onDismiss - Function to call when dismissing the error
 * @param {string} props.className - Additional CSS classes
 * @returns {React.ReactNode} Error alert component
 */
const ErrorAlert = ({ message, onDismiss, className = '' }) => {
  if (!message) return null
  
  return (
    <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start">
        <AlertCircle className="h-5 w-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-red-600">{message}</p>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="ml-3 flex-shrink-0 text-red-400 hover:text-red-500 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  )
}

export default ErrorAlert

