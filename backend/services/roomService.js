import Room from '../models/Room.js'

export const MAX_MEMBERS = 4

// User ka room lao, members ke naam + pantry + tools ke saath
export async function loadMyRoom(user) {
  if (!user.room) return null

  const room = await Room.findById(user.room).populate('members', 'name pantry tools')

  // Room delete ho chuka ho, ya user list mein na ho, toh purana link saaf karo
  if (!room || !room.members.some((m) => m._id.equals(user._id))) {
    user.room = null
    await user.save()
    return null
  }

  return room
}

// Sab members ki pantry aur tools ko jodo (duplicate hata ke)
export function combineKitchens(members) {
  return {
    pantry: [...new Set(members.flatMap((m) => m.pantry))],
    tools: [...new Set(members.flatMap((m) => m.tools))],
  }
}