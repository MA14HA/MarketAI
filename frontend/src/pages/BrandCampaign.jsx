import { useState, useEffect } from 'react'
import { brandAPI } from '../lib/api'
import toast from 'react-hot-toast'
import { Save, Plus, CheckCircle, AlertTriangle, ChevronDown } from 'lucide-react'
import Loader from '../components/Loader'

const TONES = ['Professional', 'Witty', 'Warm', 'Bold', 'Minimalist', 'Playful', 'Authoritative']
const GOALS = ['Awareness', 'Lead Gen', 'Retention', 'Product Launch']
const PLATFORMS = ['LinkedIn', 'Instagram', 'Email', 'Google Ads', 'Twitter']

export default function BrandCampaign() {
  const [brands, setBrands] = useState([])
  const [selectedBrand, setSelectedBrand] = useState(null)
  const [loadingBrand, setLoadingBrand] = useState(false)
  const [loadingCampaign, setLoadingCampaign] = useState(false)
  const [validation, setValidation] = useState(null)

  const [brandForm, setBrandForm] = useState({
    name: '', industry: '', target_age: '', target_interests: '',
    target_pain_points: '', tones: [], keywords_include: '', keywords_avoid: ''
  })

  const [campaignForm, setCampaignForm] = useState({
    brand_id: '', name: '', goal: 'Awareness', duration: '', platforms: []
  })

  useEffect(() => {
    brandAPI.list().then(r => setBrands(r.data)).catch(() => {})
  }, [])

  const toggleTone = (t) => {
    setBrandForm(prev => ({
      ...prev,
      tones: prev.tones.includes(t)
        ? prev.tones.filter(x => x !== t)
        : prev.tones.length < 3 ? [...prev.tones, t] : prev.tones
    }))
  }

  const togglePlatform = (p) => {
    setCampaignForm(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p)
        ? prev.platforms.filter(x => x !== p)
        : [...prev.platforms, p]
    }))
  }

  const saveBrand = async () => {
    if (!brandForm.name) return toast.error('Brand name is required')
    setLoadingBrand(true)
    try {
      const res = await brandAPI.create(brandForm)
      toast.success('Brand profile saved!')
      const updated = await brandAPI.list()
      setBrands(updated.data)
      setBrandForm({ name: '', industry: '', target_age: '', target_interests: '', target_pain_points: '', tones: [], keywords_include: '', keywords_avoid: '' })
    } catch (e) {
      toast.error('Failed to save brand')
    } finally {
      setLoadingBrand(false)
    }
  }

  const createCampaign = async () => {
    if (!campaignForm.brand_id || !campaignForm.name) return toast.error('Select a brand and enter a campaign name')
    setLoadingCampaign(true)
    setValidation(null)
    try {
      const res = await brandAPI.createCampaign({ ...campaignForm, brand_id: parseInt(campaignForm.brand_id) })
      toast.success('Campaign created!')
      setValidation(res.data.ai_validation)
    } catch (e) {
      toast.error('Failed to create campaign')
    } finally {
      setLoadingCampaign(false)
    }
  }

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="section-title">Brand & Campaign Setup</h1>
        <p className="section-subtitle">Define your brand context — all AI outputs will respect these settings</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Brand Profile */}
        <div className="card space-y-5">
          <h2 className="font-display font-semibold text-white text-lg">Brand Profile</h2>

          <div>
            <label className="label">Brand Name</label>
            <input className="input" placeholder="e.g. Acme Corp" value={brandForm.name}
              onChange={e => setBrandForm(p => ({ ...p, name: e.target.value }))} />
          </div>

          <div>
            <label className="label">Industry</label>
            <input className="input" placeholder="e.g. SaaS, E-commerce" value={brandForm.industry}
              onChange={e => setBrandForm(p => ({ ...p, industry: e.target.value }))} />
          </div>

          <div>
            <label className="label">Target Audience</label>
            <div className="space-y-2">
              <input className="input" placeholder="Age range (e.g. 25-45)" value={brandForm.target_age}
                onChange={e => setBrandForm(p => ({ ...p, target_age: e.target.value }))} />
              <input className="input" placeholder="Interests (e.g. tech, productivity)" value={brandForm.target_interests}
                onChange={e => setBrandForm(p => ({ ...p, target_interests: e.target.value }))} />
              <input className="input" placeholder="Pain points" value={brandForm.target_pain_points}
                onChange={e => setBrandForm(p => ({ ...p, target_pain_points: e.target.value }))} />
            </div>
          </div>

          <div>
            <label className="label">Brand Tone (select up to 3)</label>
            <div className="flex flex-wrap gap-2">
              {TONES.map(t => (
                <button key={t} onClick={() => toggleTone(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-all duration-150
                    ${brandForm.tones.includes(t)
                      ? 'bg-volt-500/20 border-volt-500/50 text-volt-400'
                      : 'border-ink-600 text-mist-400 hover:border-mist-400'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Keywords to Include</label>
              <input className="input" placeholder="Comma-separated" value={brandForm.keywords_include}
                onChange={e => setBrandForm(p => ({ ...p, keywords_include: e.target.value }))} />
            </div>
            <div>
              <label className="label">Keywords to Avoid</label>
              <input className="input" placeholder="Comma-separated" value={brandForm.keywords_avoid}
                onChange={e => setBrandForm(p => ({ ...p, keywords_avoid: e.target.value }))} />
            </div>
          </div>

          <button onClick={saveBrand} disabled={loadingBrand} className="btn-primary w-full flex items-center justify-center gap-2">
            {loadingBrand ? 'Saving...' : <><Save size={14} /> Save Brand Profile</>}
          </button>
        </div>

        {/* Campaign Setup */}
        <div className="space-y-6">
          <div className="card space-y-5">
            <h2 className="font-display font-semibold text-white text-lg">Campaign Setup</h2>

            <div>
              <label className="label">Select Brand</label>
              <select className="input" value={campaignForm.brand_id}
                onChange={e => setCampaignForm(p => ({ ...p, brand_id: e.target.value }))}>
                <option value="">Choose a brand...</option>
                {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            <div>
              <label className="label">Campaign Name</label>
              <input className="input" placeholder="e.g. Q1 Product Launch" value={campaignForm.name}
                onChange={e => setCampaignForm(p => ({ ...p, name: e.target.value }))} />
            </div>

            <div>
              <label className="label">Campaign Goal</label>
              <div className="grid grid-cols-2 gap-2">
                {GOALS.map(g => (
                  <button key={g} onClick={() => setCampaignForm(p => ({ ...p, goal: g }))}
                    className={`py-2 rounded-xl text-sm border transition-all duration-150
                      ${campaignForm.goal === g
                        ? 'bg-volt-500/20 border-volt-500/50 text-volt-400'
                        : 'border-ink-600 text-mist-400 hover:border-mist-400'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Campaign Duration</label>
              <input className="input" placeholder="e.g. Jan 15 - Mar 15, 2025" value={campaignForm.duration}
                onChange={e => setCampaignForm(p => ({ ...p, duration: e.target.value }))} />
            </div>

            <div>
              <label className="label">Target Platforms</label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map(p => (
                  <button key={p} onClick={() => togglePlatform(p)}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition-all
                      ${campaignForm.platforms.includes(p)
                        ? 'bg-volt-500/20 border-volt-500/50 text-volt-400'
                        : 'border-ink-600 text-mist-400 hover:border-mist-400'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={createCampaign} disabled={loadingCampaign} className="btn-primary w-full flex items-center justify-center gap-2">
              {loadingCampaign ? <><span>AI Validating...</span></> : <><Plus size={14} /> Create Campaign</>}
            </button>
          </div>

          {/* AI Validation Result */}
          {loadingCampaign && <Loader text="AI is validating your campaign setup..." />}
          {validation && (
            <div className="card animate-fade-up space-y-4">
              <div className="flex items-center gap-2">
                {validation.valid
                  ? <CheckCircle size={16} className="text-volt-400" />
                  : <AlertTriangle size={16} className="text-orange-400" />}
                <span className="font-display font-semibold text-white">AI Validation</span>
                <span className={`ml-auto text-sm font-mono font-bold ${validation.overall_fit_score >= 70 ? 'text-volt-400' : 'text-orange-400'}`}>
                  {validation.overall_fit_score}/100
                </span>
              </div>
              {validation.warnings?.length > 0 && (
                <div>
                  <div className="text-xs text-mist-400 uppercase tracking-wider mb-2">Warnings</div>
                  {validation.warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-orange-300 mb-1">
                      <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" /> {w}
                    </div>
                  ))}
                </div>
              )}
              {validation.suggestions?.length > 0 && (
                <div>
                  <div className="text-xs text-mist-400 uppercase tracking-wider mb-2">Suggestions</div>
                  {validation.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-volt-300 mb-1">
                      <CheckCircle size={12} className="mt-0.5 flex-shrink-0" /> {s}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Existing brands */}
          {brands.length > 0 && (
            <div className="card">
              <h3 className="font-display font-semibold text-white text-sm mb-3">Saved Brands</h3>
              <div className="space-y-2">
                {brands.map(b => (
                  <div key={b.id} className="flex items-center justify-between py-2 border-b border-ink-700 last:border-0">
                    <div>
                      <div className="text-sm text-white font-medium">{b.name}</div>
                      <div className="text-xs text-mist-400">{b.industry}</div>
                    </div>
                    <div className="flex gap-1">
                      {(b.tones || []).map(t => (
                        <span key={t} className="badge-volt text-xs">{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
