import { useState, useEffect } from 'react'
import { contentAPI, brandAPI } from '../lib/api'
import toast from 'react-hot-toast'
import { Sparkles, RefreshCw, Send, ChevronDown, ChevronUp } from 'lucide-react'
import Loader from '../components/Loader'
import CopyButton from '../components/CopyButton'

const SectionCard = ({ title, children, badge }) => {
  const [open, setOpen] = useState(true)
  return (
    <div className="card">
      <button onClick={() => setOpen(o => !o)} className="flex items-center justify-between w-full mb-3">
        <div className="flex items-center gap-2">
          <span className="font-display font-semibold text-white">{title}</span>
          {badge && <span className="badge-volt">{badge}</span>}
        </div>
        {open ? <ChevronUp size={16} className="text-mist-400" /> : <ChevronDown size={16} className="text-mist-400" />}
      </button>
      {open && <div className="space-y-3">{children}</div>}
    </div>
  )
}

const ContentItem = ({ label, content, onRegenerate, brandId, platform, contentType, topic }) => {
  const [text, setText] = useState(content)
  const [refineText, setRefineText] = useState('')
  const [refining, setRefining] = useState(false)
  const [showRefine, setShowRefine] = useState(false)

  const handleRefine = async () => {
    if (!refineText.trim()) return
    setRefining(true)
    try {
      const res = await contentAPI.refine({ content: text, instruction: refineText, brand_id: brandId })
      setText(res.data.refined_content)
      setRefineText('')
      setShowRefine(false)
      toast.success('Content refined!')
    } catch { toast.error('Refinement failed') }
    finally { setRefining(false) }
  }

  return (
    <div className="bg-ink-900 border border-ink-700 rounded-xl p-4">
      {label && <div className="text-xs font-medium text-mist-400 uppercase tracking-wider mb-2">{label}</div>}
      <p className="text-sm text-mist-200 leading-relaxed whitespace-pre-wrap">{text}</p>
      <div className="flex items-center gap-2 mt-3">
        <CopyButton text={text} />
        <button onClick={() => setShowRefine(s => !s)}
          className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-ink-600 text-mist-400 hover:text-white hover:border-mist-400 transition-all">
          <Send size={12} /> Refine
        </button>
      </div>
      {showRefine && (
        <div className="mt-3 flex gap-2">
          <input value={refineText} onChange={e => setRefineText(e.target.value)}
            placeholder="e.g. Make this more aggressive, shorten it..."
            className="input text-xs py-2 flex-1" />
          <button onClick={handleRefine} disabled={refining} className="btn-primary text-xs py-2 px-3 whitespace-nowrap">
            {refining ? '...' : 'Apply'}
          </button>
        </div>
      )}
    </div>
  )
}

export default function ContentHub() {
  const [brands, setBrands] = useState([])
  const [brandId, setBrandId] = useState('')
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    brandAPI.list().then(r => setBrands(r.data)).catch(() => {})
  }, [])

  const generate = async () => {
    if (!topic.trim()) return toast.error('Enter a campaign topic')
    setLoading(true)
    setResult(null)
    try {
      const res = await contentAPI.generate({ topic, brand_id: brandId ? parseInt(brandId) : null })
      setResult(res.data)
      toast.success('Content generated!')
    } catch (e) {
      toast.error('Generation failed. Check your API key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="section-title">AI Content Generation Hub</h1>
        <p className="section-subtitle">Generate multi-format marketing content from a single topic</p>
      </div>

      {/* Input panel */}
      <div className="card mb-6">
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="label">Active Brand</label>
            <select className="input" value={brandId} onChange={e => setBrandId(e.target.value)}>
              <option value="">None selected</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label">Campaign Topic / Brief</label>
            <div className="flex gap-2">
              <textarea className="textarea h-10 py-2 flex-1 resize-none" rows={1}
                placeholder="Describe your campaign topic, product, or key message..."
                value={topic} onChange={e => setTopic(e.target.value)} />
              <button onClick={generate} disabled={loading} className="btn-primary flex items-center gap-2 whitespace-nowrap h-10 px-4">
                <Sparkles size={14} />
                {loading ? 'Generating...' : 'Generate All'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {['LinkedIn Posts (3)', 'Instagram (2 variants)', 'Twitter/X (5)', 'Video Scripts', 'Email Newsletter', 'Blog Outline', 'Google Ad Copy', 'SEO Metadata'].map(f => (
            <span key={f} className="badge-mist">{f}</span>
          ))}
        </div>
      </div>

      {loading && <Loader text="AI is generating content across all formats..." />}

      {result && (
        <div className="space-y-4 animate-fade-up">
          {/* LinkedIn */}
          <SectionCard title="LinkedIn Posts" badge="3 variants">
            {result.linkedin_posts?.map((p, i) => (
              <ContentItem key={i} label={p.type?.replace(/_/g, ' ')} content={p.content} brandId={brandId} />
            ))}
          </SectionCard>

          {/* Instagram */}
          <SectionCard title="Instagram Captions" badge="2 variants">
            {result.instagram?.with_emojis && (
              <div>
                <div className="label mb-1">With emojis</div>
                <ContentItem content={result.instagram.with_emojis.caption} brandId={brandId} />
                <div className="flex flex-wrap gap-1 mt-2">
                  {result.instagram.with_emojis.hashtags?.map(h => (
                    <span key={h} className="badge-blue text-xs">{h}</span>
                  ))}
                </div>
              </div>
            )}
            {result.instagram?.without_emojis && (
              <div>
                <div className="label mb-1">Without emojis</div>
                <ContentItem content={result.instagram.without_emojis.caption} brandId={brandId} />
              </div>
            )}
          </SectionCard>

          {/* Twitter */}
          <SectionCard title="Twitter / X Posts" badge="5 angles">
            {result.twitter_posts?.map((p, i) => (
              <ContentItem key={i} label={p.angle} content={p.content} brandId={brandId} />
            ))}
          </SectionCard>

          {/* Video Scripts */}
          <SectionCard title="Video Scripts">
            {result.video_scripts?.thirty_sec && (
              <div className="bg-ink-900 border border-ink-700 rounded-xl p-4">
                <div className="badge-volt mb-3">30-Second Script</div>
                {['hook', 'body', 'cta'].map(part => (
                  <div key={part} className="mb-2">
                    <div className="text-xs uppercase tracking-wider text-mist-400 mb-1">{part}</div>
                    <p className="text-sm text-mist-200">{result.video_scripts.thirty_sec[part]}</p>
                  </div>
                ))}
                <CopyButton text={Object.values(result.video_scripts.thirty_sec).join('\n\n')} />
              </div>
            )}
            {result.video_scripts?.sixty_sec && (
              <div className="bg-ink-900 border border-ink-700 rounded-xl p-4">
                <div className="badge-blue mb-3">60-Second Script</div>
                {['hook', 'body', 'cta'].map(part => (
                  <div key={part} className="mb-2">
                    <div className="text-xs uppercase tracking-wider text-mist-400 mb-1">{part}</div>
                    <p className="text-sm text-mist-200">{result.video_scripts.sixty_sec[part]}</p>
                  </div>
                ))}
                <CopyButton text={Object.values(result.video_scripts.sixty_sec).join('\n\n')} />
              </div>
            )}
          </SectionCard>

          {/* Email */}
          <SectionCard title="Email Newsletter">
            {result.email_newsletter && (
              <div className="space-y-3">
                <div className="bg-ink-900 border border-ink-700 rounded-xl p-4">
                  <div className="label mb-1">Subject Line</div>
                  <p className="text-sm text-white font-medium">{result.email_newsletter.subject_line}</p>
                  <div className="flex gap-2 mt-2">
                    <CopyButton text={result.email_newsletter.subject_line} />
                  </div>
                </div>
                <ContentItem label="Body" content={result.email_newsletter.body} brandId={brandId} />
                <ContentItem label="CTA" content={result.email_newsletter.cta} brandId={brandId} />
              </div>
            )}
          </SectionCard>

          {/* Blog Outline */}
          <SectionCard title="Blog Post Outline">
            {result.blog_outline && (
              <div className="bg-ink-900 border border-ink-700 rounded-xl p-4 space-y-3">
                <div>
                  <div className="label mb-1">H1 Title</div>
                  <p className="text-white font-semibold">{result.blog_outline.h1}</p>
                </div>
                {result.blog_outline.sections?.map((s, i) => (
                  <div key={i} className="pl-4 border-l border-ink-600">
                    <div className="text-sm text-volt-400 font-medium mb-1">{s.h2}</div>
                    <ul className="text-xs text-mist-300 space-y-0.5 list-disc list-inside">
                      {s.key_points?.map((kp, j) => <li key={j}>{kp}</li>)}
                    </ul>
                    <div className="text-xs text-mist-400 mt-1">~{s.word_count} words</div>
                  </div>
                ))}
                <div className="text-xs text-mist-400">Total: ~{result.blog_outline.total_word_count} words</div>
              </div>
            )}
          </SectionCard>

          {/* Google Ads */}
          <SectionCard title="Google Ad Copy" badge="3 combos">
            {result.google_ads?.map((ad, i) => (
              <div key={i} className="bg-ink-900 border border-ink-700 rounded-xl p-4">
                <div className="text-blue-400 font-medium text-sm mb-1">{ad.headline}</div>
                <div className="text-xs text-mist-300">{ad.description}</div>
                <CopyButton text={`${ad.headline}\n${ad.description}`} className="mt-2" />
              </div>
            ))}
          </SectionCard>

          {/* SEO */}
          <SectionCard title="SEO Metadata">
            {result.seo_meta && (
              <div className="bg-ink-900 border border-ink-700 rounded-xl p-4 space-y-3">
                <div>
                  <div className="label mb-1">Meta Title</div>
                  <p className="text-blue-400 text-sm font-medium">{result.seo_meta.title}</p>
                </div>
                <div>
                  <div className="label mb-1">Meta Description</div>
                  <p className="text-mist-200 text-sm">{result.seo_meta.description}</p>
                </div>
                <CopyButton text={`Title: ${result.seo_meta.title}\nDescription: ${result.seo_meta.description}`} />
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {!result && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Sparkles size={40} className="text-ink-600 mb-4" />
          <div className="text-mist-400">Ready to generate content</div>
          <div className="text-sm text-mist-400/60 mt-1">Enter a topic above and click generate</div>
        </div>
      )}
    </div>
  )
}
