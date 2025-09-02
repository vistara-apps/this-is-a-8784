import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import { User, LogOut, Menu } from 'lucide-react'

const Header = () => {
  const { user, logout, isAuthenticated } = useUser()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <header className="bg-surface shadow-card border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">HR</span>
            </div>
            <span className="text-xl font-bold text-textPrimary">HairRevive AI</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors ${
                isActive('/') ? 'text-primary' : 'text-gray-600 hover:text-primary'
              }`}
            >
              Home
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/analysis"
                  className={`text-sm font-medium transition-colors ${
                    isActive('/analysis') ? 'text-primary' : 'text-gray-600 hover:text-primary'
                  }`}
                >
                  Analysis
                </Link>
                <Link
                  to="/progress"
                  className={`text-sm font-medium transition-colors ${
                    isActive('/progress') ? 'text-primary' : 'text-gray-600 hover:text-primary'
                  }`}
                >
                  Progress
                </Link>
              </>
            )}
            <Link
              to="/pricing"
              className={`text-sm font-medium transition-colors ${
                isActive('/pricing') ? 'text-primary' : 'text-gray-600 hover:text-primary'
              }`}
            >
              Pricing
            </Link>
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">{user.email}</span>
                  {user.subscriptionStatus === 'active' && (
                    <span className="px-2 py-1 text-xs bg-accent text-white rounded-full">Pro</span>
                  )}
                </div>
                <button
                  onClick={logout}
                  className="flex items-center space-x-1 text-sm text-gray-600 hover:text-primary transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header