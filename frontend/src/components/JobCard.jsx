import React from 'react'
import { Link } from 'react-router-dom'
import { MapPin, DollarSign, Briefcase, Clock, Users } from 'lucide-react'

export default function JobCard({ job, onApply, showApplicationCount = false, applicationCount = 0, daysPosted = null }) {
  const isExpired = job.deadline && new Date(job.deadline) < new Date()

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
          <p className="text-gray-600 font-medium">{job.company_name}</p>
        </div>
        <div className="flex gap-2">
          {job.is_featured && (
            <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2 mb-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          <span>{job.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4" />
          <span>{job.job_type} • {job.employment_type}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{job.experience_level}</span>
        </div>
        {job.salary_min && job.salary_max && (
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            <span>
              {job.currency} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Stats Row */}
      {(showApplicationCount || daysPosted !== null) && (
        <div className="grid grid-cols-2 gap-2 mb-4 py-3 border-t border-b border-gray-200">
          {showApplicationCount && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xs text-gray-600">Applications</p>
                <p className="text-sm font-bold text-blue-600">{applicationCount}</p>
              </div>
            </div>
          )}
          {daysPosted !== null && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-xs text-gray-600">Posted</p>
                <p className="text-sm font-bold text-green-600">{daysPosted} days ago</p>
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <span className="text-xs text-gray-500">
          Posted on {new Date(job.posted_date).toLocaleDateString()}
        </span>
        <div className="flex gap-2">
          <Link
            to={`/jobs/${job.id}`}
            className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50"
          >
            View Details
          </Link>
          <button
            onClick={() => onApply(job.id)}
            disabled={isExpired}
            className={`px-4 py-2 rounded-lg text-white font-medium ${
              isExpired
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}
