import apiClient from './client'

// Auth API calls
export const authAPI = {
  register: (data) => apiClient.post('/api/auth/register', data),
  login: (data) => apiClient.post('/api/auth/login', data),
  getCurrentUser: () => apiClient.get('/api/auth/me'),
}

// Profile API calls
export const profileAPI = {
  createProfile: (data) => apiClient.post('/api/profile/create', data),
  getProfile: () => apiClient.get('/api/profile/me'),
  updateProfile: (data) => apiClient.put('/api/profile/update', data),
}

// Jobs API calls
export const jobsAPI = {
  getFeaturedJobs: () => apiClient.get('/api/jobs/featured'),
  searchJobs: (params) => apiClient.get('/api/jobs/search', { params }),
  getJobById: (jobId) => apiClient.get(`/api/jobs/${jobId}`),
  createJob: (data) => apiClient.post('/api/jobs/', data),
  updateJob: (jobId, data) => apiClient.put(`/api/jobs/${jobId}`, data),
  getNewJobs: (params) => apiClient.get('/api/jobs/filter/new', { params }),
  getExpiredJobs: (params) => apiClient.get('/api/jobs/filter/expired', { params }),
  getJobsWithStats: (params) => apiClient.get('/api/jobs/filter/stats', { params }),
}

// Applications API calls
export const applicationsAPI = {
  applyForJob: (jobId, data) => apiClient.post(`/api/applications/${jobId}`, data),
  getMyApplications: (params) => apiClient.get('/api/applications/my-applications', { params }),
  getApplicationById: (appId) => apiClient.get(`/api/applications/${appId}`),
}
