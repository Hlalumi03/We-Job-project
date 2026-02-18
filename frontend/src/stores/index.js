import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('access_token'),
  isAuthenticated: !!localStorage.getItem('access_token'),

  setUser: (user) => {
    set({ user })
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    }
  },

  setToken: (token) => {
    set({ token })
    if (token) {
      localStorage.setItem('access_token', token)
    }
  },

  login: (user, token) => {
    set({ user, token, isAuthenticated: true })
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('access_token', token)
  },

  logout: () => {
    set({ user: null, token: null, isAuthenticated: false })
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
  },

  hasProfile: () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    return !!user.profile
  },
}))

export const useJobStore = create((set) => ({
  jobs: [],
  totalJobs: 0,
  loading: false,
  error: null,

  setJobs: (jobs, total) => {
    set({ jobs, totalJobs: total })
  },

  setLoading: (loading) => {
    set({ loading })
  },

  setError: (error) => {
    set({ error })
  },
}))

export const useApplicationStore = create((set) => ({
  applications: [],
  totalApplications: 0,
  loading: false,

  setApplications: (applications, total) => {
    set({ applications, totalApplications: total })
  },

  setLoading: (loading) => {
    set({ loading })
  },

  addApplication: (application) => {
    set((state) => ({
      applications: [application, ...state.applications],
      totalApplications: state.totalApplications + 1,
    }))
  },
}))
