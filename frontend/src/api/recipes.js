import { apiRequest } from './client'

const LAST_GENERATED_KEY = 'hostelchef:lastGenerated'

// ===== AI =====
export async function generateRecipes(filters) {
  const data = await apiRequest('/recipes/generate', { method: 'POST', body: filters })
  sessionStorage.setItem(LAST_GENERATED_KEY, JSON.stringify(data.recipes))
  return data.recipes
}

export function getLastGenerated() {
  try {
    return JSON.parse(sessionStorage.getItem(LAST_GENERATED_KEY)) || []
  } catch {
    return []
  }
}

// "Bas ek cheez le aao"
export async function suggestUnlocks(filters) {
  const data = await apiRequest('/recipes/unlock', { method: 'POST', body: filters })
  return data.suggestions
}

// ===== Ek recipe =====
export async function getRecipeById(id) {
  const generated = getLastGenerated().find((r) => r.id === id)
  if (generated) return generated

  try {
    const data = await apiRequest(`/recipes/${id}`)
    return data.recipe
  } catch {
    return null
  }
}

// ===== Saved =====
export async function getSavedRecipes() {
  const data = await apiRequest('/recipes')
  return data.recipes
}

export async function saveRecipe(recipe) {
  return apiRequest('/recipes', { method: 'POST', body: recipe })
}

export async function deleteRecipe(id) {
  return apiRequest(`/recipes/${id}`, { method: 'DELETE' })
}

export async function markCooked(id) {
  const data = await apiRequest(`/recipes/${id}/cooked`, { method: 'PATCH' })
  return data.recipe
}

export async function rateRecipe(id, rating) {
  const data = await apiRequest(`/recipes/${id}/rating`, { method: 'PATCH', body: { rating } })
  return data.recipe
}

// ===== Dashboard =====
export async function getStats() {
  return apiRequest('/recipes/stats')
}