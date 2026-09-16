'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { AuthShell, Field, GlassCard, buttonClass } from '@/components/campus-shell'
import { authAPI } from '@/lib/api'

export default function Login() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError('')

    if (!username || !password) {
      setError('Please enter username and password')
      return
    }

    setLoading(true)

    try {
      const response = await authAPI.login({ username, password })
      const { tokens, user } = response.data

      localStorage.setItem('access_token', tokens.access)
      localStorage.setItem('refresh_token', tokens.refresh)
      localStorage.setItem('user', JSON.stringify(user))

      if (user.role === 'student') {
        router.push('/student/listings')
      } else if (user.role === 'landlord') {
        router.push('/landlord/dashboard')
      } else if (user.role === 'admin') {
        router.push('/admin/dashboard')
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError('Invalid username or password')
      } else {
        setError('Something went wrong. Please try again.')
      }
      setTimeout(() => setError(''), 4000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell>
      <GlassCard className="p-7 sm:p-9">
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/50">
            <LockKeyhole />
          </div>
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-slate-500">Your next chapter is waiting.</p>
        </div>

        <div className="space-y-4">
          {error && (
            <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/30">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/50">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-red-700 dark:text-red-400">Login Failed</p>
                <p className="text-xs text-red-600/80 dark:text-red-400/70">{error}</p>
              </div>
            </div>
          )}
          <Field
            label="Username"
            placeholder="Enter your username"
            type="text"
            value={username}
            onChange={(e: any) => setUsername(e.target.value)}
          />
          <Field
            label="Password"
            placeholder="Enter your password"
            type="password"
            value={password}
            onChange={(e: any) => setPassword(e.target.value)}
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button className="text-sm font-semibold text-blue-600">
            Forgot password?
          </button>
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          className={`${buttonClass} mt-6 w-full`}
        >
          {loading ? 'Logging in...' : 'Log in'}
          <ArrowRight size={16} />
        </button>

        <p className="mt-6 text-center text-sm text-slate-500">
          New to CampusHome?{' '}
          <Link href="/register" className="font-semibold text-blue-600">
            Create an account
          </Link>
        </p>
      </GlassCard>
    </AuthShell>
  )
}