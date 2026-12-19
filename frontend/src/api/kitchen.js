import { apiRequest } from './client'

export function getKitchen() {
  return apiRequest('/kitchen')
}

export function updateKitchen(data) {
  return apiRequest('/kitchen', { method: 'PUT', body: data })
}