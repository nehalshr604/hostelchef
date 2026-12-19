import { apiRequest } from './client'

export function updateNameRequest(name) {
  return apiRequest('/users/me', { method: 'PATCH', body: { name } })
}

export function changePasswordRequest(currentPassword, newPassword) {
  return apiRequest('/users/me/password', { method: 'PATCH', body: { currentPassword, newPassword } })
}

export function updateOrderCostRequest(avgOrderCost) {
  return apiRequest('/users/me/order-cost', { method: 'PATCH', body: { avgOrderCost } })
}

export function updateLanguageRequest(recipeLanguage) {
  return apiRequest('/users/me/language', { method: 'PATCH', body: { recipeLanguage } })
}