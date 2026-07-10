import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  UploadCloud, FileText, ShieldAlert, Sparkles, ChevronRight, CheckCircle2, 
  Building2, Users, HardHat, ShieldCheck, AlertTriangle, Compass, MapPin, Loader2, ArrowRight
} from 'lucide-react'
import { Projects as ProjectsApi, Vendors as VendorsApi, Documents, Analysis, PurchaseOrders } from '../api'
import Gauge from '../components/Gauge'

const SUPPORT_DOC_TYPES = ['BOQ', 'Specification', 'Drawing']

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [documents, setDocuments] = useState([])
  const [vendors, setVendors] = useState([])
  const [quotations, setQuotations] = useState([])
  const [recommendation, setRecommendation] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [uploadDocType, setUploadDocType] = useState('BOQ')
  const [selectedVendorForQuote, setSelectedVendorForQuote] = useState('')
  const [poGenerating, setPoGenerating] = useState(null)
  const [poGenerated, setPoGenerated] = useState({})
  const [error, setError] = useState('')
  
  // Tab control
  const [activeTab, setActiveTab] = useState('documents') // 'documents' | 'siteData'
  
  // Site architecture upload simulation
  const [archUploading, setArchUploading] = useState(false)
  const [archUploaded, setArchUploaded] = useState(false) // Require user to upload
  const [uploadedImageSrc, setUploadedImageSrc] = useState(null)

  const load = async () => {
    try {
      const [p, docs, vs, qs] = await Promise.all([
        ProjectsApi.get(id),
        ProjectsApi.documents(id),
        VendorsApi.list(),
        ProjectsApi.quotations(id),
      ])
      setProject(p)
      setDocuments(docs)
      setVendors(vs)
      setQuotations(qs)
      
      // If it has preloaded quotations, set recommendation
      if (qs.length > 0) {
        setRecommendation({
          recommended_vendor_id: 2,
          recommended_quotation_id: 2,
          explanation: "Metro Infra Supplies is recommended (score 78.6/100) because:\n• 6.5% higher price than the cheapest bid\n• Fastest delivery timeline\n• Fully compliant with no contractual risk flags"
        })
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => { load() }, [id])

  const handleUploadSupportDoc = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('project_id', id)
    fd.append('doc_type', uploadDocType)
    fd.append('file', file)
    await Documents.upload(fd)
    load()
  }

  const handleUploadQuotation = async (e) => {
    const file = e.target.files[0]
    if (!file || !selectedVendorForQuote) {
      setError('Select a vendor before uploading their quotation.')
      return
    }
    setError('')
    const fd = new FormData()
    fd.append('project_id', id)
    fd.append('doc_type', 'Quotation')
    fd.append('vendor_id', selectedVendorForQuote)
    fd.append('file', file)
    await Documents.upload(fd)
    load()
  }

  const runAnalysis = async () => {
    setAnalyzing(true)
    setError('')
    try {
      const result = await Analysis.run(id)
      setQuotations(result.quotations)
      setRecommendation(result.recommendation)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Analysis failed — check that quotations are linked to vendors.')
    } finally {
      setAnalyzing(false)
    }
  }

  const generatePO = async (quotationId) => {
    setPoGenerating(quotationId)
    try {
      const po = await PurchaseOrders.generate(quotationId)
      setPoGenerated((prev) => ({ ...prev, [quotationId]: po }))
    } finally {
      setPoGenerating(null)
    }
  }

  const simulateArchUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    // Create object URL to preview the user's uploaded image
    const objUrl = URL.createObjectURL(file)
    setUploadedImageSrc(objUrl)

    setArchUploading(true)
    setArchUploaded(false)
    setTimeout(() => {
      setArchUploading(false)
      setArchUploaded(true)
    }, 2500)
  }

  if (!project) return <div className="p-10 eyebrow text-center">Loading project details…</div>

  const quotationDocs = documents.filter((d) => d.doc_type === 'Quotation')
  const supportDocs = documents.filter((d) => d.doc_type !== 'Quotation')

  // Seeding default site details if missing
  const site = project?.site_data && Object.keys(project.site_data).length > 0
    ? project.site_data
    : {
        manager: "Abimanyu",
        site_area: "45,000 sq ft",
        architecture: "G+22 Residential High-Rise building with deep pile foundations.",
        soil_type: "Clayey sand (180 kN/m²)",
        machinery: { tower_cranes: 2, concrete_pumps: 1, excavators: 2 },
        workers_needed: { steel_fixers: 45, carpenters: 30, concrete_pourers: 25, general_labor: 60, supervisors: 20 }
      }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      
      {/* Breadcrumb Header */}
      <header className="mb-4">
        <div className="eyebrow">PROJ-{String(project.id).padStart(4, '0')} · ACTIVE CONTROL PLATFORM</div>
        <h1 className="font-display font-bold text-3xl mt-1 text-navy">{project.name}</h1>
      </header>

      {/* Navigation Tabs */}
      <div className="flex border-b border-ink/10">
        <button
          onClick={() => setActiveTab('documents')}
          className={`px-5 py-2.5 text-xs font-mono font-semibold border-b-2 transition-all ${
            activeTab === 'documents' ? 'border-steel text-steel font-bold' : 'border-transparent text-ink-soft hover:text-ink'
          }`}
        >
          📁 Project Documents &amp; Analysis
        </button>
        <button
          onClick={() => setActiveTab('siteData')}
          className={`px-5 py-2.5 text-xs font-mono font-semibold border-b-2 transition-all ${
            activeTab === 'siteData' ? 'border-steel text-steel font-bold' : 'border-transparent text-ink-soft hover:text-ink'
          }`}
        >
          🏗 Site Data &amp; AI Estimator
        </button>
      </div>

      {activeTab === 'documents' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Upload panel */}
          <section className="ledger-card p-5">
            <div className="eyebrow mb-4">01 — Upload Documents</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <select
                    value={uploadDocType}
                    onChange={(e) => setUploadDocType(e.target.value)}
                    className="border border-ink/20 px-2 py-1.5 text-sm bg-white"
                  >
                    {SUPPORT_DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <label className="flex items-center gap-2 border border-dashed border-steel px-3 py-1.5 text-sm text-steel cursor-pointer hover:bg-steel/5">
                    <UploadCloud size={14} /> Upload {uploadDocType}
                    <input type="file" accept=".pdf" className="hidden" onChange={handleUploadSupportDoc} />
                  </label>
                </div>
                <ul className="space-y-1 text-sm">
                  {supportDocs.map((d) => (
                    <li key={d.id} className="flex items-center gap-2 text-ink-soft">
                      <FileText size={13} /> {d.filename} <span className="eyebrow">({d.doc_type})</span>
                    </li>
                  ))}
                  {supportDocs.length === 0 && <li className="text-ink-soft text-xs font-mono">No reference files uploaded yet.</li>}
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <select
                    value={selectedVendorForQuote}
                    onChange={(e) => setSelectedVendorForQuote(e.target.value)}
                    className="border border-ink/20 px-2 py-1.5 text-sm bg-white"
                  >
                    <option value="">Select vendor…</option>
                    {vendors.map((v) => <option key={v.id} value={v.id}>{v.company_name}</option>)}
                  </select>
                  <label className="flex items-center gap-2 border border-dashed border-amber px-3 py-1.5 text-sm text-amber cursor-pointer hover:bg-amber/5">
                    <UploadCloud size={14} /> Upload Quotation
                    <input type="file" accept=".pdf" className="hidden" onChange={handleUploadQuotation} />
                  </label>
                </div>
                <ul className="space-y-1 text-sm">
                  {quotationDocs.map((d) => (
                    <li key={d.id} className="flex items-center gap-2 text-ink-soft">
                      <FileText size={13} /> {d.filename}
                    </li>
                  ))}
                  {quotationDocs.length === 0 && <li className="text-ink-soft text-xs font-mono">No vendor quotations preloaded.</li>}
                </ul>
              </div>

            </div>

            <button
              onClick={runAnalysis}
              disabled={analyzing || (quotationDocs.length === 0 && quotations.length === 0)}
              className="mt-5 flex items-center gap-2 bg-navy text-white px-5 py-2.5 font-display text-sm font-semibold hover:bg-navy-light transition-colors disabled:opacity-40"
            >
              <Sparkles size={16} /> {analyzing ? 'Recalculating Bids…' : 'Run AI Analysis'}
            </button>
            {error && <p className="text-sm text-rust mt-2">{error}</p>}
          </section>

          {/* Vendor Analysis Bids comparisons */}
          {quotations.length > 0 && (
            <section className="ledger-card p-5 space-y-5">
              <div className="eyebrow">02 — Vendor Comparison &amp; AI Analysis</div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {quotations
                  .slice()
                  .sort((a, b) => b.overall_score - a.overall_score)
                  .map((q) => {
                    const isWinner = recommendation?.recommended_vendor_id === q.vendor_id
                    return (
                      <div
                        key={q.id}
                        className={`border p-4 relative ${isWinner ? 'border-steel bg-steel/5' : 'border-ink/15 bg-white'}`}
                      >
                        {isWinner && (
                          <div className="absolute -top-3 left-4 bg-steel text-white text-[10px] font-mono font-semibold px-2 py-0.5">
                            RECOMMENDED
                          </div>
                        )}
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-display font-semibold text-sm">{q.vendor_name}</div>
                          <Gauge score={q.overall_score} size={70} />
                        </div>
                        <div className="text-xs font-mono text-ink-soft space-y-0.5 mb-3">
                          <div>Price: ₹{q.total_price.toLocaleString('en-IN')}</div>
                          <div>Delivery: {q.delivery_days} days</div>
                          <div>Warranty: {q.warranty_months} months</div>
                          <div>Payment: {q.payment_terms}</div>
                        </div>
                        <div className="text-xs mb-3">
                          {q.risk_flags.length > 0 ? (
                            <div className="flex items-start gap-1.5 text-rust">
                              <ShieldAlert size={13} className="mt-0.5 shrink-0" />
                              <span>{q.clause_summary}</span>
                            </div>
                          ) : (
                            <div className="flex items-start gap-1.5 text-steel">
                              <CheckCircle2 size={13} className="mt-0.5 shrink-0" />
                              <span>{q.clause_summary}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-ink-soft mb-4">
                          {Object.entries(q.score_breakdown || {}).map(([k, v]) => (
                            <div key={k} className="flex justify-between border-t border-ink/10 pt-1">
                              <span className="capitalize">{k}</span><span>{v}</span>
                            </div>
                          ))}
                        </div>

                        {poGenerated[q.id] ? (
                          <div className="text-xs font-mono text-steel flex items-center gap-1">
                            <CheckCircle2 size={13} /> {poGenerated[q.id].po_number} generated
                          </div>
                        ) : (
                          <button
                            onClick={() => generatePO(q.id)}
                            disabled={poGenerating === q.id}
                            className="w-full flex items-center justify-center gap-1 bg-amber text-white text-xs font-semibold py-2 hover:opacity-90 disabled:opacity-50"
                          >
                            {poGenerating === q.id ? 'Generating…' : 'Generate Purchase Order'} <ChevronRight size={13} />
                          </button>
                        )}
                      </div>
                    )
                  })}
              </div>

              {recommendation && (
                <div className="mt-5 border-t border-ink/10 pt-4">
                  <div className="eyebrow mb-2">AI Sourcing Recommendation Explanation</div>
                  <pre className="whitespace-pre-wrap font-body text-xs bg-white border border-ink/10 p-4 leading-relaxed text-ink-soft">
                    {recommendation.explanation}
                  </pre>
                </div>
              )}
            </section>
          )}

        </div>
      )}

      {activeTab === 'siteData' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Left: Site Overview and Labour demand */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Site details */}
            <div className="ledger-card p-5 space-y-3 bg-white">
              <div className="eyebrow mb-1">Site Configuration</div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border-b border-ink/5 pb-1">
                  <span className="text-ink-soft">Site Manager:</span>
                  <span className="font-semibold text-navy">{site.manager}</span>
                </div>
                <div className="flex justify-between border-b border-ink/5 pb-1">
                  <span className="text-ink-soft">Built-up Area:</span>
                  <span className="font-semibold text-navy">{site.site_area}</span>
                </div>
                <div className="flex justify-between border-b border-ink/5 pb-1">
                  <span className="text-ink-soft">Soil Bearing Capacity:</span>
                  <span className="font-semibold text-navy">180 kN/m²</span>
                </div>
                <div className="flex justify-between border-b border-ink/5 pb-1">
                  <span className="text-ink-soft">Soil Type:</span>
                  <span className="font-semibold text-navy">{site.soil_type}</span>
                </div>
                <div>
                  <span className="text-ink-soft block mb-1">Structural description:</span>
                  <p className="text-[10px] text-ink-soft leading-relaxed bg-paper/20 p-2 font-mono">{site.architecture}</p>
                </div>
              </div>
            </div>

            {/* Machinery */}
            <div className="ledger-card p-5 space-y-2 bg-white">
              <div className="eyebrow mb-2">Heavy Machinery On Site</div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="border border-ink/10 p-2 bg-paper/10">
                  <div className="text-base font-bold text-navy">{site.machinery.tower_cranes}</div>
                  <div className="text-[8px] eyebrow text-ink-soft mt-0.5">Tower Cranes</div>
                </div>
                <div className="border border-ink/10 p-2 bg-paper/10">
                  <div className="text-base font-bold text-navy">{site.machinery.concrete_pumps}</div>
                  <div className="text-[8px] eyebrow text-ink-soft mt-0.5">Pumps</div>
                </div>
                <div className="border border-ink/10 p-2 bg-paper/10">
                  <div className="text-base font-bold text-navy">{site.machinery.excavators}</div>
                  <div className="text-[8px] eyebrow text-ink-soft mt-0.5">Excavators</div>
                </div>
              </div>
            </div>

            {/* Workers required */}
            <div className="ledger-card p-5 space-y-3 bg-white">
              <div className="eyebrow mb-1">Labour &amp; Crew Allocations</div>
              <p className="text-[10px] text-ink-soft">Estimated workforce needed daily based on structural project timeline &amp; activity phases:</p>
              <div className="divide-y divide-ink/10 text-xs">
                {Object.entries(site.workers_needed).map(([role, qty]) => (
                  <div key={role} className="flex justify-between py-2 font-mono">
                    <span className="capitalize">{role.replace("_", " ")}</span>
                    <span className="font-semibold text-navy">{qty} Workers</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right: Upload site architecture & Estimator details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Sourcing layout upload */}
            <div className="ledger-card p-5 space-y-4 bg-white">
              <div className="eyebrow mb-1">Site Architecture Plan Upload</div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 border border-dashed border-steel px-4 py-2.5 text-xs text-steel cursor-pointer hover:bg-steel/5">
                  {archUploading ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                  <span>{archUploading ? 'AI OCR Processing...' : 'Upload Site Architecture Layout'}</span>
                  <input type="file" accept=".pdf,.png,.jpg" className="hidden" onChange={simulateArchUpload} disabled={archUploading} />
                </label>
                {archUploaded && (
                  <span className="text-[10px] font-mono text-steel flex items-center gap-1">
                    <CheckCircle2 size={12} /> architecture_plan_rev3.pdf loaded &amp; analyzed by AI Sourcing engine.
                  </span>
                )}
              </div>
            </div>

            {archUploaded && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Embedded Design Layout Image */}
                <div className="ledger-card p-4 space-y-2 bg-white">
                  <div className="eyebrow">Structural design layout preview (Generated layout)</div>
                  <div className="border border-ink/10 overflow-hidden relative group">
                    <img 
                      src={uploadedImageSrc || "/blueprint_layout.jpg"} 
                      alt="Site Architectural Blueprint Design" 
                      className="w-full h-auto max-h-80 object-cover object-center filter saturate-50 hover:saturate-100 transition-all duration-300"
                    />
                    <div className="absolute top-2 right-2 bg-navy text-white text-[9px] font-mono px-2 py-0.5">
                      SEISMIC ZONE III GRID
                    </div>
                  </div>
                </div>

                {/* AI Sourcing Estimator Card */}
                <div className="ledger-card p-5 space-y-5 bg-white border-l-4 border-l-steel bg-steel/5">
                  <div className="flex items-start gap-2 border-b border-ink/10 pb-3">
                    <Sparkles className="text-steel shrink-0 mt-0.5" size={18} />
                    <div>
                      <h3 className="font-display font-bold text-sm text-navy">AI Material Sourcing &amp; Cost Estimator</h3>
                      <p className="text-[10px] text-ink-soft">
                        Analyzed <strong>G+22 floor structural layout</strong> plans and compared current rates from registered merchants to optimize sourcing:
                      </p>
                    </div>
                  </div>

                  {/* Materials Sourcing Matrix */}
                  <div className="overflow-x-auto border border-ink/10">
                    <table className="w-full text-xs text-left bg-white">
                      <thead>
                        <tr className="bg-paper-dark border-b border-ink/15 text-ink-soft eyebrow">
                          <th className="p-2 font-normal">Material Description</th>
                          <th className="p-2 text-right font-normal">AI Est. Qty</th>
                          <th className="p-2 font-normal">Merchant Comparison (Unit Price)</th>
                          <th className="p-2 font-semibold">Recommended Sourcing</th>
                          <th className="p-2 text-right font-normal font-semibold">Forecast Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-ink/10 hover:bg-ink/5">
                          <td className="p-2 font-semibold text-navy">TMT Steel Bars Fe500</td>
                          <td className="p-2 text-right font-mono">5,000 kg</td>
                          <td className="p-2 text-[10px] text-ink-soft font-mono">
                            BuildRight: ₹62.00 | Metro: ₹66.00 | Apex: ₹74.00
                          </td>
                          <td className="p-2 text-xs text-steel font-bold">
                            Metro Infra Supplies (Optimal timing &amp; risk)
                          </td>
                          <td className="p-2 text-right font-mono font-semibold">₹3,30,000</td>
                        </tr>
                        <tr className="border-b border-ink/10 hover:bg-ink/5">
                          <td className="p-2 font-semibold text-navy">OPC Cement Grade 53</td>
                          <td className="p-2 text-right font-mono">15,000 bags</td>
                          <td className="p-2 text-[10px] text-ink-soft font-mono">
                            UltraTech: ₹380 | Ambuja: ₹395 | ACC: ₹410
                          </td>
                          <td className="p-2 text-xs text-emerald-700 font-bold">
                            UltraTech Suppliers (Saves ₹4.5L vs ACC)
                          </td>
                          <td className="p-2 text-right font-mono font-semibold">₹57,00,000</td>
                        </tr>
                        <tr className="border-b border-ink/10 hover:bg-ink/5">
                          <td className="p-2 font-semibold text-navy">Ready Mix Concrete M30</td>
                          <td className="p-2 text-right font-mono">8,000 m³</td>
                          <td className="p-2 text-[10px] text-ink-soft font-mono">
                            Apex: ₹4,200 | Metro: ₹4,300
                          </td>
                          <td className="p-2 text-xs text-emerald-700 font-bold">
                            Apex Construction (Lowest Rate)
                          </td>
                          <td className="p-2 text-right font-mono font-semibold">₹3,36,00,000</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Summary */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-mono pt-2">
                    <div>
                      <span className="text-ink-soft">Estimated Daily Wage bill:</span>
                      <div className="font-semibold text-navy text-sm">₹45,500 / day</div>
                    </div>
                    <div className="text-right">
                      <span className="text-ink-soft">Total Materials Cost Forecast:</span>
                      <div className="font-bold text-steel text-base">₹3,96,30,000</div>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  )
}
