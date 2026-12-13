'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  BarChart3,
  Calculator,
  CheckCheck,
  CreditCard,
  Droplets,
  Dumbbell,
  FileText,
  Lock,
  MessageCircle,
  Printer,
  Salad,
  Scale,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  WifiOff,
  Clock,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type ShowcaseTab = 'dashboard' | 'member' | 'whatsapp' | 'billing' | 'offline'

const TABS: { id: ShowcaseTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'dashboard', label: 'Owner Hub', icon: BarChart3 },
  { id: 'member', label: 'Member App', icon: Smartphone },
  { id: 'whatsapp', label: 'WhatsApp & Bills', icon: MessageCircle },
  { id: 'billing', label: 'Fees & OTP', icon: CreditCard },
  { id: 'offline', label: 'Offline Desk', icon: WifiOff },
]

const REVENUE_BARS = [
  { label: 'Oct', h: 52, amt: '3.1L' },
  { label: 'Nov', h: 64, amt: '3.6L' },
  { label: 'Dec', h: 58, amt: '3.4L' },
  { label: 'Jan', h: 76, amt: '4.1L' },
  { label: 'Feb', h: 84, amt: '4.5L' },
  { label: 'Mar', h: 96, amt: '4.9L' },
]

export function HeroShowcase({ onRequestCallback }: { onRequestCallback?: () => void }) {
  const [tab, setTab] = useState<ShowcaseTab>('dashboard')

  return (
    <div className="relative">
      {/* Soft glowing backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-brand-500/20 via-emerald-500/10 to-sky-500/20 blur-2xl opacity-75 dark:opacity-90"
      />

      {/* Main Window Shell */}
      <div className="relative rounded-2xl border border-border/90 bg-card/95 dark:bg-surface-50/95 backdrop-blur-xl shadow-2xl shadow-black/15 dark:shadow-black/50 overflow-hidden">
        {/* Top Window Chrome + Interactive Mode Tabs */}
        <div className="px-4 py-3 border-b border-border/80 bg-black/[0.02] dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
            </div>
            <span className="ml-2 text-[11px] font-semibold text-muted-foreground hidden sm:inline">
              Sample Gym Workspace · Interactive Tour
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-muted/70 dark:bg-surface-100 p-1 rounded-xl border border-border/70">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    'relative px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1.5',
                    active ? 'text-white' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-showcase-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-brand-500 shadow-sm"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{t.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Dynamic Tab Content */}
        <div className="p-4 sm:p-5 min-h-[348px]">
          <AnimatePresence mode="wait">
            {tab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/70 p-3">
                    <p className="text-[10px] font-medium text-muted-foreground">Monthly Collection</p>
                    <p className="text-base sm:text-lg font-extrabold text-foreground mt-1 tabular-nums">₹4,92,500</p>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-500 mt-0.5">
                      <TrendingUp className="w-3 h-3" /> Cash · UPI · Card
                    </span>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/70 p-3">
                    <p className="text-[10px] font-medium text-muted-foreground">Active Members</p>
                    <p className="text-base sm:text-lg font-extrabold text-foreground mt-1 tabular-nums">418</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-500 mt-0.5">
                      <Users className="w-3 h-3" /> 14 pending dues
                    </span>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/70 p-3">
                    <p className="text-[10px] font-medium text-muted-foreground">Check-ins Today</p>
                    <p className="text-base sm:text-lg font-extrabold text-foreground mt-1 tabular-nums">164</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-400 mt-0.5">
                      <Activity className="w-3 h-3" /> Live Desk Feed
                    </span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-5 gap-3">
                  <div className="sm:col-span-3 rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/60 p-3.5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-foreground">Revenue &amp; Net Profit</p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                        Multi-Branch Synced
                      </span>
                    </div>
                    <div className="h-28 flex items-end justify-between gap-2 pt-3">
                      {REVENUE_BARS.map((bar, idx) => (
                        <div key={bar.label} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[9px] font-semibold text-muted-foreground tabular-nums">{bar.amt}</span>
                          <div className="w-full h-20 flex items-end">
                            <div
                              style={{ height: `${bar.h}%` }}
                              className={cn(
                                'w-full rounded-t-md transition-all',
                                idx === REVENUE_BARS.length - 1
                                  ? 'bg-gradient-to-t from-brand-600 to-brand-400 shadow-sm shadow-brand-500/30'
                                  : 'bg-brand-500/25 dark:bg-brand-500/30',
                              )}
                            />
                          </div>
                          <span className="text-[10px] text-muted-foreground font-medium">{bar.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-2 rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/60 p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-foreground">Floor Activity</p>
                    {[
                      { name: 'Aarav Verma', note: 'Annual Pro · UPI Paid', badge: 'Paid', color: 'text-emerald-500 bg-emerald-500/10' },
                      { name: 'Sneha Nair', note: 'Checked in · Front Desk', badge: 'In', color: 'text-sky-400 bg-sky-500/10' },
                      { name: 'Kabir Mehta', note: 'Invoice PDF dispatched', badge: 'WhatsApp', color: 'text-brand-400 bg-brand-500/10' },
                    ].map((row) => (
                      <div key={row.name} className="flex items-center justify-between gap-2 py-1 border-b border-border/40 last:border-0">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-foreground truncate">{row.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{row.note}</p>
                        </div>
                        <span className={cn('text-[9.5px] font-bold px-1.5 py-0.5 rounded-md shrink-0', row.color)}>
                          {row.badge}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'member' && (
              <motion.div
                key="member"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">Today · IronPulse Fitness</p>
                    <p className="text-[10.5px] text-muted-foreground truncate">
                      1 Login across gyms · Group Classes · Coach Plans kept separate
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 shrink-0">
                    Android &amp; iOS
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-foreground inline-flex items-center gap-1.5">
                        <Salad className="w-3.5 h-3.5 text-emerald-500" /> Personal Diet
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-500">1,640 kcal</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      Search foods, track protein/carbs/fat &amp; drag items between meals.
                    </p>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-foreground inline-flex items-center gap-1.5">
                        <Dumbbell className="w-3.5 h-3.5 text-brand-500" /> Workout &amp; Ledger
                      </span>
                      <span className="text-[10px] font-semibold text-brand-500">70 kg × 8</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      Log sets, reps &amp; weights (kg/lbs) with muscle group history.
                    </p>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-foreground inline-flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-sky-400" /> Water &amp; <Scale className="w-3.5 h-3.5 text-amber-400" /> Weight
                      </span>
                      <span className="text-[10px] font-semibold text-sky-400">2.1 L · 72.4 kg</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      Daily hydration progress + editable body weight trend chart.
                    </p>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-foreground inline-flex items-center gap-1.5">
                        <Calculator className="w-3.5 h-3.5 text-violet-400" /> 4 Calculators
                      </span>
                      <span className="text-[10px] font-semibold text-violet-400">1-Tap Goal</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      BMR, Macros, Body Fat % &amp; 1RM — apply calories right to Diet.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-border/70 bg-black/[0.025] dark:bg-white/[0.03] px-3 py-2 flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Separate Coach Plans &amp; Invoices:</strong> view trainer plans &amp; download your GST bills anytime
                  </span>
                  <span className="font-semibold text-emerald-500 shrink-0">Theme &amp; Dark/Light</span>
                </div>
              </motion.div>
            )}

            {tab === 'whatsapp' && (
              <motion.div
                key="whatsapp"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <div className="rounded-xl overflow-hidden border border-border/80 bg-[#0b141a] text-[#e9edef]">
                  <div className="px-3.5 py-2.5 bg-[#202c33] border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-600/30 text-emerald-300 flex items-center justify-center text-xs font-bold">
                        FF
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1">
                          Your Gym Brand <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        </p>
                        <p className="text-[10px] text-[#8696a0]">Meta Template + Auto Tax Invoice PDF</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                      Automated
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2.5 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.035)_1px,transparent_0)] [background-size:16px_16px]">
                    <div className="flex justify-end">
                      <div className="max-w-[90%] rounded-xl rounded-tr-sm bg-[#005c4b] px-3 py-2.5 shadow-sm space-y-2 text-[11.5px] leading-relaxed">
                        <div className="rounded-lg px-2.5 py-2 bg-black/25 border border-white/10 flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-md bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold text-white truncate">
                              INV-1FACA73D — Aarav Verma.pdf
                            </p>
                            <p className="text-[9.5px] text-[#b8d8d0]">Branded GST Tax Invoice · Auto-attached</p>
                          </div>
                        </div>
                        <p>
                          Welcome to <strong>IronPulse Fitness</strong>, Aarav! Your{' '}
                          <strong>12-Month Transformation</strong> plan is active till 30 Mar 2027. Invoice attached above.
                        </p>
                        <div className="flex items-center justify-end gap-1 text-[9.5px] text-[#b8d8d0]">
                          <span>09:14 AM</span>
                          <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground px-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Printer className="w-3.5 h-3.5 text-brand-400" />
                    Also prints A4 PDF &amp; 80mm thermal receipts at desk
                  </span>
                  <span className="font-semibold text-emerald-500">SMS + Email supported</span>
                </div>
              </motion.div>
            )}

            {tab === 'billing' && (
              <motion.div
                key="billing"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-brand-500/15 text-brand-400 flex items-center justify-center font-bold text-xs shrink-0">
                        AV
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">Aarav Verma · Mid-Plan Upgrade</p>
                        <p className="text-[10.5px] text-muted-foreground truncate">Quarterly → 12-Month + Personal Training</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 shrink-0">
                      Pro-Rata Applied
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-black/[0.03] dark:bg-white/[0.03] rounded-lg p-2.5 border border-border/50">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">New Plan + PT</span>
                      <span className="font-semibold text-foreground">₹18,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Unused Credit</span>
                      <span className="font-semibold text-emerald-500">- ₹2,400</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Paid (GPay QR)</span>
                      <span className="font-semibold text-foreground">₹14,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Due Balance</span>
                      <span className="font-semibold text-amber-500">₹2,100</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
                      <Lock className="w-3.5 h-3.5" /> Owner OTP Guard Active
                    </span>
                    <span className="text-muted-foreground">Staff edits verified via Owner SMS/Email OTP</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-brand-400 shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-foreground">Trainer Payouts</p>
                      <p className="text-[10px] text-muted-foreground">Commissions + salary ledger</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-foreground">No Duplicates</p>
                      <p className="text-[10px] text-muted-foreground">Matches phone &amp; email leads</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'offline' && (
              <motion.div
                key="offline"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 flex items-center justify-between gap-2 text-[11px] text-amber-500 font-bold">
                  <span className="inline-flex items-center gap-1.5">
                    <WifiOff className="w-3.5 h-3.5 shrink-0" />
                    Offline Mode • Showing saved gym data • 2 queued
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-[10px]">Basement OK</span>
                </div>

                <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-foreground">Android Front Desk Queue</p>
                    <span className="text-[10px] text-muted-foreground">Auto-syncs on Wi-Fi/4G return</span>
                  </div>
                  {[
                    {
                      title: 'Member Check-In: Priya Nair',
                      sub: 'Active Annual Plan · Saved locally',
                      badge: 'Pending Sync',
                    },
                    {
                      title: 'Walk-In Lead: Arjun Mehta',
                      sub: 'Trial inquiry · +91 98***3210',
                      badge: 'Pending Sync',
                    },
                    {
                      title: 'Member Note: Priya Nair',
                      sub: 'Morning mobility warm-up note',
                      badge: 'Saved Locally',
                    },
                  ].map((q) => (
                    <div
                      key={q.title}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/70 dark:bg-surface-50/70 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-foreground truncate">{q.title}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{q.sub}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500 border border-amber-500/30 shrink-0">
                        <Clock className="w-3 h-3" /> {q.badge}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
                  <span>Staff logins &amp; permissions stay accessible cold-start offline</span>
                  <span className="font-semibold text-emerald-500">Payments safely online-only</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Subtle Footer Action Strip inside Showcase */}
        <div className="px-4 py-2.5 border-t border-border/80 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between gap-2 text-[11px]">
          <span className="text-muted-foreground">
            Available on <strong className="text-foreground">Web</strong>,{' '}
            <strong className="text-foreground">Android</strong> &amp;{' '}
            <strong className="text-foreground">iOS</strong>
          </span>
          {onRequestCallback && (
            <button
              type="button"
              onClick={onRequestCallback}
              className="font-semibold text-brand-500 dark:text-brand-400 hover:underline"
            >
              Book walkthrough →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
