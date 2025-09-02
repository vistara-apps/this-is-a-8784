import React from 'react'
import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import CTAButton from '../components/CTAButton'

/**
 * 404 Not Found page
 * @returns {React.ReactNode} Not found page component
 */
const NotFoundPage = () => {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mb-6">
          <div className="text-9xl font-bold text-primary">404</div>
          <h1 className="mt-4 text-3xl font-bold text-textPrimary">Page Not Found</h1>
          <p className="mt-2 text-gray-600">
            Sorry, we couldn't find the page you're looking for.
          </p>
        </div>
        
        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
          <CTAButton as={Link} to="/" className="flex items-center justify-center">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </CTAButton>
          <CTAButton as={Link} to="/analysis" variant="outline">
            Try Hair Analysis
          </CTAButton>
        </div>
        
        <div className="mt-12">
          <p className="text-sm text-gray-500">
            If you believe this is an error, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage

