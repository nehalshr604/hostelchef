import { apiRequest } from './client'

export async function getMyRoom() {
  const data = await apiRequest('/rooms/me')
  return data.room
}

export async function createRoom(name) {
  const data = await apiRequest('/rooms', { method: 'POST', body: { name } })
  return data.room
}

export async function joinRoom(code) {
  const data = await apiRequest('/rooms/join', { method: 'POST', body: { code } })
  return data.room
}

export async function leaveRoom() {
  return apiRequest('/rooms/leave', { method: 'POST' })
}