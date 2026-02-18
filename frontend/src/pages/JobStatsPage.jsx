import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, TrendingUp, Users, Calendar } from 'lucide-react'
import { jobsAPI } from '../api'
import { useAuthStore } from '../stores'
import { notifyError } from '../utils/toast'

export default function JobStatsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [jobs, setJobs] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [sortBy, setSortBy] = useState('applications')
  const [searchTerm, setSearchTerm] = useState('')

  const limit = 10

  useEffect(() => {
    fetchJobsWithStats()
  }, [page, sortBy, searchTerm])

  const fetchJobsWithStats = async () => {
    setLoading(true)
    try {
      const response = await jobsAPI.getJobsWithStats({
        skip: page * limit,
        limit,
        sort_by: sortBy,
      })

      // Filter by search if provided
      let filteredJobs = response.data.data
      
      if (searchTerm) {
        filteredJobs = filteredJobs.filter(job =>
          job.job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.job.company_name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }

      setJobs(filteredJobs)
      setTotal(response.data.total)
    } catch (error) {
      notifyError('Failed to load job statistics')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(0)
  }

  const handleApply = (jobId) => {
    if (!isAuthenticated) {
      notifyError('Please login to apply for jobs')
      navigate('/login')
      return
    }

    navigate(`/jobs/${jobId}`)
  }

  const totalPages = Math.ceil(total / limit)

  const getDaysPostedText = (days) => {
    if (days === 0) return 'Posted today'
    if (days === 1) return 'Posted yesterday'
    if (days < 7) return `Posted ${days} days ago`
    if (days < 30) return `Posted ${Math.floor(days / 7)} weeks ago`
    return `Posted ${Math.floor(days / 30)} months ago`
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Job Statistics</h1>
          </div>
          <p className="text-purple-100">View popular jobs by applications and posting duration</p>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search job title or company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value)
                    setPage(0)
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-600"
                >
                  <option value="applications">Sort by Applications (Most)</option>
                  <option value="recent">Sort by Recent (Newest)</option>
                </select>
              </div>

              <button
                type="submit"
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Active Jobs</p>
                <p className="text-3xl font-bold text-purple-600">{total}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-purple-200" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Avg Applications</p>
                <p className="text-3xl font-bold text-purple-600">
                  {jobs.length > 0 
                    ? Math.round(jobs.reduce((sum, j) => sum + j.application_count, 0) / jobs.length)
                    : 0
                  }
                </p>
              </div>
              <Users className="w-12 h-12 text-purple-200" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Avg Days Posted</p>
                <p className="text-3xl font-bold text-purple-600">
                  {jobs.length > 0 
                    ? Math.round(jobs.reduce((sum, j) => sum + j.days_posted, 0) / jobs.length)
                    : 0
                  }
                </p>
              </div>
              <Calendar className="w-12 h-12 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Jobs List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No jobs found matching your criteria</p>
            </div>
          ) : (
            <>
              {jobs.map((item) => (
                <div key={item.job.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{item.job.title}</h3>
                      <p className="text-gray-600 font-medium">{item.job.company_name}</p>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1">
                        <Users className="w-5 h-5 text-blue-600" />
                        <span className="text-sm text-gray-600">Applications</span>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">{item.application_count}</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-gray-600">Posted</span>
                      </div>
                      <p className="text-lg font-bold text-green-600">{item.days_posted}d</p>
                      <p className="text-xs text-gray-600">{getDaysPostedText(item.days_posted)}</p>
                    </div>

                    <div className="flex flex-col gap-2 justify-center">
                      <button
                        onClick={() => navigate(`/jobs/${item.job.id}`)}
                        className="px-4 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 font-medium"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleApply(item.job.id)}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>

                  <p className="text-gray-700 text-sm">{item.job.description}</p>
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
