'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError("We couldn't log you in with those details. Check your email and password, or sign up if you don't have an account yet.")
      setLoading(false)
      return
    }

    router.push('/console')
    router.refresh()
  }
              
  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  async function handleGitHubLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">Log in</h1>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 p-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 p-2"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600">
            {error}{' '}
            {error.includes('sign up') && (
              <a href="/signup" className="underline">Create one here.</a>
            )}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>

        <div className="relative py-2 text-center text-sm text-gray-400">
          <span className="bg-white px-2">or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full rounded border border-gray-300 p-2 text-sm font-medium hover:bg-gray-50"
        >
          Continue with Google
        </button>

        <p className="text-center text-sm">
          <a href="/forgot-password" className="text-blue-600 hover:underline">Forgot password?</a>
        </p>

        <button
          type="button"
          onClick={handleGitHubLogin}
          className="mt-2 w-full rounded border border-gray-300 p-2 text-sm font-medium hover:bg-gray-50"
        >
          Continue with GitHub
        </button>

        <p className="mt-4 text-center text-sm text-gray-500">
          Don&apos;t have an account?{' '}
          <a href="/signup" className="text-blue-600 hover:underline">Sign up</a>
        </p>
    </div>
  )
}