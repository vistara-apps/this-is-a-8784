import React from 'react'

const CTAButton = ({ variant = 'primary', children, onClick, disabled, className = '', ...props }) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary text-white hover:bg-blue-600 shadow-sm'
      case 'secondary':
        return 'bg-accent text-white hover:bg-green-600 shadow-sm'
      case 'outline':
        return 'bg-transparent text-primary border-2 border-primary hover:bg-primary hover:text-white'
      default:
        return 'bg-primary text-white hover:bg-blue-600 shadow-sm'
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        px-6 py-3 rounded-lg font-medium transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${getVariantClasses()}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  )
}

export default CTAButton