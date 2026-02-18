import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, LogOut, User, LogIn, ChevronDown } from 'lucide-react'
import { useAuthStore } from '../stores'

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const [showJobsMenu, setShowJobsMenu] = useState(false)

  return (
    <header className="bg-white shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">We-Job</span>
          </Link>

          <div className="flex items-center gap-6">
            {/* Jobs Dropdown */}
            <div className="relative group">
              <button 
                className="flex items-center gap-2 text-gray-700 hover:text-blue-600 font-medium"
                onMouseEnter={() => setShowJobsMenu(true)}
                onMouseLeave={() => setShowJobsMenu(false)}
              >
                Jobs
                <ChevronDown className="w-4 h-4" />
              </button>
              
              {showJobsMenu && (
                <div 
                  className="absolute left-0 mt-0 w-48 bg-white rounded-lg shadow-lg py-2 z-50"
                  onMouseEnter={() => setShowJobsMenu(true)}
                  onMouseLeave={() => setShowJobsMenu(false)}
                >
                  <Link to="/jobs" className="block px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                    All Jobs
                  </Link>
                  <Link to="/jobs/new" className="block px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                    New Listings
                  </Link>
                  <Link to="/jobs/stats" className="block px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                    Job Statistics
                  </Link>
                  <Link to="/jobs/expired" className="block px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                    Expired Jobs
                  </Link>
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <>
                <Link to="/applications" className="text-gray-700 hover:text-blue-600 font-medium">
                  My Applications
                </Link>

                <div className="flex items-center gap-3">
                  <Link to="/profile" className="flex items-center gap-2 text-gray-700 hover:text-blue-600">
                    <User className="w-5 h-5" />
                    <span>{user?.username}</span>
                  </Link>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  <LogIn className="w-4 h-4" />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
