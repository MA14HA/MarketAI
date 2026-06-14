import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Megaphone, Sparkles, RefreshCw, Target, BarChart2, CalendarDays, ArrowRight, Zap } from 'lucide-react'
import { brandAPI } from '../lib/api'

const modules = [
  { to: '/brand', icon: Megaphone, label: 'Brand & Campaign Setup', desc: 'Define your brand context and campaign goals', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  { to: '/content', icon: Sparkles, label: 'Content Generation Hub', desc: 'Generate multi-format content with AI', color: 'text-volt-400', bg: 'bg-volt-500/10 border-volt-500/20' },
  { to: '/repurpose', icon: RefreshCw, label: 'Content Repurposing', desc: 'Transform long-form assets into campaigns', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  { to: '/adcopy', icon: Target, label: 'Ad Copy & A/B Testing', desc: 'Generate and compare ad variants', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
  { to: '/sentiment', icon: BarChart2, label: 'Sentiment Intelligence', desc: 'Analyze audience feedback with AI', color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20' },
  { to: '/calendar', icon: CalendarDays, label: 'Content Calendar', desc: 'Plan and schedule your content', color: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/20' },
]

export default function Dashboard() {
  const [brands, setBrands] = useState([])

  useEffect(() => {
    brandAPI.list().then(r => setBrands(r.data)).catch(() => {})
  }, [])

  return (
    <div className="p-8 animate-fade-up">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-volt-500 rounded-xl flex items-center justify-center">
            <Zap size={20} className="text-ink-950" />
          </div>
          <div>
            <h1 className="section-title">Marketing Intelligence</h1>
            <p className="section-subtitle">Your AI-powered marketing command center</p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Brands', value: brands.length, icon: Megaphone },
          { label: 'Campaigns', value: 0, icon: Target },
          { label: 'Content Pieces', value: 0, icon: Sparkles },
          { label: 'Ad Variants', value: 0, icon: BarChart2 },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="stat-card">
            <div className="w-10 h-10 bg-ink-700 rounded-xl flex items-center justify-center flex-shrink-0">
              <Icon size={18} className="text-volt-400" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">{value}</div>
              <div className="text-xs text-mist-400">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Modules grid */}
      <div>
        <h2 className="font-display text-lg font-semibold text-white mb-5">Modules</h2>
        <div className="grid grid-cols-3 gap-4">
          {modules.map(({ to, icon: Icon, label, desc, color, bg }) => (
            <Link key={to} to={to} className="card-hover group">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border mb-4 ${bg}`}>
                <Icon size={18} className={color} />
              </div>
              <div className="font-display font-semibold text-white mb-1 group-hover:text-volt-400 transition-colors">
                {label}
              </div>
              <div className="text-sm text-mist-400">{desc}</div>
              <div className="mt-4 flex items-center gap-1 text-xs text-mist-400 group-hover:text-volt-400 transition-colors">
                Open module <ArrowRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick start */}
      {brands.length === 0 && (
        <div className="mt-8 card border-volt-500/30 bg-volt-500/5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-display font-semibold text-white mb-1">Get started</div>
              <div className="text-sm text-mist-400">Create your first brand profile to unlock all AI features</div>
            </div>
            <Link to="/brand" className="btn-primary flex items-center gap-2">
              Create Brand <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
