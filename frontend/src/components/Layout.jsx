import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Megaphone, Sparkles, RefreshCw,
  Target, BarChart2, CalendarDays, Zap
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/brand', icon: Megaphone, label: 'Brand & Campaign' },
  { to: '/content', icon: Sparkles, label: 'Content Hub' },
  { to: '/repurpose', icon: RefreshCw, label: 'Repurposing' },
  { to: '/adcopy', icon: Target, label: 'Ad Copy & A/B' },
  { to: '/sentiment', icon: BarChart2, label: 'Sentiment Intel' },
  { to: '/calendar', icon: CalendarDays, label: 'Content Calendar' },
]

export default function Layout() {
  const location = useLocation()

  return (
    <div className="flex h-screen overflow-hidden bg-ink-950">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-ink-900 border-r border-ink-700 flex flex-col">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-ink-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-volt-500 rounded-lg flex items-center justify-center">
              <Zap size={16} className="text-ink-950" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-sm leading-none">MarketAI</div>
              <div className="text-mist-400 text-xs mt-0.5">Intelligence Engine</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => {
            const isActive = to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(to)
            return (
              <NavLink
                key={to}
                to={to}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-ink-700">
          <div className="text-xs text-mist-400">Powered by Gemini AI</div>
          <div className="mt-1 h-1 bg-ink-700 rounded-full overflow-hidden">
            <div className="h-full w-3/4 bg-volt-500 rounded-full" />
          </div>
          <div className="text-xs text-mist-400 mt-1">AI Credits: 75% remaining</div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
