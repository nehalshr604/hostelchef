import { useState } from 'react'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'

function Signup() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate() {
    const newErrors = {}
    if (!form.name.trim()) newErrors.name = 'Please enter your name.'
    if (!form.email.trim()) newErrors.email = 'Please enter your email.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Please enter a valid email address.'
    if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters.'
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    setServerError('')
    try {
      await signup(form)
      // Naya user: pehle kitchen set karwao, tabhi recipes ban payengi
      navigate('/kitchen', { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Save your pantry and tools once, and get recipes that fit your room.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {serverError && (
          <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {serverError}
          </p>
        )}

        <FormField
          label="Name"
          id="name"
          name="name"
          placeholder="Your name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
        />
        <FormField
          label="Email"
          id="email"
          name="email"
          type="email"
          placeholder="you@college.edu"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />
        <FormField
          label="Password"
          id="password"
          name="password"
          type="password"
          placeholder="At least 6 characters"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white py-3 rounded-xl transition-colors"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="text-center text-muted border-t border-line pt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-ink underline underline-offset-4 hover:text-terracotta">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Signup