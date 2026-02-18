import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Briefcase, MapPin, Filter } from 'lucide-react'
import { jobsAPI } from '../api'
import { useAuthStore } from '../stores'
import { notifyError, notifySuccess } from '../utils/toast'
import JobCard from '../components/JobCard'
import ProtectedRoute from '../components/ProtectedRoute'

export default function JobsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [jobs, setJobs] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const limit = 10

  useEffect(() => {
    fetchJobs()
  }, [page, searchTerm, locationFilter, categoryFilter])

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const response = await jobsAPI.searchJobs({
        skip: page * limit,
        limit,
        search: searchTerm,
        location: locationFilter,
        category: categoryFilter,
      })

      setJobs(response.data.data)
      setTotal(response.data.total)
    } catch (error) {
      notifyError('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = (jobId) => {
    if (!isAuthenticated) {
      notifyError('Please login to apply for jobs')
      navigate('/login')
      return
    }

    navigate(`/jobs/${jobId}`)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(0)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Find Your Dream Job</h2>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Job title, company, or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="relative">
                <MapPin className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Location..."
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value="">All Categories</option>
                <option value="IT">IT</option>
                <option value="FINANCE">Finance</option>
                <option value="MARKETING">Marketing</option>
                <option value="HR">HR</option>
                <option value="SALES">Sales</option>
                <option value="OPERATIONS">Operations</option>
                <option value="DESIGN">Design</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700"
            >
              Search
            </button>
          </form>
        </div>

        {/* Job Listings */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-500">Loading jobs...</div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No jobs found. Try adjusting your filters.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              <p className="text-gray-600">
                Showing {page * limit + 1} to {Math.min((page + 1) * limit, total)} of {total} jobs
              </p>
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onApply={handleApply}
                />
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
                <span className="px-4 py-2 text-gray-700">
                  Page {page + 1} of {Math.ceil(total / limit)}
                </span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={(page + 1) * limit >= total}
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
  )
}
