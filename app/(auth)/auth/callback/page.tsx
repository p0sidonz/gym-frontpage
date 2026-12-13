'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { supabase, edgeFunctionAnonHeaders } from '@/lib/supabase'
import { consumeLandingOAuthIntent } from '@/lib/google-auth'
import { appHandoffUrl, getAppOrigin } from '@/lib/app-url'

type CallbackProfile = {
  id: string
  email: string | null
  full_name: string
  role: string
  gym_id: string | null
  is_locked?: boolean
  locked_reason?: string | null
}

export default function LandingOAuthCallbackPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [backHref, setBackHref] = useState('/login')

  useEffect(() => {
    let cancelled = false
    const intent = consumeLandingOAuthIntent() || { portal: 'owner' as const, flow: 'login' as const, ts: Date.now() }
    if (intent.portal === 'super_admin') setBackHref('/super-admin/login')
    else if (intent.flow === 'register') setBackHref('/register')

    async function complete() {
      let { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        session = await new Promise((resolve) => {
          const timer = window.setTimeout(() => {
            sub.subscription.unsubscribe()
            resolve(null)
          }, 8000)
          const { data: sub } = supabase.auth.onAuthStateChange((_ev, sess) => {
            if (sess?.user) {
              window.clearTimeout(timer)
              sub.subscription.unsubscribe()
              resolve(sess)
            }
          })
        })
      }

      if (cancelled) return
      if (!session?.user) {
        setError('Google sign-in was cancelled or expired. Please try again.')
        return
      }

      const { data: profileRaw, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      const profile = profileRaw as CallbackProfile | null
      if (cancelled) return
      if (profErr || !profile) {
        await supabase.auth.signOut()
        setError(profErr?.message || 'Could not load your user profile.')
        return
      }

      if (profile.is_locked) {
        await supabase.auth.signOut()
        setError(
          profile.locked_reason
            ? `Your account has been locked: ${profile.locked_reason}`
            : 'Your account has been locked. Please contact your administrator.',
        )
        return
      }

      // Brand-new Google OAuth owner coming from /register goes to Step 2 (Gym Info)
      if (intent.flow === 'register' && profile.role === 'gym_owner' && !profile.gym_id) {
        const { data: owned } = await supabase.from('gyms').select('id').eq('owner_id', session.user.id).limit(1)
        if (!owned?.length) {
          router.replace('/register?oauth=google')
          return
        }
      }

      if (intent.portal === 'super_admin') {
        if (profile.role !== 'super_admin') {
          await supabase.auth.signOut()
          setError('Access denied. This portal is restricted to Platform Super Admins only.')
          return
        }
      } else {
        if (profile.role === 'super_admin') {
          await supabase.auth.signOut()
          setError('Platform Owner (Super Admin) accounts must sign in from the dedicated Admin portal.')
          return
        }

        const expectedRoles: Record<'owner' | 'staff' | 'member', string[]> = {
          owner: ['gym_owner', 'partner'],
          staff: ['manager', 'trainer', 'receptionist', 'housekeeping'],
          member: ['member'],
        }

        if (!expectedRoles[intent.portal].includes(profile.role)) {
          await supabase.auth.signOut()
          if (intent.portal === 'member') {
            setError('No gym member account is linked to this Google email. Ask your gym to add your email first.')
          } else if (intent.portal === 'staff') {
            setError('No staff profile is linked to this Google email. Use the invite from your gym first.')
          } else {
            const tabLabels: Record<string, string> = {
              manager: 'Staff',
              trainer: 'Staff',
              receptionist: 'Staff',
              housekeeping: 'Staff',
              member: 'Member',
            }
            const correctTab = tabLabels[profile.role] || 'Staff'
            setError(`This Google account is registered as ${profile.role.replace('_', ' ')}. Please sign in under "${correctTab}".`)
          }
          return
        }

        if (profile.role === 'gym_owner' && !profile.gym_id) {
          const { data: owned } = await supabase.from('gyms').select('id').eq('owner_id', session.user.id).limit(1)
          if (!owned?.length) {
            router.replace('/register?oauth=google')
            return
          }
        }
      }

      if (profile.role !== 'member' && session.user.email) {
        supabase.functions
          .invoke('send-email', {
            headers: edgeFunctionAnonHeaders(),
            body: {
              template: 'login_alert',
              to: session.user.email,
              data: {
                email: session.user.email,
                timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
              },
            },
          })
          .catch(() => {})
      }

      const appOrigin = getAppOrigin()
      if (appOrigin) {
        window.location.href = appHandoffUrl(session.access_token, session.refresh_token)
        return
      }

      router.replace('/')
    }

    void complete()
    return () => {
      cancelled = true
    }
  }, [router])

  if (error) {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm">
          {error}
        </div>
        <Link
          href={backHref}
          className="inline-flex w-full items-center justify-center py-2.5 px-4 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-colors"
        >
          Back to Sign In
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
      <p className="text-sm text-muted-foreground">Completing Google Sign-In…</p>
    </div>
  )
}
