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
import { ProductOfferings } from '@/components/product-offerings'
import { getSupportEmail } from '@/lib/site'
import * as LucideIcons from 'lucide-react'
import {
  ArrowRight,
  Building2,
  Calculator,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Droplets,
  Dumbbell,
  FileSpreadsheet,
  FileText,
  Globe,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  Printer,
  Salad,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  WifiOff,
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
    icon: Lock,
    accent: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    badge: 'OTP + Audit Logs',
    title: 'Owner OTP & Activity History',
    desc: 'Stop silent discounts and billing mistakes. Require Owner OTP for edits and review Before → After staff change logs anytime.',
  },
  {
    icon: WifiOff,
    accent: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    badge: 'Offline Desk',
    title: 'Works Even Without Wi-Fi',
    desc: 'Your front desk can search members, check pending dues, record check-ins, and save walk-in leads offline — synced when online.',
  },
  {
    icon: Smartphone,
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    badge: 'Member App',
    title: 'Diet, Workouts, Water & Calculators',
    desc: 'Members get a clean Today dashboard, MyFitnessPal-style food logs, workout & muscle ledger, water/weight tracking, and 4 calculators.',
  },
  {
    icon: MessageCircle,
    accent: 'text-brand-400 bg-brand-500/10 border-brand-500/20',
    badge: 'WhatsApp + GST',
    title: 'Auto-Invoices & Renewal Alerts',
    desc: 'Send approved WhatsApp welcome messages with attached GST PDF bills, print 80mm thermal slips, and collect partial dues cleanly.',
  },
]

const MEMBER_APP_CARDS = [
  {
    icon: Salad,
    tone: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    tag: 'Personal Diet',
    title: 'Search Foods & Drag Meals',
    desc: 'Track Breakfast, Lunch, Dinner & Snacks with protein, carbs, fat & calorie bars. Drag food items between meals in one touch.',
  },
  {
    icon: Dumbbell,
    tone: 'text-brand-500 bg-brand-500/10 border-brand-500/20',
    tag: 'Workout & Ledger',
    title: 'Log Real Sets, Reps & Weights',
    desc: 'Track every set in kg or lbs, drag to reorder exercises, and swipe to the Muscle Ledger to see personal bests by muscle group.',
  },
  {
    icon: CalendarCheck,
    tone: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
    tag: 'Plans vs. Personal',
    title: 'Coach Plans Stay Separate',
    desc: 'Follow your trainer’s assigned Workout & Diet Plans cleanly under Plans — without ever mixing up your own daily food or workout logs.',
  },
  {
    icon: Droplets,
    tone: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
    tag: 'Water & Weight',
    title: 'Hydration & Body Weight Trends',
    desc: 'Tap quick water presets (150–500 ml), check 7-day hydration bars, and log, edit, or delete weight entries anytime in kg or lbs.',
  },
  {
    icon: Calculator,
    tone: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    tag: '4 Calculators',
    title: 'BMR, Macros, Body Fat & 1RM',
    desc: 'Built-in calculators let members check daily calories, body fat %, max lift (1RM), and apply Macro targets straight to their Diet goals.',
  },
  {
    icon: Globe,
    tone: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    tag: 'Invoices & Classes',
    title: 'Invoices, Classes & Multi-Gym Login',
    desc: 'View & download recorded GST invoices, book group classes from Today, switch gyms with 1 login (Email or Phone) & pick your app theme.',
  },
]

const CORE_MODULES_STRIP = [
  { icon: Users, title: 'Members CRM & Photos', sub: 'Smart search, CSV bulk import & profile photos' },
  { icon: CreditCard, title: 'Smart Billing & Dues', sub: 'Upgrades, wallet credits & partial balance reminders' },
  { icon: Wallet, title: 'Custom Payment Modes', sub: 'Cash, UPI, Card, GPay QR, Bank Transfer or Cheque' },
  { icon: Printer, title: 'A4 PDF & 80mm Slips', sub: 'GST tax invoices ready for counter thermal printers' },
  { icon: WifiOff, title: 'Offline Android Desk', sub: 'Member lookup, check-ins & walk-in leads offline' },
  { icon: Lock, title: 'Owner OTP & Audit Logs', sub: 'Permission tiers, OTP locks & Before → After logs' },
  { icon: Salad, title: 'Member Diet & Water', sub: 'Food search, drag-and-drop meals & hydration tracker' },
  { icon: Dumbbell, title: 'Workout & Muscle Ledger', sub: 'Sets/reps/weight logs, body weight & 4 calculators' },
  { icon: UserPlus, title: 'Trainers, PT & Payroll', sub: 'PT sessions, commissions, shifts & salary slips' },
  { icon: Globe, title: 'Member Pass & Microsite', sub: 'Android/iOS app, class booking & public gym page' },
]

const ROLE_VIEWS = [
  {
    id: 'owner',
    label: 'Owner & Partner',
    headline: 'See money, staff activity, and every branch in one clean view',
    points: [
      'Track collections, net profit, expenses, pending dues & AM/PM staff attendance live',
      'Protect bills with Owner Email/SMS OTP and inspect Owner-only Before → After Activity Logs',
      'Set payment modes, GST invoice footers, push notifications, WhatsApp messages & staff payroll',
    ],
  },
  {
    id: 'trainer',
    label: 'Trainers',
    headline: 'Coach clients easily while PT sessions and payouts track themselves',
    points: [
      'Assign day-wise Workout & Diet Plans that appear cleanly inside the Member App',
      'Check in members, mark trainer shifts, deduct PT sessions & see monthly commissions',
      'Create custom routines without changing previously assigned member snapshots',
    ],
  },
  {
    id: 'frontdesk',
    label: 'Receptionist & Manager',
    headline: 'Fast check-ins, clear due badges, and offline desk support',
    points: [
      'Search members or leads fast with clear Active, Expiring & Pending Due badges',
      'Log member check-ins, pull monthly attendance reports & capture walk-in leads even offline',
      'Collect fees (with Owner OTP when required) and print A4 or 80mm counter receipts',
    ],
  },
  {
    id: 'member',
    label: 'Members (Android & iOS)',
    headline: 'One simple fitness app for daily food, lifts, water, weight, calculators & gym pass',
    points: [
      'Clean Today hub with Group Classes, Digital Gym Pass, GST receipts & multi-gym switcher',
      'Personal Diet Diary (with food search & drag-and-drop meals), Water & editable Weight logs',
      'Swipeable Workout & Muscle Ledger, 4 Calculators (BMR/Macros/Body Fat/1RM) & separate Coach Plans',
    ],
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Launch Branch & GST in 2 Min',
    desc: 'Create your gym workspace, add your logo, timings, payment modes, GST number, and membership/PT packages.',
  },
  {
    step: '02',
    title: 'Import Members & Invite Team',
    desc: 'Upload your Excel/CSV roster in bulk, invite trainers & receptionists with scoped OTP permissions, and connect WhatsApp.',
  },
  {
    step: '03',
    title: 'Collect Faster & Renew Automatically',
    desc: 'Spot pending dues early, fire automated renewal alerts, and let staff check in members seamlessly — online or offline.',
  },
]

const USE_CASES = [
  {
    badge: 'Single-Floor Gyms',
    icon: Building2,
    title: 'Replace Paper Registers & Prevent Counter Leakage',
    desc: 'Perfect for independent gyms moving off notebooks or spreadsheets. Track every cash and UPI rupee cleanly without trusting front-desk staff with blanket delete permissions.',
    bullets: [
      'Instant phone/email check prevents duplicate member records',
      'Partial fee due reminders + 80mm thermal counter receipts',
      'Basement offline Android check-ins when Wi-Fi disconnects',
    ],
  },
  {
    badge: 'PT & Transformation Studios',
    icon: Dumbbell,
    title: 'Organize Personal Training, Diet Charts & Commissions',
    desc: 'Stop juggling separate workout apps and WhatsApp notes. Trainers coach inside one workspace while commissions and salaries calculate cleanly every month.',
    bullets: [
      'Day-wise workouts & custom meal plans visible in Member App',
      '1-tap PT session deductions + client override commissions',
      'Monthly payslips combining base pay, bonuses & deductions',
    ],
  },
  {
    badge: 'Multi-Branch Chains',
    icon: Globe,
    title: 'Scale Branches Under One Owner Dashboard',
    desc: 'Monitor multiple locations without merging member lists or losing staff accountability. Switch branches in 1 click across both Web and Android.',
    bullets: [
      'Branch-isolated financials, packages, staff & check-ins',
      'Dedicated public showcase webpage per branch (/gym/slug)',
      'Owner OTP approvals safeguard discounts & edits everywhere',
    ],
  },
]

const FAQS = [
  {
    q: 'What does the Member App include (Water, Weight, Diet, Workouts & Calculators)?',
    a: 'Every member gets a clean Today dashboard with Group Classes, Personal Diet Diary (food search + drag-and-drop meals), Workout Tracker & Muscle Ledger (sets, reps, weight in kg/lbs), daily Water tracker, editable Body Weight chart (kg/lbs), and 4 Calculators (BMR, Macros, Body Fat %, and 1RM) — all on Android, iOS & Web.',
  },
  {
    q: 'Can gym owners record invoices and let members download their bills?',
    a: 'Yes! Owners and permitted staff can record full, partial, or upgraded fee payments, pick any active mode (Cash, UPI, GPay QR, Card, Bank Transfer), print A4 PDF GST invoices or 80mm counter thermal slips, and members can view and download their recorded invoices anytime inside Profile → My Invoices & Payments.',
  },
  {
    q: 'How are Trainer Plans kept separate from a member’s own tracking?',
    a: 'Trainer-assigned Workout and Diet Plans live cleanly inside the Plans tab (protected as independent snapshots so future template edits don’t overwrite old assignments), while Personal Diet and Personal Workout stay completely separate for members who also track their own meals or lifts.',
  },
  {
    q: 'Do the Fitness Calculators connect with daily Diet goals?',
    a: 'Yes. Members can swipe across BMR/TDEE, Macros, Body Fat %, and 1RM Strength calculators, toggle Metric (kg/cm) or Imperial (lbs/ft), and tap “Apply to My Diet Goals” on the Macro calculator to update their daily calorie, protein, carb, and fat targets immediately.',
  },
  {
    q: 'How do Owners track staff edits and stop silent discounts or billing fraud?',
    a: 'You control per-module staff permissions (Off, View-Only, OTP Edit, or Full Access). Sensitive actions trigger a 6-digit Owner OTP to your phone/email, and the Owner-only Activity & Audit Logs automatically record every create, update (with Before → After values), and delete by Receptionists, Managers, Trainers & Owners.',
  },
  {
    q: 'Can one member use one login across multiple gyms or sign in by phone number?',
    a: 'Yes. Members can log in using their registered Phone Number + password, Email + password, or Google. If they join multiple gyms using Fetch Fitness, a gym switcher lets them pick which gym to open, and changing an email at one gym will not break their other gym.',
  },
  {
    q: 'Does the mobile app work when Wi-Fi drops in a basement gym?',
    a: 'Yes. Staff logins, permissions, members, packages, and due badges stay cached offline on Android. Front-desk check-ins, walk-in leads, and staff notes queue safely offline and sync automatically once internet returns — while payments stay online-only to avoid duplicates.',
  },
  {
    q: 'What do Trainers and Receptionists see when they log in?',
    a: 'Trainers get a dedicated coaching home with assigned clients, 1-tap PT session tracking, shift check-ins, diet/workout builders & commission/salary details. Receptionists get fast check-in search, monthly attendance reports, walk-in CRM & only the billing/member actions the Owner permits.',
  },
  {
    q: 'Do you support automated WhatsApp invoices and mobile push notifications?',
    a: 'Yes. Send Meta WhatsApp welcome templates with auto-attached GST invoice PDFs, SMS/Email reminders, and Firebase push notifications where tapping a notification opens directly to Water, Diet, Workout, Weight, or Plans.',
  },
  {
    q: 'Is there a free trial, and can we import members from Excel/CSV?',
    a: 'Yes! Start with a 90-day full-feature free demo with no credit card required, import your existing Excel/CSV member roster in minutes, and upgrade to a yearly plan anytime as your gym grows.',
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
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-15%,rgba(16,185,129,0.22),transparent)]"
        />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-500 dark:text-brand-400 text-xs font-semibold mb-6">
                <Zap className="w-3.5 h-3.5" />
                Web Dashboard + Android &amp; iOS Apps
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-[-0.03em] leading-[1.08] text-foreground">
                Run Every Gym Floor Without{' '}
                <span className="bg-gradient-to-r from-brand-400 via-brand-500 to-emerald-400 bg-clip-text text-transparent">
                  Leakage or Chaos
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Simple billing, WhatsApp GST invoices, Owner OTP &amp; audit logs, offline front-desk check-ins — plus a
                complete Member Fitness App with Diet, Workouts, Water, Weight &amp; Calculators.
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
                  onClick={() => scrollTo('modules')}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl border border-border bg-card/60 hover:bg-black/5 dark:hover:bg-white/5 font-semibold text-sm transition-colors"
                >
                  Explore What&apos;s Included
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> Android, iOS &amp; Offline Desk
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> Full Member Fitness App built in
                </span>
              </div>

              {/* Product Capability Bar */}
              <div className="mt-9 pt-7 border-t border-border/70 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">4 Portals</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Owner · Trainer · Desk · Member</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-emerald-500 tabular-nums">90 Days</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Full-Feature Free Demo</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">Offline OK</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Basement Check-Ins &amp; Leads</p>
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

      {/* ══════════════ INTERACTIVE PRODUCT MODULES & COMPARISON ══════════════ */}
      <ProductOfferings onRequestDemo={() => scrollTo('contact')} />

      {/* ══════════════ SIMPLE MEMBER APP SHOWCASE ══════════════ */}
      <section id="member-app" className="py-16 sm:py-24 px-4 sm:px-6 border-b border-border/60">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-500">
                <Smartphone className="w-3.5 h-3.5" /> Built-In Member App (Android &amp; iOS)
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Everything Your Members Need Daily — Made Simple
              </h2>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                No confusing menus. Every member gets a clean Today screen to track food, workouts, water, weight, and
                fitness calculators — while your trainer’s assigned plans stay neatly in their own tab.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 font-semibold">
                Email, Phone &amp; Google Sign-In
              </span>
              <span className="px-3 py-1.5 rounded-full border border-border bg-card/80 text-muted-foreground font-semibold">
                Light &amp; Dark + Color Themes
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MEMBER_APP_CARDS.map((card, idx) => {
              const Icon = card.icon
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.24, delay: idx * 0.04 }}
                  className="glass-card p-6 border border-border/80 hover:border-emerald-500/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className={cn('w-10 h-10 rounded-xl border flex items-center justify-center', card.tone)}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                        {card.tag}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-foreground group-hover:text-emerald-500 transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">{card.desc}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════ DYNAMIC PLATFORM FEATURES ══════════════ */}
      <section id="features" className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400 mb-2">
              All-Inclusive Toolkit
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Everything Your Gym Needs</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              Every plan unlocks full platform capabilities — members CRM, billing &amp; dues, attendance, walk-in leads,
              workouts &amp; diet, staff payroll, security OTPs, and analytics.
            </p>
          </div>
          {featureCards.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-12">
              {featureCards.map((f) => (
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
              ))}
            </div>
          )}

          <div className="glass-card p-6 sm:p-7 border border-border/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-foreground">Complete Shipped Capabilities Checklist</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Included natively across Web, Android &amp; iOS Apps
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-500 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Ready from Day 1
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {CORE_MODULES_STRIP.map((m) => {
                const Icon = m.icon
                return (
                  <div
                    key={m.title}
                    className="rounded-xl border border-border/70 bg-background/70 dark:bg-surface-100/60 p-3.5 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-500 dark:text-brand-400 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground leading-snug">{m.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{m.sub}</p>
                    </div>
                  </div>
                )
              })}
            </div>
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
          <div className="text-center mb-10">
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

          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10 text-xs">
            {[
              { icon: Smartphone, label: 'Web · Android · iOS' },
              { icon: WifiOff, label: 'Offline Check-Ins & Leads' },
              { icon: Lock, label: 'Owner OTP Anti-Fraud' },
              { icon: Printer, label: 'A4 & 80mm Printing' },
              { icon: FileSpreadsheet, label: 'CSV Bulk Import' },
            ].map((pill) => {
              const Icon = pill.icon
              return (
                <span
                  key={pill.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/80 bg-surface-100/70 text-foreground/90 font-medium"
                >
                  <Icon className="w-3.5 h-3.5 text-brand-500 dark:text-brand-400" />
                  {pill.label}
                </span>
              )
            })}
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

      {/* ══════════════ GYM FORMAT USE CASES ══════════════ */}
      <section id="use-cases" className="py-20 sm:py-28 px-4 sm:px-6 bg-black/[0.025] dark:bg-white/[0.02] border-y border-border/60">
        <div id="testimonials" className="sr-only" />
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400 mb-2">
              Tailored to Your Model
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Built for Every Fitness Business</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              Whether you run one busy local gym floor, a coaching studio, or multiple branches — Fetch Fitness adapts to your workflow.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {USE_CASES.map((u) => {
              const Icon = u.icon
              return (
                <div key={u.badge} className="glass-card p-6 border border-border/80 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-500 dark:text-brand-400 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                        {u.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-foreground text-base sm:text-lg leading-snug">{u.title}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{u.desc}</p>
                  </div>
                  <div className="pt-4 border-t border-border/70 space-y-2">
                    {u.bullets.map((b) => (
                      <div key={b} className="flex items-start gap-2 text-xs text-foreground/90">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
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
