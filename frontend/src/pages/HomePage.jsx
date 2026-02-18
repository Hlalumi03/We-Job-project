import React, { useState, useEffect } from 'react'
import { ChevronRight, Briefcase } from 'lucide-react'
import { Link } from 'react-router-dom'
import { jobsAPI } from '../api'
import { notifyError } from '../utils/toast'
import JobCard from '../components/JobCard'

export default function HomePage() {
  const [featuredJobs, setFeaturedJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFeaturedJobs()
  }, [])

  const fetchFeaturedJobs = async () => {
    try {
      const response = await jobsAPI.getFeaturedJobs()
      setFeaturedJobs(response.data)
    } catch (error) {
      notifyError('Failed to load featured jobs')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Find Your Dream Job Today
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Discover thousands of job opportunities from top companies. Create your profile and start applying to positions that match your skills.
            </p>
            <div className="flex justify-center gap-4">
              <Link
                to="/jobs"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 flex items-center gap-2"
              >
                Browse Jobs
                <ChevronRight className="w-5 h-5" />
              </Link>
              <Link
                to="/register"
                className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-medium hover:bg-blue-50"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Opportunities</h2>
          <p className="text-gray-600">Check out some of our highlighted positions</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading featured jobs...</p>
          </div>
        ) : featuredJobs.length > 0 ? (
          <div className="space-y-4 mb-8">
            {featuredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onApply={(jobId) => window.location.href = `/jobs/${jobId}`}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No featured jobs at the moment</p>
          </div>
        )}

        <div className="text-center">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            View All Jobs
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Why Choose We-Job?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Diverse Opportunities</h3>
              <p className="text-gray-600">
                Access thousands of job listings across various industries and experience levels.
              </p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-green-600 font-bold">✓</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Easy Application</h3>
              <p className="text-gray-600">
                Complete your profile once and apply to multiple jobs with just a few clicks.
              </p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-purple-600 font-bold">★</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Updated Daily</h3>
              <p className="text-gray-600">
                New job listings are added every 24 hours to keep your opportunities fresh.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
