import React, { useState, useEffect } from 'react'
import { Search, Clock, Archive } from 'lucide-react'
import { jobsAPI } from '../api'
import { notifyError } from '../utils/toast'

export default function ExpiredJobsPage() {
  const [jobs, setJobs] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')

  const limit = 10

  useEffect(() => {
    fetchExpiredJobs()
  }, [page, searchTerm])

  const fetchExpiredJobs = async () => {
    setLoading(true)
    try {
      const response = await jobsAPI.getExpiredJobs({
        skip: page * limit,
        limit,
      })

      // Filter by search if provided
      let filteredJobs = response.data.data
      
      if (searchTerm) {
        filteredJobs = filteredJobs.filter(job =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company_name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }

      setJobs(filteredJobs)
      setTotal(response.data.total)
    } catch (error) {
      notifyError('Failed to load expired jobs')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(0)
  }

  const totalPages = Math.ceil(total / limit)

  const getTimeStatus = (deadline, expiryDate) => {
    const now = new Date()
    const deadlineDate = deadline ? new Date(deadline) : null
    const expiry = expiryDate ? new Date(expiryDate) : null

    if (deadlineDate && deadlineDate < now) {
      const daysAgo = Math.floor((now - deadlineDate) / (1000 * 60 * 60 * 24))
      return `Expired ${daysAgo} day${daysAgo !== 1 ? 's' : ''} ago`
    }

    if (expiry && expiry < now) {
      const daysAgo = Math.floor((now - expiry) / (1000 * 60 * 60 * 24))
      return `Expired ${daysAgo} day${daysAgo !== 1 ? 's' : ''} ago`
    }

    return 'Expired'
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Archive className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Expired Job Listings</h1>
          </div>
          <p className="text-orange-100">View job opportunities that are no longer accepting applications</p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSearch}>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search job title or company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-600"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Jobs List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <Archive className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No expired jobs found</p>
            </div>
          ) : (
            <>
              {jobs.map((job) => (
                <div key={job.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                      <p className="text-gray-600 font-medium">{job.company_name}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-orange-50 px-3 py-1 rounded-full">
                      <Clock className="w-4 h-4 text-orange-600" />
                      <span className="text-orange-700 text-sm font-medium">
                        {getTimeStatus(job.deadline, job.expiry_date)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4 text-sm text-gray-600">
                    <p className="line-clamp-2">{job.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-xs text-gray-500">
                        Posted: {new Date(job.posted_date).toLocaleDateString()}
                      </p>
                      {job.deadline && (
                        <p className="text-xs text-gray-500">
                          Deadline was: {new Date(job.deadline).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <span className="inline-block bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm font-medium">
                      Closed
                    </span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center gap-4">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-gray-600">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page === totalPages - 1}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
