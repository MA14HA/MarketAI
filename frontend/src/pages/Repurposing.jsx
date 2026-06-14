import { useState, useEffect } from 'react'
import { repurposeAPI, brandAPI } from '../lib/api'
import toast from 'react-hot-toast'
import { RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'
import Loader from '../components/Loader'
import CopyButton from '../components/CopyButton'

const ASSET_TYPES = [
  { value: 'blog_post', label: 'Blog Post' },
  { value: 'podcast_transcript', label: 'Podcast Transcript' },
  { value: 'webinar_transcript', label: 'Webinar Transcript' },
]

export default function Repurposing() {
  const [brands, setBrands] = useState([])
  const [form, setForm] = useState({ asset_name: '', asset_type: 'blog_post', content: '', brand_id: '' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => { brandAPI.list().then(r => setBrands(r.data)).catch(() => {}) }, [])

  const handle = async () => {
    if (!form.asset_name || !form.content) return toast.error('Asset name and content are required')
    setLoading(true)
    setResult(null)
    try {
      const res = await repurposeAPI.repurpose({ ...form, brand_id: form.brand_id ? parseInt(form.brand_id) : null })
      setResult(res.data)
      toast.success('Content repurposed!')
    } catch { toast.error('Repurposing failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="section-title">Content Repurposing Engine</h1>
        <p className="section-subtitle">Upload long-form content and extract maximum value across all formats</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Upload panel */}
        <div className="card space-y-4">
          <h2 className="font-display font-semibold text-white">Upload Asset</h2>

          <div>
            <label className="label">Asset Name</label>
            <input className="input" placeholder="e.g. Q1 Product Blog Post"
              value={form.asset_name} onChange={e => setForm(p => ({ ...p, asset_name: e.target.value }))} />
          </div>

          <div>
            <label className="label">Asset Type</label>
            <select className="input" value={form.asset_type} onChange={e => setForm(p => ({ ...p, asset_type: e.target.value }))}>
              {ASSET_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Brand (optional)</label>
            <select className="input" value={form.brand_id} onChange={e => setForm(p => ({ ...p, brand_id: e.target.value }))}>
              <option value="">None</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Content (paste text)</label>
            <textarea className="textarea h-56" placeholder="Paste your long-form content here..."
              value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} />
          </div>

          <button onClick={handle} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Repurposing...' : 'Repurpose Content'}
          </button>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {loading && <Loader text="AI is extracting value from your content..." />}

          {result && (
            <div className="space-y-4 animate-fade-up">
              {/* Key insights */}
              <div className="card">
                <h3 className="font-display font-semibold text-white mb-3">Key Insights</h3>
                <div className="space-y-2">
                  {result.key_insights?.map((ins, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm">
                      <span className="w-5 h-5 bg-volt-500/20 text-volt-400 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">{i + 1}</span>
                      <p className="text-mist-200">{ins}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quotable lines */}
              <div className="card">
                <h3 className="font-display font-semibold text-white mb-3">Quotable Lines</h3>
                <div className="space-y-2">
                  {result.quotable_lines?.map((q, i) => (
                    <div key={i} className="flex items-start gap-2 bg-ink-900 border border-ink-700 rounded-lg p-3">
                      <span className="text-volt-400 text-lg leading-none">"</span>
                      <p className="text-sm text-mist-200 flex-1">{q}</p>
                      <CopyButton text={`"${q}"`} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="card">
                <h3 className="font-display font-semibold text-white mb-3">Main Argument Summary</h3>
                <p className="text-sm text-mist-200 leading-relaxed">{result.main_argument_summary}</p>
              </div>

              {/* Coverage map */}
              {result.coverage_map && (
                <div className="card">
                  <h3 className="font-display font-semibold text-white mb-3">Content Coverage Map</h3>
                  <div className="space-y-3">
                    {result.coverage_map.map((section, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-mist-300 capitalize">{section.section}</span>
                          <span className="text-volt-400">{section.usage_percentage}% used</span>
                        </div>
                        <div className="h-2 bg-ink-700 rounded-full">
                          <div className="h-full bg-volt-500 rounded-full transition-all" style={{ width: `${section.usage_percentage}%` }} />
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {section.used_for?.map(f => <span key={f} className="badge-mist text-xs">{f}</span>)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Repurposed LinkedIn */}
              {result.repurposed_content?.linkedin_posts && (
                <div className="card">
                  <h3 className="font-display font-semibold text-white mb-3">LinkedIn Posts</h3>
                  <div className="space-y-2">
                    {result.repurposed_content.linkedin_posts.map((p, i) => (
                      <div key={i} className="content-box">
                        <div className="text-xs text-mist-400 uppercase tracking-wider mb-1">{p.type?.replace(/_/g, ' ')}</div>
                        <p className="whitespace-pre-wrap">{p.content}</p>
                        <CopyButton text={p.content} className="mt-2" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!result && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-center border border-dashed border-ink-600 rounded-2xl">
              <RefreshCw size={32} className="text-ink-600 mb-3" />
              <p className="text-mist-400 text-sm">Paste your content to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
