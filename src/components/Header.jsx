import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import { User, LogOut } from 'lucide-react'
import MobileMenu from './MobileMenu'

const Header = () => {
  const { user, logout, isAuthenticated } = useUser()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <header className="bg-surface shadow-card border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">HR</span>
            </div>
            <span className="text-xl font-bold text-textPrimary">HairRevive AI</span>
          </Link>

          {/* Desktop Navigation */}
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

          {/* User Actions - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-700">{user.name || user.email}</span>
                    {user.subscriptionStatus === 'active' && (
                      <span className="text-xs text-accent">Pro Member</span>
                    )}
                  </div>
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
          
          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            {isAuthenticated && (
              <div className="mr-4">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
              </div>
            )}
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
