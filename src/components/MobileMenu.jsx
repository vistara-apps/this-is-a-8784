import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import { Menu, X, Home, Camera, TrendingUp, CreditCard, User, LogOut } from 'lucide-react'

/**
 * Mobile menu component for responsive navigation
 * @returns {React.ReactNode} Mobile menu component
 */
const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, isAuthenticated, logout } = useUser()
  const location = useLocation()
  
  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }
  
  const closeMenu = () => {
    setIsOpen(false)
  }
  
  const handleLogout = async () => {
    await logout()
    closeMenu()
  }
  
  const isActive = (path) => location.pathname === path
  
  const menuItems = [
    {
      path: '/',
      label: 'Home',
      icon: <Home className="w-5 h-5" />,
      showAlways: true
    },
    {
      path: '/analysis',
      label: 'Analysis',
      icon: <Camera className="w-5 h-5" />,
      showWhenAuthenticated: true
    },
    {
      path: '/progress',
      label: 'Progress',
      icon: <TrendingUp className="w-5 h-5" />,
      showWhenAuthenticated: true
    },
    {
      path: '/pricing',
      label: 'Pricing',
      icon: <CreditCard className="w-5 h-5" />,
      showAlways: true
    }
  ]
  
  // Filter menu items based on authentication status
  const filteredMenuItems = menuItems.filter(item => 
    item.showAlways || (item.showWhenAuthenticated && isAuthenticated)
  )
  
  return (
    <div className="md:hidden">
      {/* Menu Button */}
      <button
        onClick={toggleMenu}
        className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <Menu className="w-6 h-6" />
        )}
      </button>
      
      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-25" onClick={closeMenu}>
          <div 
            className="absolute top-0 right-0 w-64 h-full bg-surface shadow-lg p-5"
            onClick={e => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={closeMenu}
              className="absolute top-4 right-4 p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Logo */}
            <div className="flex items-center space-x-2 mb-8 mt-2">
              <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">HR</span>
              </div>
              <span className="text-lg font-bold text-textPrimary">HairRevive AI</span>
            </div>
            
            {/* User Info */}
            {isAuthenticated && (
              <div className="border-b border-gray-200 pb-4 mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-medium text-textPrimary">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Navigation Links */}
            <nav className="space-y-1">
              {filteredMenuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? 'bg-primary bg-opacity-10 text-primary'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={closeMenu}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
              
              {/* Authentication Links */}
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors w-full text-left"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                  onClick={closeMenu}
                >
                  <User className="w-5 h-5" />
                  <span>Sign In</span>
                </Link>
              )}
            </nav>
            
            {/* Footer */}
            <div className="absolute bottom-5 left-5 right-5 text-xs text-gray-500">
              <p>© 2024 HairRevive AI</p>
              <div className="flex space-x-3 mt-1">
                <a href="#" className="hover:text-primary">Privacy</a>
                <a href="#" className="hover:text-primary">Terms</a>
                <a href="#" className="hover:text-primary">Contact</a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MobileMenu

