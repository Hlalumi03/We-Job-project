import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Briefcase, MapPin, Sparkles } from 'lucide-react'
import { jobsAPI } from '../api'
import { useAuthStore } from '../stores'
import { notifyError, notifySuccess } from '../utils/toast'
import JobCard from '../components/JobCard'

export default function NewJobsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [jobs, setJobs] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [daysFilter, setDaysFilter] = useState(7)

  const limit = 10

  useEffect(() => {
    fetchNewJobs()
  }, [page, searchTerm, locationFilter, daysFilter])

  const fetchNewJobs = async () => {
    setLoading(true)
    try {
      const response = await jobsAPI.getNewJobs({
        skip: page * limit,
        limit,
        days: daysFilter,
      })

      // Filter by search and location if provided
      let filteredJobs = response.data.data
      
      if (searchTerm) {
        filteredJobs = filteredJobs.filter(job =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company_name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }

      if (locationFilter) {
        filteredJobs = filteredJobs.filter(job =>
          job.location.toLowerCase().includes(locationFilter.toLowerCase())
        )
      }

      setJobs(filteredJobs)
      setTotal(response.data.total)
    } catch (error) {
      notifyError('Failed to load new jobs')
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

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8" />
            <h1 className="text-3xl font-bold">New Job Listings</h1>
          </div>
          <p className="text-blue-100">Discover the latest job opportunities posted in the last few days</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Job title or company..."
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
                value={daysFilter}
                onChange={(e) => {
                  setDaysFilter(parseInt(e.target.value))
                  setPage(0)
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value={1}>Last 24 hours</option>
                <option value={3}>Last 3 days</option>
                <option value={7}>Last 7 days</option>
                <option value={14}>Last 14 days</option>
                <option value={30}>Last 30 days</option>
              </select>

              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Jobs List */}
        <div className="space-y-6">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <p className="text-gray-600 text-lg">No new jobs found matching your criteria</p>
            </div>
          ) : (
            <>
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onApply={handleApply}
                />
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
