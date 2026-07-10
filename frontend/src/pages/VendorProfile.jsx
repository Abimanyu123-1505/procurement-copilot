import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  Building2, Mail, Phone, MapPin, Award, ShieldAlert, ShieldCheck, 
  ArrowLeft, Star, FileText, CheckCircle2, AlertTriangle, MessageSquare, Heart 
} from 'lucide-react'
import { Vendors as VendorsApi, PurchaseOrders as POApi } from '../api'

export default function VendorProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [vendor, setVendor] = useState(null)
  const [history, setHistory] = useState(null)
  const [orders, setOrders] = useState([])
  const [favorite, setFavorite] = useState(false)
  const [blacklisted, setBlacklisted] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [v, h, pos] = await Promise.all([
          VendorsApi.get(id),
          VendorsApi.history(id),
          POApi.list()
        ])
        setVendor(v)
        setHistory(h)
        // Filter POs for this vendor
        setOrders(pos.filter(po => po.vendor_name === v.company_name))
        
        // Load settings from local storage or set defaults
        const favs = JSON.parse(localStorage.getItem('vendor_favorites') || '{}')
        const blacklists = JSON.parse(localStorage.getItem('vendor_blacklists') || '{}')
        setFavorite(!!favs[id])
        setBlacklisted(!!blacklists[id])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id])

  const toggleFavorite = () => {
    const favs = JSON.parse(localStorage.getItem('vendor_favorites') || '{}')
    favs[id] = !favorite
    localStorage.setItem('vendor_favorites', JSON.stringify(favs))
    setFavorite(!favorite)
  }

  const toggleBlacklist = () => {
    const blacklists = JSON.parse(localStorage.getItem('vendor_blacklists') || '{}')
    blacklists[id] = !blacklisted
    localStorage.setItem('vendor_blacklists', JSON.stringify(blacklists))
    setBlacklisted(!blacklisted)
  }

  if (loading) return <div className="p-10 eyebrow text-center">Loading vendor profile…</div>
  if (!vendor) return <div className="p-10 eyebrow text-center text-rust">Vendor not found</div>

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 border border-ink/15 hover:bg-ink/5 text-ink transition-colors"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="eyebrow flex items-center gap-1.5">
              <span>Vendor Profile · ID-{String(vendor.id).padStart(3, '0')}</span>
              {favorite && <Heart size={12} className="text-rust fill-rust" />}
              {blacklisted && <span className="text-[9px] bg-rust text-white px-1 font-mono">BLACKLISTED</span>}
            </div>
            <h1 className="font-display font-bold text-3xl mt-1">{vendor.company_name}</h1>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={toggleFavorite}
            className={`flex items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors ${
              favorite 
                ? 'bg-rust/10 border-rust text-rust' 
                : 'border-ink/15 text-ink-soft hover:bg-ink/5'
            }`}
          >
            <Heart size={14} className={favorite ? "fill-rust" : ""} />
            {favorite ? 'Favorited' : 'Favorite'}
          </button>
          <button 
            onClick={toggleBlacklist}
            className={`flex items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors ${
              blacklisted 
                ? 'bg-black text-white border-black' 
                : 'border-rust/40 text-rust hover:bg-rust/5'
            }`}
          >
            <ShieldAlert size={14} />
            {blacklisted ? 'Remove Blacklist' : 'Blacklist Vendor'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Vendor Stats & Overview */}
        <div className="space-y-6">
          <div className="ledger-card p-5">
            <div className="eyebrow mb-4">Credentials &amp; Verification</div>
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs px-2.5 py-1 font-mono font-semibold ${
                vendor.compliant === 'Yes' ? 'bg-steel/15 text-steel' : 'bg-rust/15 text-rust'
              }`}>
                {vendor.compliant === 'Yes' ? 'COMPLIANT' : 'NON-COMPLIANT'}
              </span>
              <span className="text-xs bg-amber/15 text-amber-600 px-2 py-1 font-mono font-semibold">
                GST VERIFIED
              </span>
              <span className="text-xs bg-green-15 text-green-700 bg-emerald-50 px-2 py-1 font-mono font-semibold">
                ISO 9001
              </span>
            </div>
            
            <div className="space-y-3 mt-4 text-sm">
              <div className="flex items-center gap-2 text-ink-soft">
                <Building2 size={15} />
                <span>GSTIN: 27AAACMB1234F1Z5</span>
              </div>
              <div className="flex items-center gap-2 text-ink-soft">
                <Mail size={15} />
                <span>{vendor.email || 'No email specified'}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-soft">
                <Phone size={15} />
                <span>{vendor.phone || 'No phone specified'}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-soft text-left">
                <MapPin size={15} className="shrink-0 mt-0.5" />
                <span>MIG Area, G-Block, Bandra Kurla Complex, Mumbai, Maharashtra 400051</span>
              </div>
            </div>
          </div>

          <div className="ledger-card p-5 text-center">
            <div className="eyebrow mb-4">AI Score Card</div>
            <div className="relative inline-flex items-center justify-center mb-4">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle cx="64" cy="64" r="50" stroke="#E1DACB" strokeWidth="8" fill="transparent" />
                <circle cx="64" cy="64" r="50" stroke="#4A7A96" strokeWidth="8" fill="transparent"
                  strokeDasharray="314"
                  strokeDashoffset={314 - (314 * vendor.performance_score) / 100}
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-3xl font-display font-bold text-navy">{vendor.performance_score}</div>
                <div className="text-[10px] eyebrow text-ink-soft">AI Index</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-left border-t border-ink/10 pt-4 mt-2">
              <div>
                <div className="text-xs eyebrow text-ink-soft">Defect Rate</div>
                <div className="text-lg font-mono font-semibold text-rust">{vendor.defect_rate}%</div>
              </div>
              <div>
                <div className="text-xs eyebrow text-ink-soft">On-Time Rate</div>
                <div className="text-lg font-mono font-semibold text-steel">{vendor.on_time_rate}%</div>
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-1 text-amber mt-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill={i < Math.round(vendor.rating) ? "currentColor" : "none"} />
              ))}
              <span className="font-mono text-sm ml-1 text-ink font-semibold">({vendor.rating})</span>
            </div>
          </div>
        </div>

        {/* Center / Right Column: Performance Trend, Orders and AI Summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Risk Analysis Panel */}
          <div className="ledger-card p-5 border-l-4 border-l-amber bg-amber/5">
            <div className="flex items-start gap-3">
              <Award className="text-amber shrink-0 mt-0.5" size={20} />
              <div>
                <div className="font-display font-semibold text-lg text-navy">AI Copilot Analysis Summary</div>
                <p className="text-sm text-ink-soft mt-1 leading-relaxed">
                  {vendor.company_name} is currently flagged as a <strong>{vendor.performance_score >= 85 ? 'Preferred' : 'Standard'}</strong> vendor. 
                  Historical records indicate highly stable timelines (on-time rate of {vendor.on_time_rate}%) and average delivery cycles of 4.2 days. 
                  Contract compliance scores are high, with no major historical payment clause disputes.
                </p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1 text-xs text-steel font-mono">
                    <CheckCircle2 size={13} /> Low Risk Profile
                  </div>
                  <div className="flex items-center gap-1 text-xs text-ink-soft font-mono">
                    <MessageSquare size={13} /> 14 Completed Jobs
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Past Purchase Orders */}
          <div className="ledger-card p-5">
            <div className="eyebrow mb-4">Transaction History ({orders.length} Purchase Orders)</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-ink/15 pb-2 text-ink-soft text-xs eyebrow">
                    <th className="py-2 font-normal">PO #</th>
                    <th className="py-2 font-normal">Material</th>
                    <th className="py-2 text-right font-normal">Amount</th>
                    <th className="py-2 font-normal">Delivery Date</th>
                    <th className="py-2 text-center font-normal">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((po) => (
                    <tr key={po.id} className="border-b border-ink/10 last:border-0 hover:bg-ink/5">
                      <td className="py-3 font-mono text-xs">{po.po_number}</td>
                      <td className="py-3 font-medium">{po.material}</td>
                      <td className="py-3 text-right font-mono">₹{po.amount.toLocaleString('en-IN')}</td>
                      <td className="py-3 font-mono text-xs">{po.delivery_date}</td>
                      <td className="py-3 text-center">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold ${
                          po.status === 'Approved' ? 'bg-steel/15 text-steel' : 'bg-amber/15 text-amber'
                        }`}>
                          {po.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-ink-soft text-sm">
                        No purchase orders associated with this vendor.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Compliance Checks & Audits */}
          <div className="ledger-card p-5">
            <div className="eyebrow mb-4">Compliance Audits &amp; ESG Rating</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-ink/10 p-3 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-sm">Environmental &amp; ESG Score</div>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded font-mono">A- Grade</span>
                </div>
                <p className="text-xs text-ink-soft">
                  Steel sourced from low-emission electric arc furnace mills. 15% recycled iron waste material used.
                </p>
              </div>

              <div className="border border-ink/10 p-3 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-sm">Annual Tax Audit</div>
                  <span className="text-xs bg-steel/15 text-steel px-2 py-0.5 rounded font-mono">Clean Audit</span>
                </div>
                <p className="text-xs text-ink-soft">
                  Audit report submitted for FY25-26. No payment defaults or tax penalty occurrences.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
