import React, { useState, useEffect } from 'react'
import { applicationsAPI } from '../api'
import { useAuthStore } from '../stores'
import { notifyError } from '../utils/toast'
import { MapPin, Calendar, Briefcase } from 'lucide-react'
import ProtectedRoute from '../components/ProtectedRoute'

export default function ApplicationsPage() {
  const { isAuthenticated } = useAuthStore()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)

  const limit = 10

  useEffect(() => {
    if (isAuthenticated) {
      fetchApplications()
    }
  }, [page, isAuthenticated])

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const response = await applicationsAPI.getMyApplications({
        skip: page * limit,
        limit,
      })

      setApplications(response.data)
      // Note: API might not return total, adjust as needed
      setTotal(response.data.length > 0 ? (page + 1) * limit : 0)
    } catch (error) {
      notifyError('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'reviewing':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Applications</h1>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg">
              <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">You haven't applied for any jobs yet.</p>
              <a href="/jobs" className="text-blue-600 hover:text-blue-700 font-medium mt-4 inline-block">
                Start exploring jobs
              </a>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-8">
                {applications.map((app) => (
                  <div key={app.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">{app.job.title}</h3>
                        <p className="text-gray-600 font-medium">{app.job.company_name}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-bold capitalize ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </div>

                    <div className="space-y-2 mb-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{app.job.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        <span>{app.job.job_type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Applied on {new Date(app.applied_date).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm line-clamp-2 mb-4">
                      {app.job.description}
                    </p>

                    <a
                      href={`/jobs/${app.job.id}`}
                      className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                    >
                      View Job Details →
                    </a>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {total > limit && (
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-500"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 text-gray-700">Page {page + 1}</span>
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={applications.length < limit}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-500"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}
