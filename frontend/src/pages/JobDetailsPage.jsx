import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { jobsAPI, applicationsAPI, profileAPI } from '../api'
import { useAuthStore } from '../stores'
import { notifyError, notifySuccess } from '../utils/toast'
import { MapPin, DollarSign, Briefcase, Clock, Download } from 'lucide-react'

export default function JobDetailsPage() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [hasProfile, setHasProfile] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [showApplyForm, setShowApplyForm] = useState(false)

  useEffect(() => {
    fetchJob()
    if (isAuthenticated) {
      checkProfile()
    }
  }, [jobId, isAuthenticated])

  const fetchJob = async () => {
    try {
      const response = await jobsAPI.getJobById(jobId)
      setJob(response.data)
    } catch (error) {
      notifyError('Failed to load job details')
      navigate('/jobs')
    } finally {
      setLoading(false)
    }
  }

  const checkProfile = async () => {
    try {
      await profileAPI.getProfile()
      setHasProfile(true)
    } catch {
      setHasProfile(false)
    }
  }

  const handleApply = async (e) => {
    e.preventDefault()

    if (!isAuthenticated) {
      notifyError('Please login to apply for jobs')
      navigate('/login')
      return
    }

    if (!hasProfile) {
      notifyError('Please create your profile first')
      navigate('/profile/create')
      return
    }

    setApplying(true)
    try {
      await applicationsAPI.applyForJob(jobId, {
        cover_letter: coverLetter,
      })

      notifySuccess('Application submitted successfully!')
      setCoverLetter('')
      setShowApplyForm(false)
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to submit application'
      notifyError(message)
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Job not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <p className="text-gray-600 text-xl">{job.company_name}</p>
            </div>
            {job.is_featured && (
              <span className="bg-yellow-100 text-yellow-800 text-sm font-bold px-4 py-2 rounded-full">
                Featured
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 pb-8 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500">Location</p>
                <p className="font-medium">{job.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Briefcase className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500">Job Type</p>
                <p className="font-medium">{job.job_type}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500">Level</p>
                <p className="font-medium">{job.experience_level}</p>
              </div>
            </div>
            {job.salary_min && (
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-xs text-gray-500">Salary</p>
                  <p className="font-medium">
                    {job.currency} {job.salary_min.toLocaleString()}-{job.salary_max.toLocaleString()}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Requirements</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{job.requirements}</p>
          </div>

          {job.company_description && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About Company</h2>
              <p className="text-gray-700">{job.company_description}</p>
            </div>
          )}

          <div className="bg-blue-50 rounded-lg p-6 mb-8">
            <p className="text-sm text-gray-600">
              Posted on {new Date(job.posted_date).toLocaleDateString()}
              {job.deadline && ` • Deadline: ${new Date(job.deadline).toLocaleDateString()}`}
            </p>
          </div>

          {!showApplyForm ? (
            <button
              onClick={() => setShowApplyForm(true)}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
            >
              Apply Now
            </button>
          ) : (
            <form onSubmit={handleApply} className="border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Apply for Position</h3>

              {!hasProfile && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <p className="text-yellow-800 text-sm">
                    You need to complete your profile before applying. 
                    <button
                      type="button"
                      onClick={() => navigate('/profile/create')}
                      className="text-blue-600 hover:text-blue-700 font-medium ml-1"
                    >
                      Create profile
                    </button>
                  </p>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cover Letter (Optional)
                </label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                  placeholder="Tell the employer why you're interested in this position..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={applying || !hasProfile}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-blue-400"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowApplyForm(false)}
                  className="flex-1 bg-gray-200 text-gray-900 py-2 rounded-lg font-medium hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
