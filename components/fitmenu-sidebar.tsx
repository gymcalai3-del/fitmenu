'use client'

import {
  UtensilsCrossed,
  Camera,
  BookOpen,
  Zap,
  Crown,
  LogOut,
  Sparkles,
  Lock,
  ChevronRight,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export type NavTabId = '22k-menu' | 'photo-analysis' | 'diary' | 'smart-swaps' | 'pricing'

type FitMenuSidebarProps = {
  activeTab: NavTabId
  onSelectTab: (tab: NavTabId) => void
  isPro: boolean
  userEmail: string | null
  onOpenProModal: () => void
  onSignOut: () => void
  onSignIn: () => void
}

export function FitMenuSidebar({
  activeTab,
  onSelectTab,
  isPro,
  userEmail,
  onOpenProModal,
  onSignOut,
  onSignIn,
}: FitMenuSidebarProps) {
  const navItems = [
    {
      id: '22k-menu' as NavTabId,
      label: '22k+ Menu & Macros',
      desc: '21,618 restaurant items',
      icon: UtensilsCrossed,
      proOnly: false,
    },
    {
      id: 'photo-analysis' as NavTabId,
      label: 'Photo AI Analysis',
      desc: isPro ? 'Unlimited AI scans' : '1 free scan / week',
      icon: Camera,
      proOnly: false,
      badge: isPro ? 'Unlimited' : 'Free Demo',
    },
    {
      id: 'diary' as NavTabId,
      label: 'Daily Macro Diary',
      desc: 'Target tracking & meal logs',
      icon: BookOpen,
      proOnly: true,
      badge: isPro ? 'Active' : 'Pro',
    },
    {
      id: 'smart-swaps' as NavTabId,
      label: 'AI Smart Swaps',
      desc: 'Save 500+ kcal on fast food',
      icon: Zap,
      proOnly: false,
    },
    {
      id: 'pricing' as NavTabId,
      label: 'Pro Membership',
      desc: isPro ? 'Active subscription' : 'From $4.99/mo',
      icon: Crown,
      proOnly: false,
    },
  ]

  return (
    <aside className="hidden h-full w-72 shrink-0 flex-col justify-between border-r border-[#d5ded4] bg-[#fbfcf9] p-5 lg:flex">
      {/* Top Header & Logo */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <img
              src="/fitmenu-logo.jpeg"
              alt="FitMenu Logo"
              className="size-10 rounded-xl object-cover ring-1 ring-[#244b35]/20 shadow-xs"
            />
            <div>
              <span className="text-xl font-black tracking-[-0.04em] text-[#17251c]">
                Fit<span className="text-[#244b35]">Menu</span>
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#465b4c]">
                Macro Intelligence
              </span>
            </div>
          </a>
        </div>

        {/* User Account / Membership Status Bar */}
        <div className="rounded-2xl border border-[#d5ded4] bg-white p-3.5 shadow-xs">
          {userEmail ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#eef2eb] text-[#244b35]">
                    <User className="size-3.5" />
                  </div>
                  <span className="truncate text-xs font-bold text-[#17251c]" title={userEmail}>
                    {userEmail}
                  </span>
                </div>
                {isPro ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#244b35] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-xs">
                    <Sparkles className="size-2.5" /> Pro
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenProModal}
                    className="inline-flex items-center gap-1 rounded-full bg-[#ecf8d6] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#244b35] transition hover:bg-[#244b35] hover:text-white"
                  >
                    Free · Upgrade
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#17251c]">Guest Session</p>
                <p className="text-[11px] text-[#465b4c]">Sign in to save macros</p>
              </div>
              <Button
                size="sm"
                onClick={onSignIn}
                className="h-8 rounded-lg bg-[#244b35] px-3 text-xs font-bold text-white hover:bg-[#1a3726]"
              >
                Sign In
              </Button>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1.5" aria-label="Main Navigation">
          <p className="px-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#465b4c]">
            Features & Tools
          </p>

          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            const lockedForFree = item.proOnly && !isPro

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (lockedForFree) {
                    onOpenProModal()
                  } else {
                    onSelectTab(item.id)
                  }
                }}
                className={`group flex items-center justify-between rounded-xl px-3.5 py-3 text-left transition-all ${
                  isActive
                    ? 'bg-[#244b35] text-white shadow-xs'
                    : 'text-[#17251c] hover:bg-[#eef2eb]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-8 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-[#eef2eb] text-[#244b35] group-hover:bg-white'
                    }`}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold leading-tight">{item.label}</span>
                    <span
                      className={`block text-[11px] leading-tight ${
                        isActive ? 'text-white/80' : 'text-[#465b4c]'
                      }`}
                    >
                      {item.desc}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {lockedForFree ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#fed7d7]/60 px-1.5 py-0.5 text-[10px] font-bold text-[#8b302b]">
                      <Lock className="size-2.5" /> PRO
                    </span>
                  ) : item.badge ? (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#eef2eb] text-[#244b35]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </div>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Promo & Sign Out */}
      <div className="flex flex-col gap-3 pt-4 border-t border-[#eef2eb]">
        {!isPro ? (
          <div className="rounded-2xl border border-[#cbe1a8] bg-[#f3f9f4] p-4 text-center">
            <div className="mx-auto mb-2 flex size-8 items-center justify-center rounded-full bg-[#244b35] text-white">
              <Crown className="size-4" />
            </div>
            <p className="text-xs font-black text-[#244b35]">Unlock FitMenu Pro</p>
            <p className="mt-1 text-[11px] text-[#465b4c]">
              Unlimited AI scans, 22K+ full macros & daily diary from $4.99/mo.
            </p>
            <Button
              size="sm"
              onClick={onOpenProModal}
              className="mt-3 w-full rounded-xl bg-[#244b35] text-xs font-black text-white hover:bg-[#1a3726]"
            >
              <Sparkles className="size-3.5 mr-1" /> Upgrade Now
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl bg-[#ecf8d6] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-[#244b35]" />
              <span className="text-xs font-bold text-[#244b35]">Pro Unlocked</span>
            </div>
            <span className="text-[10px] font-bold text-[#465b4c]">All Access</span>
          </div>
        )}

        {userEmail && (
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#8b302b] transition hover:bg-[#fff5f5]"
          >
            <LogOut className="size-3.5" />
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </aside>
  )
}
