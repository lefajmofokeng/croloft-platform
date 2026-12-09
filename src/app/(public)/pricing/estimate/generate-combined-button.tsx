'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { EstimateProduct, clearEstimate } from '@/lib/estimate-store'
import { saveCombinedQuote } from './combined-actions'
import { getCurrentClientProfile, loginForQuote } from '../actions'
import { openCombinedQuotePdf } from '@/lib/combined-quote-pdf'

export default function GenerateCombinedButton({
  items,
  onceOffTotal,
  monthlyTotal,
  compact,
  portalMode,
}: {
  items: EstimateProduct[]
  onceOffTotal: number
  monthlyTotal: number
  compact?: boolean
  portalMode?: boolean
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [mode, setMode] = useState<'guest' | 'login'>('guest')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [loggedInProfile, setLoggedInProfile] = useState<{ userId: string; fullName: string | null; email: string | null } | null>(null)
  const [checkingProfile, setCheckingProfile] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedRef, setSavedRef] = useState<string | null>(null)

  useEffect(() => {
    if (showForm && !portalMode) {
      setCheckingProfile(true)
      getCurrentClientProfile().then((profile) => {
        if (profile) setLoggedInProfile(profile)
        setCheckingProfile(false)
      })
    }
  }, [showForm, portalMode])

  async function finish(
    clientName: string,
    clientEmail: string,
    clientPhone: string,
    userId: string | null | undefined,
    skipPrintAndRedirect: boolean
  ) {
    setLoading(true)
    setError(null)

    const result = await saveCombinedQuote({
      clientName,
      clientEmail,
      clientPhone,
      items,
      onceOffTotal,
      monthlyTotal,
      userId,
    })

    setLoading(false)

    if (result.error || !result.quoteRef) {
      setError(result.error || 'Something went wrong. Please try again.')
      return
    }

    clearEstimate()

    if (skipPrintAndRedirect) {
      // Already a known client — confirm inline, no print pop-up, no leaving the page
      setSavedRef(result.quoteRef)
      return
    }

    openCombinedQuotePdf({
      quoteRef: result.quoteRef,
      clientName,
      clientEmail,
      items,
      onceOffTotal,
      monthlyTotal,
    })

    router.push(`/pricing/estimate/confirmed?ref=${result.quoteRef}`)
  }

  async function handlePortalGenerate() {
    setLoading(true)
    setError(null)

    const profile = await getCurrentClientProfile()
    if (!profile) {
      setLoading(false)
      setError('Not logged in')
      return
    }

    const result = await saveCombinedQuote({
      clientName: profile.fullName || profile.email || 'Client',
      clientEmail: profile.email || '',
      clientPhone: '',
      items,
      onceOffTotal,
      monthlyTotal,
      userId: profile.userId,
    })

    setLoading(false)

    if (result.error || !result.quoteRef) {
      setError(result.error || 'Something went wrong')
      return
    }

    setSavedRef(result.quoteRef)
    setShowForm(true)
  }

  async function handleGuestSubmit(e: React.FormEvent) {
    e.preventDefault()
    finish(name, email, phone, null, false)
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await loginForQuote(loginEmail, loginPassword)

    if (result.error || !result.userId) {
      setLoading(false)
      setError(result.error || 'Login failed')
      return
    }

    finish(result.fullName || loginEmail, result.email || loginEmail, '', result.userId, false)
  }

  async function handleGenerateAsLoggedIn() {
    if (!loggedInProfile) return
    finish(
      loggedInProfile.fullName || loggedInProfile.email || 'Client',
      loggedInProfile.email || '',
      '',
      loggedInProfile.userId,
      false
    )
  }

  return (
    <>
      <button
        onClick={portalMode ? handlePortalGenerate : () => setShowForm(true)}
        className={
          compact
            ? 'rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700'
            : 'w-full rounded bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700'
        }
      >
        Generate Quote
      </button>

      {showForm && savedRef ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded bg-white p-6">
            <h2 className="mb-1 text-lg font-semibold">Quote Saved</h2>
            <p className="mb-4 text-sm text-gray-500">
              Saved as <strong>{savedRef}</strong>. Check your Quotes to view or print it.
            </p>
            <button
              onClick={() => { setShowForm(false); setSavedRef(null); clearEstimate() }}
              className="w-full rounded bg-blue-600 py-2 text-sm text-white"
            >
              Done
            </button>
          </div>
        </div>
      ) : showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded bg-white p-6">
            {savedRef ? (
              <>
                <h2 className="mb-1 text-lg font-semibold">Quote Saved</h2>
                <p className="mb-4 text-sm text-gray-500">
                  Saved as <strong>{savedRef}</strong>. Check your Quotes to view or print it.
                </p>
                <button
                  onClick={() => { setShowForm(false); setSavedRef(null) }}
                  className="w-full rounded bg-blue-600 py-2 text-sm text-white"
                >
                  Done
                </button>
              </>
            ) : checkingProfile ? (
              <p className="py-6 text-center text-sm text-gray-400">Checking your account...</p>
            ) : loggedInProfile ? (
              <>
                <h2 className="mb-1 text-lg font-semibold">Generate Quote</h2>
                <p className="mb-4 text-sm text-gray-500">
                  Logged in as <strong>{loggedInProfile.fullName || loggedInProfile.email}</strong>. This quote will be saved to your Croloft portal.
                </p>
                {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
                <div className="flex gap-2">
                  <button onClick={() => setShowForm(false)} className="flex-1 rounded border border-gray-300 py-2 text-sm">Cancel</button>
                  <button onClick={handleGenerateAsLoggedIn} disabled={loading} className="flex-1 rounded bg-blue-600 py-2 text-sm text-white disabled:opacity-50">
                    {loading ? 'Generating...' : 'Generate Quote'}
                  </button>
                </div>
              </>
            ) : mode === 'guest' ? (
              <>
                <h2 className="mb-1 text-lg font-semibold">Your Details</h2>
                <p className="mb-4 text-sm text-gray-500">We&apos;ll use this to keep a record of your quote in case you contact us about it.</p>
                <form onSubmit={handleGuestSubmit} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded border border-gray-300 p-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded border border-gray-300 p-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone (optional)</label>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded border border-gray-300 p-2" />
                  </div>
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  <div className="flex gap-2 pt-2">
                    <button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded border border-gray-300 py-2 text-sm">Cancel</button>
                    <button type="submit" disabled={loading} className="flex-1 rounded bg-blue-600 py-2 text-sm text-white disabled:opacity-50">
                      {loading ? 'Generating...' : 'Generate Quote'}
                    </button>
                  </div>
                </form>
                <button onClick={() => { setMode('login'); setError(null) }} className="mt-3 w-full text-center text-sm text-blue-600 hover:underline">
                  I&apos;m already a client — log in to link this quote
                </button>
              </>
            ) : (
              <>
                <h2 className="mb-1 text-lg font-semibold">Log In</h2>
                <p className="mb-4 text-sm text-gray-500">Log in to link this quote to your Croloft portal account.</p>
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="mt-1 w-full rounded border border-gray-300 p-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Password</label>
                    <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="mt-1 w-full rounded border border-gray-300 p-2" />
                  </div>
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  <div className="flex gap-2 pt-2">
                    <button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded border border-gray-300 py-2 text-sm">Cancel</button>
                    <button type="submit" disabled={loading} className="flex-1 rounded bg-blue-600 py-2 text-sm text-white disabled:opacity-50">
                      {loading ? 'Logging in...' : 'Log In & Generate'}
                    </button>
                  </div>
                </form>
                <button onClick={() => { setMode('guest'); setError(null) }} className="mt-3 w-full text-center text-sm text-gray-500 hover:underline">
                  Back to guest quote
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}