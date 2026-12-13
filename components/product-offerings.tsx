'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  Globe,
  ShieldCheck,
  Sparkles,
  UserPlus,
  WifiOff,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type ModuleTab = 'billing' | 'security' | 'offline' | 'crm' | 'trainers' | 'portal'

const MODULE_TABS: {
  id: ModuleTab
  label: string
  tagline: string
  icon: typeof CreditCard
  headline: string
  summary: string
  bullets: string[]
  highlights: { label: string; value: string; tone?: 'brand' | 'emerald' | 'amber' | 'sky' }[]
}[] = [
  {
    id: 'billing',
    label: 'Billing, Dues & GST',
    tagline: 'Cash · UPI · Partial Dues · A4/80mm',
    icon: CreditCard,
    headline: 'Handle upgrades, partial payments, and GST invoices cleanly',
    summary:
      'Stop fighting spreadsheets whenever a member switches plans mid-month, pays half now by UPI and half later by cash, or asks for a tax bill.',
    bullets: [
      'Dynamic payment methods tailored to your gym — enable Cash, UPI, Card, Bank Transfer, or add GPay QR & Cheque',
      'Pro-rata credit calculation automatically applies unused days when upgrading or cancelling plans',
      'Partial fee collection tracks remaining due balance, due dates, wallet credits & payment history',
      'Generate branded A4 PDF invoices & compact 80mm thermal counter receipts in one click',
    ],
    highlights: [
      { label: 'Payment Modes', value: 'Custom + Core', tone: 'brand' },
      { label: 'Receipt Formats', value: 'A4 PDF & 80mm', tone: 'emerald' },
      { label: 'Mid-Plan Switches', value: 'Auto Pro-Rata', tone: 'sky' },
    ],
  },
  {
    id: 'security',
    label: 'OTP & Activity Logs',
    tagline: 'Owner Approvals + Change History',
    icon: ShieldCheck,
    headline: 'Stop hidden discounts and see who changed what — Before & After',
    summary:
      'Staff can only open the screens you allow. Important edits ask for an Owner OTP, and every staff change is saved in an Owner-only Activity Log.',
    bullets: [
      'Four permission levels per staff member: Off, View-Only, OTP Approval, or Full Access',
      'Send a 6-digit Owner OTP to your phone or email before staff edit bills, discounts, or members',
      'Owner-only Activity Logs show exact Before → After values whenever receptionists, managers, or trainers edit records',
      'Switch an ex-employee off instantly on both Web & Mobile, and manage multiple branches from one login',
    ],
    highlights: [
      { label: 'Access Levels', value: 'Off · View · OTP · Full', tone: 'amber' },
      { label: 'Change History', value: 'Before → After Logs', tone: 'brand' },
      { label: 'Staff Control', value: '1-Tap Account Lock', tone: 'emerald' },
    ],
  },
  {
    id: 'offline',
    label: 'Offline Desk App',
    tagline: 'Works Even Without Wi-Fi',
    icon: WifiOff,
    headline: 'Keep checking in members & adding leads even in zero-signal basements',
    summary:
      'If gym Wi-Fi drops during peak hours, your front desk keeps running smoothly offline and syncs automatically as soon as internet comes back.',
    bullets: [
      'Open saved staff portals right away without waiting on signal',
      'Search members, verify active plans, and check pending dues offline',
      'Log member check-ins, walk-in leads, and staff notes offline — auto-synced when online',
      'Payments and OTP-protected edits stay safely online-only so bills never double-charge',
    ],
    highlights: [
      { label: 'Works Offline', value: 'Check-Ins · Leads · Notes', tone: 'emerald' },
      { label: 'Saved Data', value: 'Members & Pending Dues', tone: 'sky' },
      { label: 'When Signal Returns', value: 'Auto-Syncs Safely', tone: 'brand' },
    ],
  },
  {
    id: 'crm',
    label: 'Leads & Attendance',
    tagline: 'Zero-Duplicate CRM + Daily Desk',
    icon: UserPlus,
    headline: 'Convert more walk-in trials without messy duplicate member rows',
    summary:
      'Whether a walk-in gave their number last month or returns after a membership expired, smart matching connects their history before saving.',
    bullets: [
      'Automatic phone & email duplicate check across leads, prospects, active & expired members',
      'Track lead source (Walk-in, Instagram, Google, Referral), interest goal & scheduled follow-up date',
      '1-tap member check-in/check-out on Web and Receptionist Android desk with instant expired alerts',
      'Track staff attendance across Morning & Evening shifts directly from the owner dashboard',
    ],
    highlights: [
      { label: 'Lead Matching', value: 'Phone + Email Smart Match', tone: 'brand' },
      { label: 'Name Structure', value: 'First · Middle · Last', tone: 'sky' },
      { label: 'Staff Shifts', value: 'Morning & Evening', tone: 'emerald' },
    ],
  },
  {
    id: 'trainers',
    label: 'Trainers & Payroll',
    tagline: 'PT Sessions · Diet · Commissions',
    icon: Dumbbell,
    headline: 'Run Personal Training, diet charts, and salary payouts under one roof',
    summary:
      'Give trainers a dedicated portal to coach clients while base salaries, commission algorithms, advances, and payslips reconcile cleanly every month.',
    bullets: [
      'Day-wise Workout Plan builder & per-meal Diet Chart creator pushed straight to member phones',
      'Trainers log 1-tap PT sessions with live remaining-session counters & assigned client feeds',
      'Flexible trainer commissions: fixed %, flat per member, slab rules, or individual client overrides',
      'Complete monthly payroll ledger tracking base pay, commissions, bonuses, advances & deductions',
    ],
    highlights: [
      { label: 'Commission Types', value: '% · Flat · Client Override', tone: 'emerald' },
      { label: 'Payroll Items', value: 'Earnings & Deductions', tone: 'amber' },
      { label: 'Coaching Tools', value: 'Workout + Diet + PT', tone: 'brand' },
    ],
  },
  {
    id: 'portal',
    label: 'Member App & Site',
    tagline: 'Diet · Workout · Calculators · Pass',
    icon: Globe,
    headline: 'A complete fitness app for your members — under your gym’s name',
    summary:
      'Instead of using 3 separate apps for calories, workouts, and gym bills, your members get everything cleanly inside one simple Android & iOS app.',
    bullets: [
      'Personal Diet Diary with food search, daily calorie/macro bars & drag-and-drop meals — kept separate from Coach Diet Plans',
      'Workout Tracker & Muscle Ledger to log real sets, reps & weight (kg/lbs), track personal bests & view coach plans separately',
      'Daily Water log, editable Body Weight chart (kg/lbs), 1-tap Group Class booking & 4 Fitness Calculators (BMR, Macros, Body Fat, 1RM)',
      'Digital Gym Pass, downloadable GST invoices, multi-gym switcher, custom light/dark color themes & instant push alerts',
    ],
    highlights: [
      { label: 'Daily Trackers', value: 'Food · Lifts · Water · Weight', tone: 'emerald' },
      { label: 'Built-In Tools', value: '4 Calculators + Classes', tone: 'brand' },
      { label: 'Gym Presence', value: 'Android · iOS · Public Page', tone: 'sky' },
    ],
  },
]

const COMPARISON_ROWS: {
  feature: string
  oldWay: string
  fetchWay: string
}[] = [
  {
    feature: 'Member Fitness Experience (Diet & Lifts)',
    oldWay: 'Members use 3 separate apps or paper diet/workout sheets',
    fetchWay: 'Built-in Food Diary, Workout Ledger, Water, Weight & 4 Calculators — plus Coach Plans',
  },
  {
    feature: 'Staff Changes & Discount Fraud',
    oldWay: 'Receptionist changes fees or member details without you knowing',
    fetchWay: 'Owner OTP lock + Before → After Activity Logs visible only to Owners',
  },
  {
    feature: 'Basement / Zero-Signal Check-Ins',
    oldWay: 'App stops working when gym Wi-Fi drops',
    fetchWay: 'Offline Android check-ins, walk-in leads & notes that sync automatically later',
  },
  {
    feature: 'Mid-Cycle Upgrades & Partial Fees',
    oldWay: 'Manual calculator math & lost handwritten IOUs',
    fetchWay: 'Auto pro-rata unused credits, wallet ledger & tracked due dates',
  },
  {
    feature: 'Billing, Modes & Recorded Invoices',
    oldWay: 'Hardcoded payment labels, paper bills & no member copy',
    fetchWay: 'Custom modes (GPay, Cash, UPI, Card) + A4/80mm receipts & member invoice downloads',
  },
  {
    feature: 'WhatsApp Welcome & GST Invoices',
    oldWay: 'Manually typing WhatsApp messages and attaching PDFs',
    fetchWay: 'Auto-triggers approved WhatsApp template + tax invoice attachment',
  },
  {
    feature: 'Returning Walk-Ins & Old Members',
    oldWay: 'Messy duplicate profiles for the same phone or email',
    fetchWay: 'Instant phone/email match across Leads, Prospects & Ex-Members',
  },
  {
    feature: 'Trainer PT, Diet & Commissions',
    oldWay: 'Separate fitness apps + end-of-month Excel headaches',
    fetchWay: 'Built-in Workout/Diet builder + automated commission & salary slips',
  },
  {
    feature: 'Multi-Branch Growth',
    oldWay: 'Paying separate disconnected tools per location',
    fetchWay: 'Unified Owner account to switch branches & compare cashbooks',
  },
]

export function ProductOfferings({ onRequestDemo }: { onRequestDemo: () => void }) {
  const [activeTab, setActiveTab] = useState<ModuleTab>('billing')
  const current = MODULE_TABS.find((t) => t.id === activeTab) ?? MODULE_TABS[0]
  const TabIcon = current.icon

  return (
    <div className="space-y-20">
      {/* ─── INTERACTIVE PRODUCT MODULE EXPLORER ─── */}
      <section id="modules" className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-10 sm:mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400">
              <Sparkles className="w-3.5 h-3.5" /> Deep-Dive Into Every Module
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Not Just Member Lists — Complete Gym Operations
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              Click through any module below to see how Fetch Fitness solves real gym floor, billing, trainer, and offline
              headaches out of the box.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left selector pills */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {MODULE_TABS.map((t) => {
                const Icon = t.icon
                const active = activeTab === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={cn(
                      'text-left p-4 rounded-2xl border transition-all flex items-center gap-3.5 group',
                      active
                        ? 'bg-brand-500/10 border-brand-500/50 shadow-md shadow-brand-500/10'
                        : 'glass-card border-border/80 hover:border-brand-500/35',
                    )}
                  >
                    <div
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                        active
                          ? 'bg-brand-500 text-white'
                          : 'bg-brand-500/10 text-brand-500 dark:text-brand-400 group-hover:bg-brand-500/20',
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cn('text-sm font-bold truncate', active ? 'text-foreground' : 'text-foreground/90')}>
                        {t.label}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{t.tagline}</p>
                    </div>
                    <ArrowRight
                      className={cn(
                        'w-4 h-4 shrink-0 transition-transform',
                        active ? 'text-brand-500 translate-x-0.5' : 'text-muted-foreground/50 group-hover:text-foreground',
                      )}
                    />
                  </button>
                )
              })}
            </div>

            {/* Right interactive preview panel */}
            <div className="lg:col-span-7 glass-card p-6 sm:p-8 border border-border/90 shadow-xl shadow-black/5 dark:shadow-black/30">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-500 dark:text-brand-400 text-xs font-bold">
                      <TabIcon className="w-3.5 h-3.5" />
                      {current.label}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                      <BadgeCheck className="w-4 h-4" /> Included in All Plans
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight leading-snug">
                      {current.headline}
                    </h3>
                    <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">{current.summary}</p>
                  </div>

                  {/* Key metric chips */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {current.highlights.map((h) => (
                      <div
                        key={h.label}
                        className="rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/70 p-3.5"
                      >
                        <p className="text-[11px] font-medium text-muted-foreground">{h.label}</p>
                        <p
                          className={cn(
                            'text-sm font-extrabold mt-1',
                            h.tone === 'emerald'
                              ? 'text-emerald-500'
                              : h.tone === 'amber'
                                ? 'text-amber-500'
                                : h.tone === 'sky'
                                  ? 'text-sky-500 dark:text-sky-400'
                                  : 'text-brand-500 dark:text-brand-400',
                          )}
                        >
                          {h.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Feature checklist */}
                  <div className="space-y-3 pt-1">
                    {current.bullets.map((b) => (
                      <div key={b} className="flex items-start gap-2.5 text-sm text-foreground/90">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{b}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                      Works live across <strong className="text-foreground">Web</strong>,{' '}
                      <strong className="text-foreground">Android</strong> &amp;{' '}
                      <strong className="text-foreground">iOS</strong>
                    </p>
                    <button
                      type="button"
                      onClick={onRequestDemo}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-500 dark:text-brand-400 hover:underline"
                    >
                      Book a live walkthrough of {current.label} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ─── COMPARISON TABLE: OLD WAY VS FETCH FITNESS ─── */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-black/[0.025] dark:bg-white/[0.02] border-y border-border/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400 mb-2">
              Why Gym Owners Upgrade
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Stop Losing Revenue to Paper Registers &amp; Basic Tools
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground">
              Compare how everyday gym headaches work on Excel or generic billing software versus Fetch Fitness.
            </p>
          </div>

          <div className="glass-card border border-border/90 overflow-hidden shadow-lg shadow-black/5 dark:shadow-black/30">
            <div className="hidden md:grid md:grid-cols-12 bg-black/[0.03] dark:bg-white/[0.03] border-b border-border/80 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <div className="col-span-4">Gym Workflow</div>
              <div className="col-span-4">Spreadsheets / Legacy Software</div>
              <div className="col-span-4 text-brand-500 dark:text-brand-400">Fetch Fitness Operating System</div>
            </div>

            <div className="divide-y divide-border/70">
              {COMPARISON_ROWS.map((row) => (
                <div key={row.feature} className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-5 sm:px-6 py-4 items-center">
                  <div className="md:col-span-4 font-bold text-sm text-foreground">{row.feature}</div>
                  <div className="md:col-span-4 flex items-start gap-2 text-xs sm:text-sm text-muted-foreground">
                    <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{row.oldWay}</span>
                  </div>
                  <div className="md:col-span-4 flex items-start gap-2 text-xs sm:text-sm font-medium text-foreground">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{row.fetchWay}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
