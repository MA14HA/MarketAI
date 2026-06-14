import { useState, useEffect } from 'react'
import { calendarAPI, brandAPI } from '../lib/api'
import toast from 'react-hot-toast'
import { CalendarDays, Download, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react'
import Loader from '../components/Loader'

const PLATFORMS = ['All', 'LinkedIn', 'Instagram', 'Email', 'Google Ads', 'Twitter']
const STATUS_COLORS = {
  Draft: 'bg-mist-400/10 text-mist-400 border-mist-400/20',
  Ready: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Scheduled: 'bg-volt-500/10 text-volt-400 border-volt-500/20',
  Published: 'bg-green-500/10 text-green-400 border-green-500/20',
}
const PLATFORM_COLORS = {
  LinkedIn: 'bg-blue-600',
  Instagram: 'bg-pink-500',
  Email: 'bg-orange-500',
  Twitter: 'bg-sky-500',
  'Google Ads': 'bg-green-500',
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}
function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}

export default function ContentCalendar() {
  const [brands, setBrands] = useState([])
  const [brandId, setBrandId] = useState('')
  const [calendarItems, setCalendarItems] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(false)
  const [aiSchedule, setAiSchedule] = useState(null)
  const [loadingAI, setLoadingAI] = useState(false)

  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']

  useEffect(() => {
    brandAPI.list().then(r => setBrands(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    calendarAPI.get(brandId ? { brand_id: parseInt(brandId) } : {})
      .then(r => setCalendarItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [brandId])

  const getItemsForDay = (day) => {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return calendarItems.filter(item => {
      if (!item.scheduled_date) return false
      if (filter !== 'All' && item.platform !== filter) return false
      return item.scheduled_date.startsWith(dateStr)
    })
  }

  const exportCSV = async () => {
    try {
      const res = await calendarAPI.export(brandId || null)
      const blob = new Blob([res.data.csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'content_calendar.csv'; a.click()
      toast.success('Calendar exported!')
    } catch { toast.error('Export failed') }
  }

  const fetchAISuggestions = async () => {
    setLoadingAI(true)
    try {
      const start = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`
      const end = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${getDaysInMonth(viewYear, viewMonth)}`
      const res = await calendarAPI.aiSchedule({
        brand_id: brandId ? parseInt(brandId) : 1,
        campaign_id: 1,
        start_date: start,
        end_date: end,
        platforms: filter === 'All' ? ['LinkedIn', 'Instagram', 'Twitter', 'Email'] : [filter]
      })
      setAiSchedule(res.data)
      toast.success('AI schedule suggestions ready!')
    } catch { toast.error('Failed to get AI suggestions') }
    finally { setLoadingAI(false) }
  }

  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth)
  const cells = Array(firstDay).fill(null).concat(Array.from({ length: daysInMonth }, (_, i) => i + 1))
  while (cells.length % 7 !== 0) cells.push(null)

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="section-title">Content Calendar</h1>
          <p className="section-subtitle">Plan and schedule your content across platforms</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchAISuggestions} disabled={loadingAI} className="btn-ghost flex items-center gap-2">
            <Sparkles size={14} className={loadingAI ? 'animate-spin' : ''} />
            {loadingAI ? 'Loading...' : 'AI Schedule Tips'}
          </button>
          <button onClick={exportCSV} className="btn-ghost flex items-center gap-2">
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="card mb-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <label className="label">Brand</label>
            <select className="input w-40" value={brandId} onChange={e => setBrandId(e.target.value)}>
              <option value="">All brands</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Platform Filter</label>
            <div className="flex gap-1.5">
              {PLATFORMS.map(p => (
                <button key={p} onClick={() => setFilter(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-all
                    ${filter === p ? 'bg-volt-500/20 border-volt-500/50 text-volt-400' : 'border-ink-600 text-mist-400 hover:border-mist-400'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* AI suggestions */}
      {aiSchedule && (
        <div className="card mb-4 border-volt-500/20 bg-volt-500/5 animate-fade-up">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} className="text-volt-400" />
            <span className="font-display font-semibold text-volt-400 text-sm">AI Scheduling Recommendations</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-3">
            {aiSchedule.schedule_suggestions?.map((s, i) => (
              <div key={i} className="bg-ink-900 border border-ink-700 rounded-lg p-3">
                <div className="font-medium text-white text-xs mb-1">{s.platform}</div>
                <div className="text-xs text-mist-400">{s.frequency} • {s.best_times?.join(', ')}</div>
                <div className="text-xs text-mist-300 mt-1 italic">{s.rationale}</div>
              </div>
            ))}
          </div>
          {aiSchedule.content_gaps_warning && (
            <p className="text-xs text-orange-300 border-t border-ink-700 pt-2">{aiSchedule.content_gaps_warning}</p>
          )}
        </div>
      )}

      {/* Calendar */}
      <div className="card">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="btn-ghost p-2"><ChevronLeft size={16} /></button>
          <h2 className="font-display font-bold text-white text-lg">{monthNames[viewMonth]} {viewYear}</h2>
          <button onClick={nextMonth} className="btn-ghost p-2"><ChevronRight size={16} /></button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-center text-xs font-medium text-mist-400 py-2">{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 gap-px bg-ink-700 rounded-xl overflow-hidden">
          {cells.map((day, idx) => {
            const isToday = day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear()
            const items = day ? getItemsForDay(day) : []
            const isPast = day && new Date(viewYear, viewMonth, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate())
            return (
              <div key={idx}
                className={`min-h-24 p-2 ${day ? 'bg-ink-800 hover:bg-ink-700' : 'bg-ink-900'} transition-colors`}>
                {day && (
                  <>
                    <div className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full
                      ${isToday ? 'bg-volt-500 text-ink-950 font-bold' : isPast ? 'text-mist-400/50' : 'text-mist-300'}`}>
                      {day}
                    </div>
                    <div className="space-y-1">
                      {items.slice(0, 3).map((item, i) => (
                        <div key={i} className={`text-xs px-1.5 py-0.5 rounded text-white truncate
                          ${PLATFORM_COLORS[item.platform] || 'bg-ink-600'}`}>
                          {item.platform}: {item.content_type || item.topic?.slice(0, 15) || 'Content'}
                        </div>
                      ))}
                      {items.length > 3 && (
                        <div className="text-xs text-mist-400">+{items.length - 3} more</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 flex-wrap">
        {Object.entries(PLATFORM_COLORS).map(([p, c]) => (
          <div key={p} className="flex items-center gap-1.5 text-xs text-mist-400">
            <div className={`w-2.5 h-2.5 rounded ${c}`} /> {p}
          </div>
        ))}
      </div>

      {calendarItems.length === 0 && !loading && (
        <div className="mt-4 p-4 border border-dashed border-ink-600 rounded-xl text-center">
          <CalendarDays size={24} className="text-ink-600 mx-auto mb-2" />
          <p className="text-mist-400 text-sm">No scheduled content yet. Generate content and save it to see it here.</p>
        </div>
      )}
    </div>
  )
}
