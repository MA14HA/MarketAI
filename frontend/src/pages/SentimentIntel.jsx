import { useState, useEffect } from 'react'
import { sentimentAPI, brandAPI } from '../lib/api'
import toast from 'react-hot-toast'
import { BarChart2, TrendingUp, TrendingDown, Minus, Lightbulb } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts'
import Loader from '../components/Loader'
import CopyButton from '../components/CopyButton'

const SAMPLE = `The product is amazing! Best purchase I've made this year.
Customer support was incredibly helpful and responsive.
Love the interface, super intuitive and easy to use.
Shipping was fast, arrived in 2 days.
A bit expensive compared to competitors but worth it.
The mobile app needs improvement, it crashes sometimes.
Quality is top notch, exactly as described.
Would definitely recommend to friends and family.
The checkout process was confusing and took too long.
Great product overall, minor issues with packaging.`

export default function SentimentIntel() {
  const [brands, setBrands] = useState([])
  const [form, setForm] = useState({ analysis_name: '', feedback_text: '', brand_id: '' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => { brandAPI.list().then(r => setBrands(r.data)).catch(() => {}) }, [])

  const analyze = async () => {
    if (!form.analysis_name || !form.feedback_text) return toast.error('Name and feedback are required')
    setLoading(true)
    setResult(null)
    try {
      const res = await sentimentAPI.analyze({ ...form, brand_id: form.brand_id ? parseInt(form.brand_id) : null })
      setResult(res.data)
      toast.success('Sentiment analysis complete!')
    } catch { toast.error('Analysis failed') }
    finally { setLoading(false) }
  }

  const pieData = result ? [
    { name: 'Positive', value: result.overall_sentiment?.positive_pct, color: '#c8ff00' },
    { name: 'Neutral', value: result.overall_sentiment?.neutral_pct, color: '#a0a0c0' },
    { name: 'Negative', value: result.overall_sentiment?.negative_pct, color: '#ef4444' },
  ] : []

  const wordData = result?.word_frequency?.slice(0, 8) || []

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="section-title">Audience & Sentiment Intelligence</h1>
        <p className="section-subtitle">Upload customer feedback and get AI-powered marketing insights</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Input */}
        <div className="card space-y-4">
          <h2 className="font-display font-semibold text-white">Upload Feedback</h2>
          <div>
            <label className="label">Analysis Name</label>
            <input className="input" placeholder="e.g. Q1 Customer Reviews"
              value={form.analysis_name} onChange={e => setForm(p => ({ ...p, analysis_name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Brand (optional)</label>
            <select className="input" value={form.brand_id} onChange={e => setForm(p => ({ ...p, brand_id: e.target.value }))}>
              <option value="">None</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Paste Reviews / Comments (one per line or CSV)</label>
            <textarea className="textarea h-52" placeholder="Paste customer reviews, survey responses, or social media comments..."
              value={form.feedback_text} onChange={e => setForm(p => ({ ...p, feedback_text: e.target.value }))} />
          </div>
          <button onClick={() => setForm(p => ({ ...p, feedback_text: SAMPLE }))} className="btn-ghost w-full text-xs">
            Load sample feedback
          </button>
          <button onClick={analyze} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            <BarChart2 size={14} />
            {loading ? 'Analyzing...' : 'Analyze Sentiment'}
          </button>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {loading && <Loader text="AI is analyzing audience sentiment..." />}

          {result && (
            <div className="space-y-4 animate-fade-up">
              {/* Sentiment overview */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-semibold text-white">Overall Sentiment</h3>
                  <div className="flex items-center gap-2">
                    {result.overall_sentiment?.trend === 'improving'
                      ? <TrendingUp size={16} className="text-volt-400" />
                      : result.overall_sentiment?.trend === 'declining'
                      ? <TrendingDown size={16} className="text-red-400" />
                      : <Minus size={16} className="text-mist-400" />}
                    <span className="font-mono font-bold text-2xl text-white">{result.overall_sentiment?.score}</span>
                    <span className="text-mist-400 text-sm">/100</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <ResponsiveContainer width={120} height={120}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value" strokeWidth={0}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 flex-1">
                    {pieData.map(d => (
                      <div key={d.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                          <span className="text-sm text-mist-300">{d.name}</span>
                        </div>
                        <span className="font-mono font-bold text-sm text-white">{d.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Themes */}
              <div className="grid grid-cols-2 gap-3">
                <div className="card">
                  <h3 className="font-display font-semibold text-volt-400 text-sm mb-3">✓ What They Love</h3>
                  <div className="space-y-2">
                    {result.positive_themes?.map((t, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-xs text-mist-400 mt-0.5 w-4">{i + 1}.</span>
                        <div>
                          <div className="text-xs text-white font-medium">{t.theme}</div>
                          <div className="text-xs text-mist-400 italic">"{t.example}"</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card">
                  <h3 className="font-display font-semibold text-red-400 text-sm mb-3">✗ Pain Points</h3>
                  <div className="space-y-2">
                    {result.negative_themes?.map((t, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-xs text-mist-400 mt-0.5 w-4">{i + 1}.</span>
                        <div>
                          <div className="text-xs text-white font-medium">{t.theme}</div>
                          <div className="text-xs text-mist-400 italic">"{t.example}"</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Campaign Angles */}
              <div className="card">
                <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2">
                  <Lightbulb size={16} className="text-volt-400" /> Suggested Campaign Angles
                </h3>
                <div className="space-y-2">
                  {result.campaign_angles?.map((a, i) => (
                    <div key={i} className="bg-ink-900 border border-ink-700 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-white">{a.angle}</span>
                        <span className="badge-blue text-xs">{a.suggested_platform}</span>
                      </div>
                      <p className="text-xs text-mist-400">{a.rationale}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Voice of Customer */}
              {result.voice_of_customer_summary && (
                <div className="card border-volt-500/20 bg-volt-500/5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display font-semibold text-volt-400 text-sm">Voice of Customer Summary</h3>
                    <CopyButton text={result.voice_of_customer_summary} />
                  </div>
                  <p className="text-sm text-mist-200 leading-relaxed italic">"{result.voice_of_customer_summary}"</p>
                </div>
              )}

              {/* Word frequency bar */}
              {wordData.length > 0 && (
                <div className="card">
                  <h3 className="font-display font-semibold text-white mb-4 text-sm">Word Frequency</h3>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={wordData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <XAxis dataKey="word" tick={{ fill: '#a0a0c0', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#a0a0c0', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#1a1a26', border: '1px solid #2e2e45', borderRadius: 8, color: '#e0e0ef', fontSize: 12 }} />
                      <Bar dataKey="count" fill="#c8ff00" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* High impact */}
              {result.high_impact_comments?.length > 0 && (
                <div className="card">
                  <h3 className="font-display font-semibold text-white mb-3 text-sm">High-Impact Comments</h3>
                  <div className="space-y-2">
                    {result.high_impact_comments.map((c, i) => (
                      <div key={i} className={`border rounded-lg p-3 text-xs
                        ${c.sentiment === 'positive' ? 'border-volt-500/20 bg-volt-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                        <p className="text-mist-200 mb-1">"{c.comment}"</p>
                        <p className="text-mist-400 italic">{c.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!result && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-center border border-dashed border-ink-600 rounded-2xl">
              <BarChart2 size={32} className="text-ink-600 mb-3" />
              <p className="text-mist-400 text-sm">Upload feedback to analyze</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
