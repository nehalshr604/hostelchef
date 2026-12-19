import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { Sun, Moon, LogOut } from 'lucide-react'
import Avatar from '../components/Avatar'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { updateNameRequest, changePasswordRequest, updateLanguageRequest } from '../api/user'

const sectionClass = 'bg-card border border-line rounded-2xl p-6 flex flex-col gap-5'

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिंदी (Hindi)' },
]

function Settings() {
  const { user, updateUser, logout } = useAuth()
  const { theme, setTheme } = useOutletContext()
  const navigate = useNavigate()

  // ===== Profile =====
  const [name, setName] = useState(user.name)
  const [nameSaving, setNameSaving] = useState(false)
  const [nameMessage, setNameMessage] = useState('')
  const [nameError, setNameError] = useState('')

  async function handleNameSave(e) {
    e.preventDefault()
    setNameMessage('')
    setNameError('')

    if (!name.trim()) {
      setNameError('Please enter your name.')
      return
    }

    setNameSaving(true)
    try {
      const data = await updateNameRequest(name)
      updateUser(data.user)
      setName(data.user.name)
      setNameMessage('Your name has been updated.')
    } catch (err) {
      setNameError(err.message)
    } finally {
      setNameSaving(false)
    }
  }

  // ===== Recipe language =====
  const currentLanguage = user.recipeLanguage || 'en'
  const [langSaving, setLangSaving] = useState(false)
  const [langMessage, setLangMessage] = useState('')
  const [langError, setLangError] = useState('')

  async function handleLanguageChange(value) {
    if (value === currentLanguage) return
    setLangSaving(true)
    setLangMessage('')
    setLangError('')
    try {
      const data = await updateLanguageRequest(value)
      updateUser(data.user)
      setLangMessage(
        value === 'hi'
          ? 'New recipes will now be written in Hindi.'
          : 'New recipes will now be written in English.'
      )
    } catch (err) {
      setLangError(err.message)
    } finally {
      setLangSaving(false)
    }
  }

  // ===== Password =====
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState({})
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMessage, setPwMessage] = useState('')
  const [pwServerError, setPwServerError] = useState('')

  function handlePwChange(e) {
    setPasswords({ ...passwords, [e.target.name]: e.target.value })
  }

  async function handlePasswordSave(e) {
    e.preventDefault()
    setPwMessage('')
    setPwServerError('')

    const errors = {}
    if (!passwords.current) errors.current = 'Please enter your current password.'
    if (passwords.next.length < 6) errors.next = 'Your new password must be at least 6 characters.'
    if (passwords.confirm !== passwords.next) errors.confirm = 'The passwords do not match.'
    setPwErrors(errors)
    if (Object.keys(errors).length > 0) return

    setPwSaving(true)
    try {
      const data = await changePasswordRequest(passwords.current, passwords.next)
      setPwMessage(data.message)
      setPasswords({ current: '', next: '', confirm: '' })
    } catch (err) {
      setPwServerError(err.message)
    } finally {
      setPwSaving(false)
    }
  }

  // ===== Logout =====
  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const nameChanged = name.trim() !== user.name

  return (
    <div className="flex flex-col gap-8 max-w-3xl">
      {/* ===== Header ===== */}
      <header className="flex items-center gap-5">
        <Avatar name={user.name} size={72} />
        <div className="min-w-0">
          <h1 className="font-headline text-4xl">Settings</h1>
          <p className="text-muted mt-1 truncate">{user.email}</p>
        </div>
      </header>

      {/* ===== Profile ===== */}
      <section className={sectionClass} aria-labelledby="profile-heading">
        <div>
          <h2 id="profile-heading" className="font-headline text-2xl">Profile</h2>
          <p className="text-muted mt-1">This is the name we use to greet you.</p>
        </div>

        <form onSubmit={handleNameSave} noValidate className="flex flex-col gap-4">
          <FormField
            label="Name"
            id="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setNameMessage('')
            }}
            error={nameError}
            maxLength={50}
            autoComplete="name"
          />
          <FormField label="Email" id="email" value={user.email} disabled readOnly />

          <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3">
            <p aria-live="polite" className="text-sm text-sage font-medium">{nameMessage}</p>
            <button
              type="submit"
              disabled={nameSaving || !nameChanged}
              className="bg-terracotta hover:bg-terracotta-dark disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl transition-colors"
            >
              {nameSaving ? 'Saving…' : 'Save name'}
            </button>
          </div>
        </form>
      </section>

      {/* ===== Recipe language ===== */}
      <section className={sectionClass} aria-labelledby="language-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 id="language-heading" className="font-headline text-2xl">Recipe language</h2>
            <p className="text-muted mt-1">
              New recipes will be written in this language. The rest of the app stays in English.
            </p>
          </div>
          <div className="flex bg-cream border border-line rounded-xl p-1 self-start" role="group" aria-label="Recipe language">
            {LANGUAGE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleLanguageChange(option.value)}
                disabled={langSaving}
                aria-pressed={currentLanguage === option.value}
                className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors disabled:opacity-60 ${
                  currentLanguage === option.value ? 'bg-card shadow-sm text-ink' : 'text-muted'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="text-sm">
          {langMessage && <p className="text-sage font-medium">{langMessage}</p>}
          {langError && <p className="text-red-600">{langError}</p>}
        </div>
      </section>

      {/* ===== Password ===== */}
      <section className={sectionClass} aria-labelledby="password-heading">
        <div>
          <h2 id="password-heading" className="font-headline text-2xl">Password</h2>
          <p className="text-muted mt-1">Use at least 6 characters. Pick something you do not use elsewhere.</p>
        </div>

        <form onSubmit={handlePasswordSave} noValidate className="flex flex-col gap-4">
          {pwServerError && (
            <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              {pwServerError}
            </p>
          )}

          <FormField
            label="Current password"
            id="current"
            name="current"
            type="password"
            value={passwords.current}
            onChange={handlePwChange}
            error={pwErrors.current}
            autoComplete="current-password"
          />
          <FormField
            label="New password"
            id="next"
            name="next"
            type="password"
            value={passwords.next}
            onChange={handlePwChange}
            error={pwErrors.next}
            autoComplete="new-password"
          />
          <FormField
            label="Confirm new password"
            id="confirm"
            name="confirm"
            type="password"
            value={passwords.confirm}
            onChange={handlePwChange}
            error={pwErrors.confirm}
            autoComplete="new-password"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3">
            <p aria-live="polite" className="text-sm text-sage font-medium">{pwMessage}</p>
            <button
              type="submit"
              disabled={pwSaving}
              className="bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white px-6 py-3 rounded-xl transition-colors"
            >
              {pwSaving ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </section>

      {/* ===== Appearance ===== */}
      <section className={`${sectionClass} sm:flex-row sm:items-center sm:justify-between`} aria-labelledby="appearance-heading">
        <div>
          <h2 id="appearance-heading" className="font-headline text-2xl">Appearance</h2>
          <p className="text-muted mt-1">Choose how HostelChef looks for you.</p>
        </div>
        <div className="flex bg-cream border border-line rounded-xl p-1 self-start" role="group" aria-label="Theme">
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              theme === 'light' ? 'bg-card shadow-sm text-ink' : 'text-muted'
            }`}
          >
            <Sun className="w-4 h-4" /> Light
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              theme === 'dark' ? 'bg-card shadow-sm text-ink' : 'text-muted'
            }`}
          >
            <Moon className="w-4 h-4" /> Dark
          </button>
        </div>
      </section>

      {/* ===== Account ===== */}
      <section className={`${sectionClass} sm:flex-row sm:items-center sm:justify-between`} aria-labelledby="account-heading">
        <div>
          <h2 id="account-heading" className="font-headline text-2xl">Account</h2>
          <p className="text-muted mt-1">Log out of HostelChef on this device.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="self-start flex items-center gap-2 border border-line bg-cream hover:border-muted px-5 py-2.5 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" /> Log out
        </button>
      </section>
    </div>
  )
}

export default Settings