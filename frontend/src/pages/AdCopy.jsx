import { useState, useEffect } from 'react'
import { adcopyAPI, brandAPI } from '../lib/api'
import toast from 'react-hot-toast'
import { Target, Trophy, X, FlaskConical, Download } from 'lucide-react'
import Loader from '../components/Loader'
import CopyButton from '../components/CopyButton'

const PLATFORMS = ['LinkedIn', 'Instagram', 'Twitter', 'Google Ads', 'Facebook', 'Email']
const PSYCHOLOGY_COLORS = {
  Emotional: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  Logical: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Urgency: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Social Proof': 'bg-green-500/10 text-green-400 border-green-500/20',
  Curiosity: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

const STATUS_ICONS = {
  Testing: <FlaskConical size={12} />,
  Winner: <Trophy size={12} />,
  Rejected: <X size={12} />,
}

export default function AdCopy() {
  const [brands, setBrands] = useState([])
  const [form, setForm] = useState({ product: '', audience: '', platform: 'LinkedIn', goal: '', brand_id: '' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [statuses, setStatuses] = useState({})

  useEffect(() => { brandAPI.list().then(r => setBrands(r.data)).catch(() => {}) }, [])

  const generate = async () => {
    if (!form.product || !form.audience) return toast.error('Product and audience are required')
    setLoading(true)
    setResult(null)
    try {
      const res = await adcopyAPI.generate({ ...form, brand_id: form.brand_id ? parseInt(form.brand_id) : null })
      setResult(res.data)
      const initStatuses = {}
      res.data.variants?.forEach(v => { initStatuses[v.id] = 'Testing' })
      setStatuses(initStatuses)
      toast.success('5 ad variants generated!')
    } catch { toast.error('Generation failed') }
    finally { setLoading(false) }
  }

  const setStatus = (id, status) => {
    setStatuses(p => ({ ...p, [id]: status }))
  }

  const exportCSV = () => {
    if (!result) return
    const headers = 'ID,Headline,Description,Psychology,Score,Status'
    const rows = result.variants.map(v =>
      `${v.id},"${v.headline}","${v.description}",${v.psychology},${v.ai_score},${statuses[v.id] || 'Testing'}`
    )
    const csv = [headers, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'ad_variants.csv'; a.click()
  }

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="section-title">Ad Copy & A/B Testing</h1>
        <p className="section-subtitle">Generate, compare, and test ad variants across platforms</p>
      </div>

      {/* Input */}
      <div className="card mb-6">
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div>
            <label className="label">Product / Service</label>
            <input className="input" placeholder="e.g. AI Writing Tool"
              value={form.product} onChange={e => setForm(p => ({ ...p, product: e.target.value }))} />
          </div>
          <div>
            <label className="label">Target Audience</label>
            <input className="input" placeholder="e.g. Marketing managers"
              value={form.audience} onChange={e => setForm(p => ({ ...p, audience: e.target.value }))} />
          </div>
          <div>
            <label className="label">Platform</label>
            <select className="input" value={form.platform} onChange={e => setForm(p => ({ ...p, platform: e.target.value }))}>
              {PLATFORMS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Goal</label>
            <input className="input" placeholder="e.g. Drive signups"
              value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="label">Brand (optional)</label>
            <select className="input" value={form.brand_id} onChange={e => setForm(p => ({ ...p, brand_id: e.target.value }))}>
              <option value="">None</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <button onClick={generate} disabled={loading} className="btn-primary flex items-center gap-2 self-end h-10 px-5">
            <Target size={14} />
            {loading ? 'Generating...' : 'Generate 5 Variants'}
          </button>
          {result && (
            <button onClick={exportCSV} className="btn-ghost flex items-center gap-2 self-end h-10">
              <Download size={14} /> Export CSV
            </button>
          )}
        </div>
      </div>

      {loading && <Loader text="AI is crafting 5 ad variants with different psychological approaches..." />}

      {result && (
        <div className="animate-fade-up space-y-4">
          {/* AI Recommendation */}
          {result.top_recommendation && (
            <div className="card border-volt-500/30 bg-volt-500/5">
              <div className="flex items-center gap-2 mb-1">
                <Trophy size={16} className="text-volt-400" />
                <span className="font-display font-semibold text-volt-400">AI Recommendation</span>
                <span className="badge-volt ml-auto">Variant #{result.top_recommendation.variant_id}</span>
              </div>
              <p className="text-sm text-mist-200">{result.top_recommendation.reasoning}</p>
              {result.platform_insights && (
                <p className="text-xs text-mist-400 mt-2 border-t border-ink-700 pt-2">{result.platform_insights}</p>
              )}
            </div>
          )}

          {/* Variants grid */}
          <div className="grid grid-cols-1 gap-4">
            {result.variants?.map(v => (
              <div key={v.id}
                className={`card transition-all ${statuses[v.id] === 'Winner' ? 'border-volt-500/50 bg-volt-500/5' : statuses[v.id] === 'Rejected' ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-mist-400">#{v.id}</span>
                    <span className={`badge border ${PSYCHOLOGY_COLORS[v.psychology] || 'badge-mist'}`}>
                      {v.psychology}
                    </span>
                    {result.top_recommendation?.variant_id === v.id && (
                      <span className="badge-volt"><Trophy size={10} /> Top Pick</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-mist-400 mr-1">Score:</span>
                    <span className={`font-mono font-bold text-sm ${v.ai_score >= 80 ? 'text-volt-400' : v.ai_score >= 60 ? 'text-orange-400' : 'text-red-400'}`}>
                      {v.ai_score}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="label mb-1">Headline</div>
                  <p className="text-white font-semibold">{v.headline}</p>
                </div>
                <div className="mb-3">
                  <div className="label mb-1">Description</div>
                  <p className="text-sm text-mist-200">{v.description}</p>
                </div>
                <div className="text-xs text-mist-400 italic mb-4">{v.reasoning}</div>

                <div className="flex items-center gap-2">
                  <CopyButton text={`${v.headline}\n${v.description}`} />
                  {['Testing', 'Winner', 'Rejected'].map(s => (
                    <button key={s} onClick={() => setStatus(v.id, s)}
                      className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-all
                        ${statuses[v.id] === s
                          ? s === 'Winner' ? 'bg-volt-500/20 border-volt-500/40 text-volt-400'
                            : s === 'Rejected' ? 'bg-red-500/20 border-red-500/40 text-red-400'
                            : 'bg-blue-500/20 border-blue-500/40 text-blue-400'
                          : 'border-ink-600 text-mist-400 hover:border-mist-400'}`}>
                      {STATUS_ICONS[s]} {s}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Target size={40} className="text-ink-600 mb-4" />
          <div className="text-mist-400">Generate ad variants to compare</div>
          <div className="text-sm text-mist-400/60 mt-1">Fill in the fields above and let AI create variants for A/B testing</div>
        </div>
      )}
    </div>
  )
}
