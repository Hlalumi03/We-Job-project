import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores'
import { authAPI, profileAPI } from '../api'
import { notifyError, notifySuccess } from '../utils/toast'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, hasProfile } = useAuthStore()
  const navigate = useNavigate()

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) {
    return null
  }

  return children
}

export function ProfileRequiredRoute({ children }) {
  const { isAuthenticated, user, hasProfile } = useAuthStore()
  const navigate = useNavigate()

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    } else if (!hasProfile()) {
      notifyError('Please complete your profile before applying for jobs')
      navigate('/profile/create')
    }
  }, [isAuthenticated, navigate])

  if (!isAuthenticated || !hasProfile()) {
    return null
  }

  return children
}
