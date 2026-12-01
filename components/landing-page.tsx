'use client'

import { useState, type ComponentType, type Dispatch, type SetStateAction } from 'react'
import type { UseMutationResult } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import * as Tooltip from '@radix-ui/react-tooltip'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import type { LandingFeatureCardRow, SubscriptionPlanRow } from '@/lib/fetch-landing-data'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { HeroShowcase } from '@/components/hero-showcase'
import { getSupportEmail } from '@/lib/site'
import * as LucideIcons from 'lucide-react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react'
import { cn, formatSubscriptionBillingSuffix } from '@/lib/utils'
import { publicPricingFeatureLines } from '@/lib/subscriptionPlanFeatures'
import { usePricingRegion } from '@/lib/use-pricing-region'
import { formatPlanMoney, planChargeTotal, planIsDemo, planListAmount } from '@/lib/plan-pricing'

function LandingFeatureIcon({ name, className }: { name: string; className?: string }) {
  const Cmp =
    ((LucideIcons as unknown) as Record<string, ComponentType<{ className?: string }>>)[name] || LucideIcons.Sparkles
  return <Cmp className={className} />
}

const HIGHLIGHTS = [
  {
    icon: MessageCircle,
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    badge: 'WhatsApp Automation',
    title: 'Auto-Welcome + GST Invoice PDFs',
    desc: 'Every new sign-up and renewal automatically receives a clean WhatsApp confirmation with their branded tax invoice attached.',
  },
  {
    icon: CreditCard,
    accent: 'text-brand-400 bg-brand-500/10 border-brand-500/20',
    badge: 'Smart Billing',
    title: 'Upgrades, Pro-Rata & Partial Dues',
    desc: 'Switch plans mid-cycle without spreadsheets. Unused balance credits automatically into upgrades, renewals, or personal training.',
  },
  {
    icon: Smartphone,
    accent: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    badge: 'Web + Android App',
    title: 'Dedicated Portals for Every Role',
    desc: 'Owners, trainers, receptionists, and members each get an interface tailored to their daily tasks — synced in real time.',
  },
  {
    icon: Sparkles,
    accent: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    badge: 'Leads CRM',
    title: 'Walk-In Matching Without Duplicates',
    desc: 'Match inquiries automatically by phone or email, assign follow-ups, and convert prospects to active members in one tap.',
  },
]

const ROLE_VIEWS = [
  {
    id: 'owner',
    label: 'Owner & Partner',
    headline: 'Complete revenue visibility without chasing spreadsheets',
    points: [
      'Track today’s collections, monthly net profit, expenses & pending dues live',
      'Automate expiry reminders on WhatsApp, SMS & Email',
      'Compare multi-branch performance from one unified login',
    ],
  },
  {
    id: 'trainer',
    label: 'Trainers',
    headline: 'Focus on coaching while workouts, attendance & payouts stay organized',
    points: [
      'Assign custom diet & workout routines straight to member phones',
      'Clock in for AM/PM shifts and manage Personal Training sessions',
      'Transparent session tracking and automatic commission logs',
    ],
  },
  {
    id: 'frontdesk',
    label: 'Receptionist',
    headline: 'Check members in within seconds — zero awkward renewals',
    points: [
      'Fast member search & kiosk check-in with instant expiry & due alerts',
      'Record walk-in leads cleanly before a trial session even begins',
      'Collect partial dues via UPI, Cash, or Card and send instant receipts',
    ],
  },
  {
    id: 'member',
    label: 'Members',
    headline: 'A premium digital experience members actually love using',
    points: [
      'Receive branded GST PDF invoices & welcome guides right on WhatsApp',
      'View active plans, PT sessions, workout charts, diet plans & attendance',
      'Pay pending dues & download clean receipts anytime',
    ],
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Create Your Gym',
    desc: 'Launch your workspace and add packages, GST details, and branch branding in under 2 minutes.',
  },
  {
    step: '02',
    title: 'Import & Automate',
    desc: 'Bring existing members via CSV, invite trainers & front desk, and turn on WhatsApp reminders.',
  },
  {
    step: '03',
    title: 'Grow Renewals',
    desc: 'Collect fees faster, spot expiring plans early, and scale repeat revenue across branches.',
  },
]

const TESTIMONIALS = [
  {
    name: 'Rahul Sharma',
    role: 'Owner, FitZone Gym',
    text: 'Fetch Fitness transformed how we manage our 500+ members. Billing that used to take hours now takes minutes.',
    rating: 5,
  },
  {
    name: 'Priya Patel',
    role: 'Manager, Iron Paradise',
    text: 'The diet and workout plan builder alone saved us from using 3 separate apps. Everything is in one place now.',
    rating: 5,
  },
  {
    name: 'Arjun Singh',
    role: 'Owner, CrossFit Hub',
    text: 'Our renewal rate jumped 40% after enabling automated WhatsApp reminders. Absolute game-changer.',
    rating: 5,
  },
]

const FAQS = [
  {
    q: 'Is there a free trial?',
    a: 'Yes! Start with a 90-day demo at no charge — no credit card required. Paid plans are yearly and billed separately when you upgrade.',
  },
  {
    q: 'Can I switch plans later?',
    a: 'Absolutely. You can upgrade or downgrade at any time from your dashboard. Changes take effect immediately.',
  },
  {
    q: 'Do you support multiple gym branches?',
    a: 'Yes. Each branch gets its own dashboard, and you can manage all of them from a single owner account.',
  },
  {
    q: 'Is my data secure?',
    a: 'With row-level security, encrypted passwords, SSL protection, and regular backups.',
  },
  {
    q: 'Can I import my existing member data?',
    a: 'Yes. We support CSV imports for members, and our support team can help with bulk migrations.',
  },
  {
    q: 'What payment methods do members use?',
    a: 'Fetch Fitness supports cash, card, UPI, bank transfer, and online payments for member billing.',
  },
]

type EnquiryFormState = { full_name: string; phone: string; email: string; message: string }

function LandingEnquiryForm({
  compact,
  enquiryForm,
  setEnquiryForm,
  enquiryMut,
  enquirySent,
}: {
  compact?: boolean
  enquiryForm: EnquiryFormState
  setEnquiryForm: Dispatch<SetStateAction<EnquiryFormState>>
  enquiryMut: UseMutationResult<void, Error, void, unknown>
  enquirySent: boolean
}) {
  if (enquirySent) {
    return (
      <div
        className={cn(
          'glass-card text-center space-y-3 border border-emerald-500/30 bg-emerald-500/5',
          compact ? 'p-6' : 'p-8',
        )}
      >
        <CheckCircle2 className={cn('text-emerald-400 mx-auto', compact ? 'w-10 h-10' : 'w-12 h-12')} />
        <h3 className="font-bold text-foreground text-base">Thank you! We&apos;ve received your enquiry.</h3>
        <p className="text-xs sm:text-sm text-muted-foreground">Our team will reach out shortly to help you get started.</p>
      </div>
    )
  }

  return (
    <div className={cn('glass-card border border-border/80 shadow-xl shadow-black/10', compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8')}>
      <div className="mb-5">
        <h3 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-400 shrink-0" />
          Request a Walkthrough or Ask a Question
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Tell us how to reach you — zero spam, no credit card needed.
        </p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Name *</label>
          <input
            type="text"
            value={enquiryForm.full_name}
            onChange={(e) => setEnquiryForm((f) => ({ ...f, full_name: e.target.value }))}
            placeholder="Rahul Sharma"
            className="w-full px-4 py-3 rounded-xl bg-surface-100 border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={enquiryForm.phone}
              onChange={(e) => setEnquiryForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-3 rounded-xl bg-surface-100 border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email</label>
            <input
              type="email"
              value={enquiryForm.email}
              onChange={(e) => setEnquiryForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@email.com"
              className="w-full px-4 py-3 rounded-xl bg-surface-100 border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            />
          </div>
        </div>
        {!enquiryForm.phone.trim() && !enquiryForm.email.trim() && enquiryForm.full_name.trim() && (
          <p className="text-xs text-amber-400">Please provide at least a phone number or email</p>
        )}
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Message</label>
          <textarea
            value={enquiryForm.message}
            onChange={(e) => setEnquiryForm((f) => ({ ...f, message: e.target.value }))}
            placeholder="Tell us about your gym size or what you'd like to see…"
            rows={compact ? 3 : 4}
            className="w-full px-4 py-3 rounded-xl bg-surface-100 border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-none"
          />
        </div>
        <button
          type="button"
          onClick={() => enquiryMut.mutate()}
          disabled={
            enquiryMut.isPending || !enquiryForm.full_name.trim() || (!enquiryForm.phone.trim() && !enquiryForm.email.trim())
          }
          className="w-full py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-brand-500/20"
        >
          {enquiryMut.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Sending…
            </>
          ) : (
            <>
              <Send className="w-4 h-4" /> Send Enquiry
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export function LandingPage({
  plans,
  featureCards,
  gstEnabled = true,
}: {
  plans: SubscriptionPlanRow[]
  featureCards: LandingFeatureCardRow[]
  /** From platform_settings — when false, pricing shows no GST line. */
  gstEnabled?: boolean
}) {
  const router = useRouter()
  const { region: pricingRegion, ready: pricingReady } = usePricingRegion()
  const showInr = pricingRegion === 'IN'
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [activeRole, setActiveRole] = useState(ROLE_VIEWS[0].id)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const [enquiryForm, setEnquiryForm] = useState({ full_name: '', phone: '', email: '', message: '' })
  const [enquirySent, setEnquirySent] = useState(false)

  const currentRole = ROLE_VIEWS.find((r) => r.id === activeRole) ?? ROLE_VIEWS[0]
  const supportEmail = getSupportEmail()

  const enquiryMut = useMutation({
    mutationFn: async () => {
      if (!enquiryForm.full_name.trim()) throw new Error('Name is required')
      if (!enquiryForm.phone.trim() && !enquiryForm.email.trim()) throw new Error('Phone or email is required')
      const { error } = await supabase.from('platform_inquiries').insert({
        full_name: enquiryForm.full_name.trim(),
        phone: enquiryForm.phone.trim() || null,
        email: enquiryForm.email.trim() || null,
        message: enquiryForm.message.trim() || null,
      })
      if (error) throw error
    },
    onSuccess: () => {
      setEnquiryForm({ full_name: '', phone: '', email: '', message: '' })
      setEnquirySent(true)
      setTimeout(() => setEnquirySent(false), 5000)
    },
    onError: () => {
      setToast({ type: 'error', msg: 'Failed to submit. Please try again.' })
      setTimeout(() => setToast(null), 3000)
    },
  })

  const handleBuyPlan = (plan: Record<string, unknown> & { id: string; price: number; features?: Record<string, unknown> }) => {
    const price = Number(plan.price)
    const isDemo = price <= 0 || plan.features?.is_demo === true
    if (isDemo) {
      router.push(`/register?planId=${encodeURIComponent(plan.id)}`)
      return
    }
    router.push(`/checkout?planId=${encodeURIComponent(plan.id)}`)
  }

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-brand-500/30">
      <SiteHeader />

      {/* ══════════════ HERO SECTION ══════════════ */}
      <section className="pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 relative overflow-hidden">
        {/* Subtle atmospheric grid & top radial glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.06)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_60%,transparent_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-15%,rgba(99,102,241,0.22),transparent)]"
        />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-500 dark:text-brand-400 text-xs font-semibold mb-6">
                <Zap className="w-3.5 h-3.5" />
                Trusted by 500+ gyms across India · Web &amp; Android
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-[-0.03em] leading-[1.08] text-foreground">
                The Operating System for{' '}
                <span className="bg-gradient-to-r from-brand-400 via-brand-500 to-emerald-400 bg-clip-text text-transparent">
                  High-Growth Gyms
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Automate member enrollments, WhatsApp GST invoices, attendance check-ins, diet &amp; workout plans, and staff
                payouts from one fast platform.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-3.5">
                <Link
                  href="/register"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-all shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2"
                >
                  Start 90-Day Free Demo <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollTo('pricing')}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl border border-border bg-card/60 hover:bg-black/5 dark:hover:bg-white/5 font-semibold text-sm transition-colors"
                >
                  Compare Plans
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> Setup in 2 minutes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> Cancel anytime
                </span>
              </div>

              {/* Quick Proof Bar */}
              <div className="mt-9 pt-7 border-t border-border/70 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">500+</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Active Gyms &amp; Studios</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-emerald-500 tabular-nums">+40%</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Faster Renewals</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">99.9%</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Cloud Uptime</p>
                </div>
              </div>
            </div>

            {/* Interactive Live Product Preview */}
            <div className="lg:col-span-6 w-full">
              <HeroShowcase onRequestCallback={() => scrollTo('contact')} />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ BENTO HIGHLIGHTS ("WHY GYMS SWITCH") ══════════════ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 border-y border-border/60 bg-black/[0.02] dark:bg-white/[0.015]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400">
                Built for Real Gym Operations
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Replace Messy Registers &amp; 5 Disconnected Tools
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Designed around how Indian gyms actually enroll members, handle mid-plan upgrades, track dues, and send receipts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.28, delay: idx * 0.05 }}
                  className="glass-card p-5 border border-border/80 hover:border-brand-500/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className={cn('w-10 h-10 rounded-xl border flex items-center justify-center', item.accent)}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-foreground text-base leading-snug group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════ DYNAMIC PLATFORM FEATURES ══════════════ */}
      <section id="features" className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400 mb-2">
              All-Inclusive Toolkit
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Everything Your Gym Needs</h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Every plan unlocks full platform capabilities — members, billing, attendance, workouts, staff, and analytics.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {!featureCards.length ? (
              <div className="col-span-full text-center py-8 text-muted-foreground text-sm">
                Feature list will appear here once configured.
              </div>
            ) : (
              featureCards.map((f) => (
                <div
                  key={f.id}
                  className="glass-card p-5 border border-border/80 hover:border-brand-500/40 hover:-translate-y-0.5 transition-all duration-200 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/15 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                    <LandingFeatureIcon name={f.icon_name} className="w-5 h-5 text-brand-500 dark:text-brand-400" />
                  </div>
                  <h3 className="font-semibold text-foreground text-sm">{f.title}</h3>
                  <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{f.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ══════════════ ROLE WORKSPACE + 3-STEP ONBOARDING ══════════════ */}
      <section id="how-it-works" className="py-20 sm:py-28 px-4 sm:px-6 bg-black/[0.025] dark:bg-white/[0.02] border-y border-border/60">
        <div className="max-w-6xl mx-auto space-y-20">
          {/* Interactive Role Switcher */}
          <div className="glass-card p-6 sm:p-8 border border-border/90">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-500">Multi-Role Ready</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  One Platform, Four Dedicated Portals
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Keep financial analytics private to owners while giving trainers, front-desk staff, and members fast access to
                  what matters to them.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {ROLE_VIEWS.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setActiveRole(role.id)}
                      className={cn(
                        'px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all',
                        activeRole === role.id
                          ? 'bg-brand-500 text-white border-brand-500 shadow-sm shadow-brand-500/25'
                          : 'bg-background/70 dark:bg-surface-100/70 text-muted-foreground border-border hover:text-foreground',
                      )}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-border/80 bg-background/80 dark:bg-surface-100/80 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-500 dark:text-brand-400">
                    <UserCheck className="w-4 h-4" />
                    {currentRole.label} View
                  </span>
                  <span className="text-[10.5px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    Web + Mobile
                  </span>
                </div>
                <h3 className="text-lg font-bold text-foreground leading-snug">{currentRole.headline}</h3>
                <div className="space-y-2.5 pt-1">
                  {currentRole.points.map((pt) => (
                    <div key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3 Steps */}
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Go Live in 3 Simple Steps</h2>
              <p className="mt-3 text-muted-foreground">No hardware lock-in or lengthy onboarding calls required.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {STEPS.map((s, i) => (
                <div key={s.step} className="glass-card p-6 text-center relative border border-border/80">
                  {i < STEPS.length - 1 && (
                    <div className="hidden md:block absolute top-11 -right-4 w-8 h-px bg-gradient-to-r from-brand-500/50 to-transparent z-10" />
                  )}
                  <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/25 flex items-center justify-center mx-auto mb-4">
                    <span className="text-lg font-extrabold text-brand-500 dark:text-brand-400">{s.step}</span>
                  </div>
                  <h3 className="font-bold text-base sm:text-lg text-foreground">{s.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ PRICING ══════════════ */}
      <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400 mb-2">
              Simple Transparent Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Demo &amp; Yearly Plans</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              Start with a 90-day demo at no charge, then pick the member capacity your gym needs
              {pricingReady && showInr && gstEnabled ? ' (INR, excl. GST — 18% at checkout in India)' : ''}
              {pricingReady && !showInr ? ' (USD for international visitors)' : ''}. Upgrade anytime.
            </p>
          </div>

          <Tooltip.Provider delayDuration={200}>
            <div
              className={cn(
                'grid gap-6',
                plans.length === 0 ? '' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
              )}
            >
              {plans.length === 0 ? (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No subscription plans are available right now. Please check back soon.
                </div>
              ) : (
                plans.map((plan: SubscriptionPlanRow) => {
                  const features = plan.features || {}
                  const cap = plan.max_members ?? (features as Record<string, unknown>).max_members
                  const memberCap = cap != null && cap !== '' ? Number(cap) : null
                  const membersUnlimited = memberCap !== null && Number.isFinite(memberCap) && memberCap <= 0
                  const isDemoPlan = planIsDemo(plan, pricingRegion)
                  const demoDays = typeof features.demo_period_days === 'number' ? features.demo_period_days : 90
                  const popular = !isDemoPlan && plan.name === 'Pro'
                  const pricingLines = publicPricingFeatureLines(plan)
                  const listPrice = planListAmount(plan, pricingRegion)
                  const totalCharged = planChargeTotal(plan, pricingRegion, gstEnabled)
                  return (
                    <div
                      key={plan.id}
                      className={cn(
                        'glass-card p-6 flex flex-col relative transition-all duration-200',
                        popular &&
                          'border-brand-500/60 ring-2 ring-brand-500/20 shadow-xl shadow-brand-500/10 bg-gradient-to-b from-brand-500/[0.06] to-transparent',
                        isDemoPlan &&
                          'border-emerald-500/40 ring-1 ring-emerald-500/15 bg-gradient-to-b from-emerald-500/[0.05] to-transparent',
                      )}
                    >
                      {isDemoPlan && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-sm">
                          Free demo
                        </div>
                      )}
                      {popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-brand-500 text-white text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-sm">
                          Most Popular
                        </div>
                      )}
                      <h3 className="font-bold text-lg text-foreground">{plan.name}</h3>
                      <div className="mt-3 space-y-1">
                        {isDemoPlan ? (
                          <>
                            <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0">
                              <span className="text-3xl font-extrabold text-foreground">
                                {formatPlanMoney(0, pricingRegion)}
                              </span>
                              <span className="text-sm text-muted-foreground">· {demoDays} days</span>
                            </div>
                            <p className="text-xs text-emerald-500 dark:text-emerald-400 font-medium">
                              No payment · full platform access for the demo period
                            </p>
                            {memberCap !== null && Number.isFinite(memberCap) && (
                              <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0 text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight">
                                {membersUnlimited ? (
                                  <>
                                    <span className="text-brand-500 dark:text-brand-400">Unlimited</span>
                                    <span className="text-base sm:text-lg font-semibold text-muted-foreground">members</span>
                                  </>
                                ) : (
                                  <>
                                    <span className="text-sm font-semibold text-muted-foreground">Up to</span>
                                    <span className="text-brand-500 dark:text-brand-400">
                                      {memberCap.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-base sm:text-lg font-semibold text-muted-foreground">members</span>
                                  </>
                                )}
                              </p>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0">
                              <span className="text-3xl font-extrabold text-foreground">
                                {formatPlanMoney(listPrice, pricingRegion)}
                              </span>
                              {showInr && gstEnabled && <span className="text-sm text-muted-foreground">+ GST (18%)</span>}
                              <span className="text-sm text-muted-foreground">
                                {formatSubscriptionBillingSuffix(Number(plan.duration_months))}
                              </span>
                            </div>
                            {memberCap !== null && Number.isFinite(memberCap) && (
                              <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0 text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight">
                                {membersUnlimited ? (
                                  <>
                                    <span className="text-brand-500 dark:text-brand-400">Unlimited</span>
                                    <span className="text-base sm:text-lg font-semibold text-muted-foreground">members</span>
                                  </>
                                ) : (
                                  <>
                                    <span className="text-sm font-semibold text-muted-foreground">Up to</span>
                                    <span className="text-brand-500 dark:text-brand-400">
                                      {memberCap.toLocaleString(showInr ? 'en-IN' : 'en-US')}
                                    </span>
                                    <span className="text-base sm:text-lg font-semibold text-muted-foreground">members</span>
                                  </>
                                )}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Total {formatPlanMoney(totalCharged, pricingRegion)}
                              {showInr && gstEnabled ? ' incl. GST' : ''}
                              {Number(plan.duration_months) >= 12 ? ' · 365 days' : ''}
                            </p>
                          </>
                        )}
                      </div>

                      <p className="mt-4 pt-4 border-t border-border/50 text-sm text-foreground/90 leading-relaxed">
                        Includes <span className="font-semibold text-foreground">all features</span> in{' '}
                        <button
                          type="button"
                          onClick={() => scrollTo('features')}
                          className="text-brand-500 dark:text-brand-400 hover:underline font-medium"
                        >
                          Everything Your Gym Needs
                        </button>{' '}
                        — only the member limit changes between plans.{' '}
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <button
                              type="button"
                              className="inline-flex h-5 min-w-[1.25rem] translate-y-0.5 items-center justify-center rounded-full border border-border/80 bg-muted/40 px-1 text-[11px] font-semibold leading-none text-muted-foreground align-middle hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
                              aria-label="SMS and WhatsApp add-on details"
                            >
                              ?
                            </button>
                          </Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              className="z-50 max-w-xs rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md leading-relaxed"
                              sideOffset={6}
                            >
                              SMS &amp; WhatsApp are not included in the base subscription. They require an add-on package. After
                              you sign up, use <span className="font-medium text-foreground">Contact us</span> in your gym
                              dashboard or call us to purchase.
                              <Tooltip.Arrow className="fill-border" />
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </p>

                      {pricingLines.length > 0 && (
                        <div className="mt-4 flex-1 space-y-2.5">
                          {pricingLines.map((line) => (
                            <div key={line} className="flex items-center gap-2 text-sm">
                              <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                              <span className="text-muted-foreground">{line}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleBuyPlan(plan as any)}
                        className={cn(
                          'mt-6 w-full py-3 rounded-xl font-semibold text-sm transition-colors',
                          popular
                            ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-md shadow-brand-500/20'
                            : isDemoPlan
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20'
                              : 'border border-border hover:bg-black/5 dark:hover:bg-white/5 text-foreground',
                        )}
                      >
                        {isDemoPlan ? 'Start free demo' : 'Get Started'}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </Tooltip.Provider>
        </div>
      </section>

      {/* ══════════════ TESTIMONIALS ══════════════ */}
      <section id="testimonials" className="py-20 sm:py-28 px-4 sm:px-6 bg-black/[0.025] dark:bg-white/[0.02] border-y border-border/60">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400 mb-2">
              Real Results
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Loved by Gym Owners</h2>
            <p className="mt-3 text-muted-foreground">Hear from fitness businesses already growing on Fetch Fitness.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card p-6 border border-border/80 flex flex-col justify-between">
                <div>
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                </div>
                <div className="mt-6 pt-4 border-t border-border/70 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-500/15 text-brand-500 dark:text-brand-400 flex items-center justify-center text-xs font-bold shrink-0">
                    {t.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ FAQ ══════════════ */}
      <section id="faq" className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Frequently Asked Questions</h2>
            <p className="mt-2 text-sm text-muted-foreground">Quick answers about trials, migration, branches, and billing.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((f, i) => (
              <div key={f.q} className="glass-card overflow-hidden border border-border/80">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                >
                  <span className="font-semibold text-foreground text-sm pr-4">{f.q}</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform duration-200',
                      openFaq === i && 'rotate-180 text-brand-400',
                    )}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ HIGH-CONVERSION CTA BANNER ══════════════ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl border border-brand-500/30 bg-gradient-to-br from-brand-500/15 via-card to-emerald-500/10 p-8 sm:p-12 text-center shadow-2xl shadow-brand-500/10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Ready to Upgrade Your Gym Experience?
            </h2>
            <p className="mt-3 text-muted-foreground text-base sm:text-lg max-w-xl mx-auto">
              Start with a risk-free 90-day demo today — import your members and send your first automated WhatsApp invoice in
              minutes.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-lg shadow-brand-500/25"
              >
                Start Your Free Demo <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => scrollTo('pricing')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-border bg-background/60 hover:bg-black/5 dark:hover:bg-white/5 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                Compare Plans <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ SPLIT CONTACT / WALKTHROUGH SECTION ══════════════ */}
      <section id="contact" className="py-20 sm:py-24 px-4 sm:px-6 bg-black/[0.025] dark:bg-white/[0.02] border-t border-border/60">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400">
                Personalized Onboarding
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">Get in Touch</h2>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                Have questions about migrating from Excel or existing software, WhatsApp API setup, or multi-branch pricing?
                Drop us a quick note.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { icon: Clock, text: 'Fast reply from our onboarding specialists' },
                { icon: ShieldCheck, text: 'Free bulk CSV data migration assistance' },
                { icon: FileText, text: 'Guided Meta WhatsApp & GST invoice setup' },
              ].map((row) => {
                const Icon = row.icon
                return (
                  <div key={row.text} className="flex items-center gap-3 text-sm text-foreground/90">
                    <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-500 dark:text-brand-400 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{row.text}</span>
                  </div>
                )
              })}
            </div>

            <div className="glass-card p-4 border border-border/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Direct Support Email</p>
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-sm font-semibold text-foreground hover:text-brand-400 transition-colors truncate block"
                >
                  {supportEmail}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LandingEnquiryForm
              compact
              enquiryForm={enquiryForm}
              setEnquiryForm={setEnquiryForm}
              enquiryMut={enquiryMut}
              enquirySent={enquirySent}
            />
          </div>
        </div>
      </section>

      <SiteFooter />

      {toast && (
        <div
          className={cn(
            'fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-medium animate-fade-in',
            toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-destructive text-white',
          )}
        >
          {toast.msg}
        </div>
      )}
    </div>
  )
}
