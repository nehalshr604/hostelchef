import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Copy, Check, LogOut, ShieldCheck, MessageCircle } from 'lucide-react'
import Chef from '../components/Chef'
import Avatar from '../components/Avatar'
import { getMyRoom, createRoom, joinRoom, leaveRoom } from '../api/rooms'
import { ALL_TOOLS } from '../data/constants'

function toolLabel(id) {
  return ALL_TOOLS.find((t) => t.id === id)?.label || id
}

function Room() {
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Create / join forms
  const [roomName, setRoomName] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  // Room ke andar
  const [copied, setCopied] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    getMyRoom()
      .then(setRoom)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    if (!roomName.trim()) {
      setFormError('Please give your room a name.')
      return
    }
    setBusy(true)
    setFormError('')
    try {
      setRoom(await createRoom(roomName))
    } catch (err) {
      setFormError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleJoin(e) {
    e.preventDefault()
    if (code.trim().length !== 6) {
      setFormError('Please enter the 6-character room code.')
      return
    }
    setBusy(true)
    setFormError('')
    try {
      setRoom(await joinRoom(code))
    } catch (err) {
      setFormError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(room.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setActionError('Could not copy the code. Please copy it manually.')
    }
  }

  async function handleLeave() {
    setBusy(true)
    setActionError('')
    try {
      await leaveRoom()
      setRoom(null)
      setConfirmLeave(false)
      setRoomName('')
      setCode('')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // ===== Loading / error =====
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <Chef mood="thinking" size={120} />
        <p className="text-muted">Checking your room…</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-20">
        <Chef mood="empty" size={130} />
        <h1 className="font-headline text-3xl">We could not load your room</h1>
        <p className="text-muted">{loadError}</p>
      </div>
    )
  }

  const privacyNote = (
    <div className="flex items-start gap-3 bg-cream border border-line rounded-xl p-4 text-sm">
      <ShieldCheck className="w-5 h-5 text-sage shrink-0 mt-0.5" />
      <p className="text-muted">
        People in your room can see your name and your pantry items. They cannot see your email, saved recipes or
        settings, and they cannot change your pantry.
      </p>
    </div>
  )

  // =====================================================
  // Room nahi hai: create ya join
  // =====================================================
  if (!room) {
    return (
      <div className="flex flex-col gap-8 max-w-4xl">
        <header className="flex items-center gap-5">
          <Chef mood="happy" size={80} className="shrink-0" />
          <div>
            <h1 className="font-headline text-4xl">My Room</h1>
            <p className="text-muted text-lg mt-1">Share a pantry with your roommates and cook with what you all have.</p>
          </div>
        </header>

        {privacyNote}

        {formError && (
          <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {formError}
          </p>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Create */}
          <form onSubmit={handleCreate} noValidate className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-4">
            <div>
              <h2 className="font-headline text-2xl">Create a room</h2>
              <p className="text-muted mt-1">You will get a code to share with your roommates.</p>
            </div>
            <label htmlFor="room-name" className="text-sm font-medium">Room name</label>
            <input
              id="room-name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              maxLength={40}
              placeholder="e.g. Room 204"
              className="bg-cream border border-line rounded-xl px-4 py-3 outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            />
            <button
              type="submit"
              disabled={busy}
              className="mt-auto bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white py-3 rounded-xl transition-colors"
            >
              {busy ? 'Please wait…' : 'Create room'}
            </button>
          </form>

          {/* Join */}
          <form onSubmit={handleJoin} noValidate className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-4">
            <div>
              <h2 className="font-headline text-2xl">Join a room</h2>
              <p className="text-muted mt-1">Enter the code your roommate shared with you.</p>
            </div>
            <label htmlFor="room-code" className="text-sm font-medium">Room code</label>
            <input
              id="room-code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              maxLength={6}
              placeholder="e.g. K7XM2P"
              autoComplete="off"
              className="bg-cream border border-line rounded-xl px-4 py-3 outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20 tracking-[0.3em] font-medium uppercase"
            />
            <button
              type="submit"
              disabled={busy}
              className="mt-auto border border-terracotta text-terracotta-dark hover:bg-terracotta-light disabled:opacity-60 py-3 rounded-xl transition-colors"
            >
              {busy ? 'Please wait…' : 'Join room'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // =====================================================
  // Room hai
  // =====================================================
  const shareText = `Join my HostelChef room "${room.name}" with this code: ${room.code}`
  const spotsLeft = room.maxMembers - room.members.length

  return (
    <div className="flex flex-col gap-8 max-w-4xl">
      <header className="flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-terracotta-light flex items-center justify-center shrink-0">
          <Users className="w-7 h-7 text-terracotta" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <h1 className="font-headline text-4xl truncate">{room.name}</h1>
          <p className="text-muted mt-1">
            {room.members.length} of {room.maxMembers} people · {room.combined.pantry.length} items in the shared pantry
          </p>
        </div>
      </header>

      {/* ===== Invite code ===== */}
      <section className="bg-card border border-line rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Invite code</p>
          <p className="font-headline text-4xl tracking-[0.2em] mt-1">{room.code}</p>
          <p className="text-sm text-muted mt-1">
            {spotsLeft > 0 ? `${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left` : 'This room is full'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-2 border border-line bg-cream hover:border-muted px-4 py-2.5 rounded-xl transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-sage" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy code'}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white px-4 py-2.5 rounded-xl transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> Share on WhatsApp
          </a>
        </div>
      </section>

      {/* ===== Members ===== */}
      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-2xl">Who is in this room</h2>
        <ul className="grid md:grid-cols-2 gap-4">
          {room.members.map((m) => (
            <li key={m.id} className="bg-card border border-line rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={m.name} size={40} />
                <div className="min-w-0">
                  <p className="font-medium truncate">
                    {m.name} {m.isYou && <span className="text-sm text-muted">(you)</span>}
                  </p>
                  <p className="text-sm text-muted">
                    {m.pantry.length} {m.pantry.length === 1 ? 'item' : 'items'}
                    {m.tools.length > 0 && ` · ${m.tools.map(toolLabel).join(', ')}`}
                  </p>
                </div>
              </div>
              {m.pantry.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {m.pantry.map((item) => (
                    <li key={item} className="bg-cream border border-line rounded-full px-3 py-1 text-xs capitalize">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No pantry items yet.</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link to="/cook" className="bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors">
          Cook with my room
        </Link>
        <Link to="/kitchen" className="border border-line px-6 py-3 rounded-xl hover:bg-card transition-colors">
          Update my pantry
        </Link>
      </div>

      {privacyNote}

      {/* ===== Leave ===== */}
      <section className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-2xl">Leave this room</h2>
          <p className="text-muted mt-1">
            Your pantry stays with you. If you are the last person, the room will be deleted.
          </p>
        </div>

        {actionError && <p role="alert" className="text-sm text-red-600">{actionError}</p>}

        {confirmLeave ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-medium">Are you sure you want to leave?</p>
            <button
              type="button"
              onClick={handleLeave}
              disabled={busy}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl transition-colors"
            >
              {busy ? 'Leaving…' : 'Yes, leave'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmLeave(false)}
              className="border border-line px-5 py-2.5 rounded-xl hover:bg-cream transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmLeave(true)}
            className="self-start flex items-center gap-2 border border-line bg-cream hover:border-muted px-5 py-2.5 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" /> Leave room
          </button>
        )}
      </section>
    </div>
  )
}

export default Room