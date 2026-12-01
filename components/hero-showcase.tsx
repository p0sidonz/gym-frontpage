'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  BarChart3,
  CheckCheck,
  CreditCard,
  FileText,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type ShowcaseTab = 'dashboard' | 'whatsapp' | 'billing'

const TABS: { id: ShowcaseTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'whatsapp', label: 'WhatsApp & PDF', icon: MessageCircle },
  { id: 'billing', label: 'Plans & Billing', icon: CreditCard },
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
              IronPulse Fitness · Live Workspace
            </span>
          </div>

          <div className="flex items-center gap-1 bg-muted/70 dark:bg-surface-100 p-1 rounded-xl border border-border/70">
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
        <div className="p-4 sm:p-5 min-h-[340px]">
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
                {/* KPI Trio */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/70 p-3">
                    <p className="text-[10px] font-medium text-muted-foreground">Monthly Collection</p>
                    <p className="text-base sm:text-lg font-extrabold text-foreground mt-1 tabular-nums">₹4,92,500</p>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-500 mt-0.5">
                      <TrendingUp className="w-3 h-3" /> +18.4%
                    </span>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/70 p-3">
                    <p className="text-[10px] font-medium text-muted-foreground">Active Members</p>
                    <p className="text-base sm:text-lg font-extrabold text-foreground mt-1 tabular-nums">418</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-400 mt-0.5">
                      <Users className="w-3 h-3" /> 27 new
                    </span>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/70 p-3">
                    <p className="text-[10px] font-medium text-muted-foreground">Check-ins Today</p>
                    <p className="text-base sm:text-lg font-extrabold text-foreground mt-1 tabular-nums">164</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-400 mt-0.5">
                      <Activity className="w-3 h-3" /> Peak 6 PM
                    </span>
                  </div>
                </div>

                {/* Revenue Trend + Recent Activity */}
                <div className="grid sm:grid-cols-5 gap-3">
                  <div className="sm:col-span-3 rounded-xl border border-border/80 bg-background/70 dark:bg-surface-100/60 p-3.5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-foreground">Revenue Growth</p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                        Auto-Reconciled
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
                    <p className="text-xs font-bold text-foreground">Live Floor Feed</p>
                    {[
                      { name: 'Aarav Verma', note: 'Annual Pro · ₹14,999', badge: 'Paid', color: 'text-emerald-500 bg-emerald-500/10' },
                      { name: 'Sneha Nair', note: 'Checked in · QR Pass', badge: 'In', color: 'text-sky-400 bg-sky-500/10' },
                      { name: 'Kabir Mehta', note: 'Renewal alert sent', badge: 'WhatsApp', color: 'text-brand-400 bg-brand-500/10' },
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
                        IP
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1">
                          IronPulse Fitness <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        </p>
                        <p className="text-[10px] text-[#8696a0]">Auto-Welcome + Tax Invoice · Instant Send</p>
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
                            <p className="text-[9.5px] text-[#b8d8d0]">Branded GST Invoice · Auto-attached</p>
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
                <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
                  <span>Zero manual PDFs — triggers on member enrollment &amp; renewal</span>
                  <span className="font-semibold text-emerald-500">99.4% delivery</span>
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
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-brand-500/15 text-brand-400 flex items-center justify-center font-bold text-xs">
                        AV
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">Aarav Verma · Plan Upgrade</p>
                        <p className="text-[10.5px] text-muted-foreground">Quarterly → 12-Month Elite + Personal Training</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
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
                      <span className="text-muted-foreground">Collected (UPI)</span>
                      <span className="font-semibold text-foreground">₹14,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Auto-Tracked Due</span>
                      <span className="font-semibold text-amber-500">₹2,100</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-brand-400 shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-foreground">Staff Commissions</p>
                      <p className="text-[10px] text-muted-foreground">Auto-split trainer payouts</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-background/75 dark:bg-surface-100/75 p-3 flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-foreground">Prospect Matching</p>
                      <p className="text-[10px] text-muted-foreground">Links leads cleanly by phone</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Subtle Footer Action Strip inside Showcase */}
        <div className="px-4 py-2.5 border-t border-border/80 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between gap-2 text-[11px]">
          <span className="text-muted-foreground">
            Available on <strong className="text-foreground">Web</strong> &amp; <strong className="text-foreground">Android App</strong>
          </span>
          {onRequestCallback && (
            <button
              type="button"
              onClick={onRequestCallback}
              className="font-semibold text-brand-500 dark:text-brand-400 hover:underline"
            >
              Request quick callback →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

