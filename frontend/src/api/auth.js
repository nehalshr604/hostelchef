import { apiRequest } from './client'

export function signupRequest(data) {
  return apiRequest('/auth/signup', { method: 'POST', body: data })
}

export function loginRequest(data) {
  return apiRequest('/auth/login', { method: 'POST', body: data })
}

export function getMeRequest() {
  return apiRequest('/auth/me')
}