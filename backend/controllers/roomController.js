import { randomInt } from 'crypto'
import Room from '../models/Room.js'
import { loadMyRoom, combineKitchens, MAX_MEMBERS } from '../services/roomService.js'

// I, O, 0, 1 nahi rakhe, kyunki yeh aapas mein confuse hote hain
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

function makeCode() {
  let code = ''
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  }
  return code
}

// Frontend ko kya bhejna hai (email kabhi nahi)
function roomView(room, userId) {
  return {
    id: room._id,
    name: room.name,
    code: room.code,
    maxMembers: MAX_MEMBERS,
    members: room.members.map((m) => ({
      id: m._id,
      name: m.name,
      isYou: m._id.equals(userId),
      pantry: m.pantry,
      tools: m.tools,
    })),
    combined: combineKitchens(room.members),
  }
}

// GET /api/rooms/me
export async function getMyRoom(req, res) {
  const room = await loadMyRoom(req.user)
  res.json({ room: room ? roomView(room, req.user._id) : null })
}

// POST /api/rooms
export async function createRoom(req, res) {
  const { name } = req.body

  if (typeof name !== 'string' || !name.trim() || name.trim().length > 40) {
    return res.status(400).json({ message: 'Please give your room a name (up to 40 characters).' })
  }
  if (await loadMyRoom(req.user)) {
    return res.status(409).json({ message: 'You are already in a room. Leave it first to create a new one.' })
  }

  // Code kabhi kabhi pehle se ho sakta hai, toh 5 baar tak naya code try karo
  let room = null
  for (let attempt = 0; attempt < 5 && !room; attempt++) {
    try {
      room = await Room.create({
        name: name.trim(),
        code: makeCode(),
        members: [req.user._id],
        createdBy: req.user._id,
      })
    } catch (error) {
      if (error.code !== 11000) throw error // 11000 = duplicate code, dobara try
    }
  }

  if (!room) {
    return res.status(500).json({ message: 'We could not create your room. Please try again.' })
  }

  req.user.room = room._id
  await req.user.save()

  await room.populate('members', 'name pantry tools')
  res.status(201).json({ room: roomView(room, req.user._id) })
}

// POST /api/rooms/join
export async function joinRoom(req, res) {
  const code = String(req.body.code || '').trim().toUpperCase()

  if (!/^[A-Z0-9]{6}$/.test(code)) {
    return res.status(400).json({ message: 'Please enter the 6-character room code.' })
  }
  if (await loadMyRoom(req.user)) {
    return res.status(409).json({ message: 'You are already in a room. Leave it first to join another one.' })
  }

  // Ek hi step mein: room dhoondho, check karo full nahi hai, aur member jodo
  const room = await Room.findOneAndUpdate(
    { code, [`members.${MAX_MEMBERS - 1}`]: { $exists: false } },
    { $addToSet: { members: req.user._id } },
    { new: true }
  )

  if (!room) {
    const exists = await Room.exists({ code })
    return exists
      ? res.status(409).json({ message: `This room is full. A room can have up to ${MAX_MEMBERS} people.` })
      : res.status(404).json({ message: 'That code does not match any room. Please check and try again.' })
  }

  req.user.room = room._id
  await req.user.save()

  await room.populate('members', 'name pantry tools')
  res.json({ room: roomView(room, req.user._id) })
}

// POST /api/rooms/leave
export async function leaveRoom(req, res) {
  const room = await loadMyRoom(req.user)
  if (!room) {
    return res.status(400).json({ message: 'You are not in a room.' })
  }

  await Room.updateOne({ _id: room._id }, { $pull: { members: req.user._id } })

  req.user.room = null
  await req.user.save()

  // Aakhri member bhi chala gaya toh room delete
  await Room.deleteOne({ _id: room._id, members: { $size: 0 } })

  res.json({ message: 'You have left the room.' })
}