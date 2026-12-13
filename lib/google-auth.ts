import { supabase } from '@/lib/supabase'

export type LandingOAuthPortal = 'owner' | 'staff' | 'member' | 'super_admin'
export type LandingOAuthFlow = 'login' | 'register'

const KEY = 'fetch_landing_oauth_intent_v1'
const MAX_AGE_MS = 15 * 60 * 1000

export type LandingOAuthIntent = {
  portal: LandingOAuthPortal
  flow: LandingOAuthFlow
  ts: number
}

export function saveLandingOAuthIntent(portal: LandingOAuthPortal, flow: LandingOAuthFlow): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ portal, flow, ts: Date.now() }))
  } catch {
    // ignore storage errors
  }
}

export function consumeLandingOAuthIntent(): LandingOAuthIntent | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    window.localStorage.removeItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<LandingOAuthIntent>
    if (!parsed?.portal || !parsed?.flow || !parsed?.ts || Date.now() - parsed.ts > MAX_AGE_MS) return null
    return parsed as LandingOAuthIntent
  } catch {
    return null
  }
}

export async function startLandingGoogleOAuth(portal: LandingOAuthPortal, flow: LandingOAuthFlow): Promise<void> {
  saveLandingOAuthIntent(portal, flow)
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        prompt: 'select_account',
      },
    },
  })
  if (error) throw error
}
