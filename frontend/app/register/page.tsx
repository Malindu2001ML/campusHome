'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, UserRound } from 'lucide-react'
import { AuthShell, Field, GlassCard, buttonClass } from '@/components/campus-shell'
import { authAPI } from '@/lib/api'

export default function Register() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirm_password: '',
    mobile: '',
    role: 'student',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (field: string) => (e: any) => {
    setFormData({ ...formData, [field]: e.target.value })
  }

  const handleRegister = async () => {
    setError('')

    if (!formData.username || !formData.email || !formData.password || !formData.mobile) {
      setError('Please fill all fields')
      return
    }

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const response = await authAPI.register(formData)
      const { tokens, user } = response.data

      localStorage.setItem('access_token', tokens.access)
      localStorage.setItem('refresh_token', tokens.refresh)
      localStorage.setItem('user', JSON.stringify(user))

      if (user.role === 'student') {
        router.push('/student/listings')
      } else if (user.role === 'landlord') {
        router.push('/landlord/dashboard')
      }
    } catch (err: any) {
      if (err.response?.data) {
        const errors = err.response.data
        const firstError = Object.values(errors)[0]
        setError(Array.isArray(firstError) ? firstError[0] as string : firstError as string)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell>
      <GlassCard className="p-7 sm:p-9">
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/50">
            <UserRound />
          </div>
          <h1 className="text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-slate-500">Find a place and people that feel like home.</p>
        </div>

        <div className="space-y-4">
          {error && (
            <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/30">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-red-700">Registration Failed</p>
                <p className="text-xs text-red-600/80">{error}</p>
              </div>
            </div>
          )}

          {/* Role Selection */}
          <div>
            <span className="mb-2 block text-sm font-semibold">I am a</span>
            <div className="flex gap-3">
              <button
                onClick={() => setFormData({ ...formData, role: 'student' })}
                className={`flex-1 rounded-xl border py-3 text-sm font-semibold transition ${
                  formData.role === 'student'
                    ? 'border-blue-500 bg-blue-50 text-blue-600'
                    : 'border-slate-200 text-slate-500'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => setFormData({ ...formData, role: 'landlord' })}
                className={`flex-1 rounded-xl border py-3 text-sm font-semibold transition ${
                  formData.role === 'landlord'
                    ? 'border-blue-500 bg-blue-50 text-blue-600'
                    : 'border-slate-200 text-slate-500'
                }`}
              >
                Landlord
              </button>
            </div>
          </div>

          <Field
            label="Username"
            placeholder="Enter username"
            value={formData.username}
            onChange={handleChange('username')}
          />
          <Field
            label="Email"
            placeholder={formData.role === 'student' ? 'you@kdu.ac.lk' : 'you@gmail.com'}
            type="email"
            value={formData.email}
            onChange={handleChange('email')}
          />
          <Field
            label="Mobile"
            placeholder="07XXXXXXXX"
            value={formData.mobile}
            onChange={handleChange('mobile')}
          />
          <Field
            label="Password"
            placeholder="At least 8 characters"
            type="password"
            value={formData.password}
            onChange={handleChange('password')}
          />
          <Field
            label="Confirm Password"
            placeholder="Re-enter password"
            type="password"
            value={formData.confirm_password}
            onChange={handleChange('confirm_password')}
          />
        </div>

        <button
          onClick={handleRegister}
          disabled={loading}
          className={`${buttonClass} mt-6 w-full`}
        >
          {loading ? 'Creating account...' : 'Create account'}
          <ArrowRight size={16} />
        </button>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-blue-600">
            Log in
          </Link>
        </p>
      </GlassCard>
    </AuthShell>
  )
}