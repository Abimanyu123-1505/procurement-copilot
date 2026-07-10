import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Star, ShieldCheck, ShieldX, Heart, MessageSquare, Eye, Search, SlidersHorizontal } from 'lucide-react'
import { Vendors as VendorsApi } from '../api'

export default function Vendors() {
  const [vendors, setVendors] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [sortBy, setSortBy] = useState('Score')

  const [form, setForm] = useState({
    company_name: '', email: '', phone: '', rating: 4,
    performance_score: 75, defect_rate: 2, on_time_rate: 90, compliant: 'Yes',
  })

  // Favorites and blacklists stored in local storage
  const [favorites, setFavorites] = useState({})
  const [blacklists, setBlacklists] = useState({})

  const navigate = useNavigate()

  const load = () => {
    VendorsApi.list()
      .then((data) => {
        setVendors(data)
        // Load favs/blacklists
        setFavorites(JSON.parse(localStorage.getItem('vendor_favorites') || '{}'))
        setBlacklists(JSON.parse(localStorage.getItem('vendor_blacklists') || '{}'))
      })
      .catch(() => {})
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await VendorsApi.create({
        ...form,
        rating: parseFloat(form.rating),
        performance_score: parseFloat(form.performance_score),
        defect_rate: parseFloat(form.defect_rate),
        on_time_rate: parseFloat(form.on_time_rate),
      })
      setShowForm(false)
      setForm({ company_name: '', email: '', phone: '', rating: 4, performance_score: 75, defect_rate: 2, on_time_rate: 90, compliant: 'Yes' })
      load()
    } finally {
      setSaving(false)
    }
  }

  const toggleFavorite = (id, e) => {
    e.stopPropagation()
    e.preventDefault()
    const favs = { ...favorites }
    favs[id] = !favs[id]
    localStorage.setItem('vendor_favorites', JSON.stringify(favs))
    setFavorites(favs)
  }

  const toggleBlacklist = (id, e) => {
    e.stopPropagation()
    e.preventDefault()
    const bls = { ...blacklists }
    bls[id] = !bls[id]
    localStorage.setItem('vendor_blacklists', JSON.stringify(bls))
    setBlacklists(bls)
  }

  // Get material scope tags and metadata based on company names
  const getVendorDetails = (name) => {
    const details = {
      materials: ["General"],
      avgDelivery: "4.2 days",
      projectsCount: 4,
      badge: "Preferred"
    }

    if (name.includes("Steel") || name.toLowerCase().includes("buildright")) {
      details.materials = ["Steel", "TMT Bars"]
      details.avgDelivery = "5.8 days"
      details.projectsCount = 8
      details.badge = "Preferred"
    } else if (name.includes("Metro") || name.toLowerCase().includes("infra")) {
      details.materials = ["Steel", "Cement", "Concrete"]
      details.avgDelivery = "4.2 days"
      details.projectsCount = 14
      details.badge = "Trusted"
    } else if (name.includes("Apex") || name.toLowerCase().includes("materials")) {
      details.materials = ["Concrete", "Cement", "Aggregate"]
      details.avgDelivery = "3.4 days"
      details.projectsCount = 22
      details.badge = "Trusted"
    }

    return details
  }

  // Category list
  const categories = ['All', 'Steel', 'Cement', 'Concrete']

  // Filter vendors
  const filteredVendors = vendors.filter(v => {
    const details = getVendorDetails(v.company_name)
    const matchesSearch = v.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = activeCategory === 'All' || details.materials.includes(activeCategory)
    return matchesSearch && matchesCategory
  })

  // Sort vendors
  const sortedVendors = [...filteredVendors].sort((a, b) => {
    if (sortBy === 'Score') return b.performance_score - a.performance_score
    if (sortBy === 'Rating') return b.rating - a.rating
    if (sortBy === 'OnTime') return b.on_time_rate - a.on_time_rate
    return 0
  })

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <div className="eyebrow">VENDOR PORTAL · SHEET 02</div>
          <h1 className="font-display font-bold text-3xl mt-1 text-navy">Vendor Directory</h1>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-navy text-white px-4 py-2.5 font-display text-sm font-semibold hover:bg-navy-light transition-colors"
        >
          <Plus size={16} /> Add Vendor
        </button>
      </header>

      {showForm && (
        <form onSubmit={handleCreate} className="ledger-card p-5 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white">
          <div>
            <label className="eyebrow block mb-1">Company Name</label>
            <input required value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs focus:outline-none focus:border-steel" />
          </div>
          <div>
            <label className="eyebrow block mb-1">Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs focus:outline-none focus:border-steel" />
          </div>
          <div>
            <label className="eyebrow block mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs focus:outline-none focus:border-steel" />
          </div>
          <div>
            <label className="eyebrow block mb-1">Rating (0-5)</label>
            <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs font-mono focus:outline-none focus:border-steel" />
          </div>
          <div>
            <label className="eyebrow block mb-1">Performance Score (0-100)</label>
            <input type="number" min="0" max="100" value={form.performance_score} onChange={(e) => setForm({ ...form, performance_score: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs font-mono focus:outline-none focus:border-steel" />
          </div>
          <div>
            <label className="eyebrow block mb-1">Defect Rate (%)</label>
            <input type="number" step="0.1" min="0" value={form.defect_rate} onChange={(e) => setForm({ ...form, defect_rate: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs font-mono focus:outline-none focus:border-steel" />
          </div>
          <div>
            <label className="eyebrow block mb-1">On-Time Rate (%)</label>
            <input type="number" min="0" max="100" value={form.on_time_rate} onChange={(e) => setForm({ ...form, on_time_rate: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs font-mono focus:outline-none focus:border-steel" />
          </div>
          <div>
            <label className="eyebrow block mb-1">Compliant</label>
            <select value={form.compliant} onChange={(e) => setForm({ ...form, compliant: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs">
              <option>Yes</option>
              <option>No</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <button disabled={saving} className="bg-amber text-white px-5 py-2 font-display text-xs font-semibold hover:opacity-90 disabled:opacity-50">
              {saving ? 'Adding…' : 'Add Vendor'}
            </button>
          </div>
        </form>
      )}

      {/* Categories, Search, Sort Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-white/40 p-3 border border-ink/10">
        
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 text-ink-soft" size={15} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search vendor directory..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-ink/20 focus:outline-none focus:border-steel bg-white"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-1 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-[10px] font-mono font-semibold whitespace-nowrap border transition-all ${
                activeCategory === cat ? 'bg-navy border-navy text-white' : 'border-ink/15 text-ink-soft bg-white hover:bg-ink/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-1.5 justify-end">
          <SlidersHorizontal size={13} className="text-ink-soft" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-ink/20 text-xs px-2.5 py-1.5 bg-white focus:outline-none focus:border-steel"
          >
            <option value="Score">Sort by AI Score</option>
            <option value="Rating">Sort by Rating</option>
            <option value="OnTime">Sort by On-Time %</option>
          </select>
        </div>

      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedVendors.map((v) => {
          const details = getVendorDetails(v.company_name)
          const isFav = !!favorites[v.id]
          const isBl = !!blacklists[v.id]
          
          return (
            <div 
              key={v.id} 
              className={`ledger-card p-5 flex flex-col justify-between transition-all hover:-translate-y-0.5 border ${
                isBl ? 'border-rust/40 opacity-75' : ''
              }`}
            >
              <div>
                
                {/* Header row */}
                <div className="flex items-start justify-between mb-2.5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] px-1.5 font-mono font-bold ${
                        isBl ? 'bg-black text-white' :
                        details.badge === 'Trusted' ? 'bg-steel/15 text-steel' : 'bg-amber/15 text-amber'
                      }`}>
                        {isBl ? 'BLACKLISTED' : details.badge.toUpperCase()}
                      </span>
                      <span className="text-[8px] bg-paper-dark text-ink-soft px-1 font-mono">GST VERIFIED</span>
                    </div>
                    <div className="font-display font-bold text-base text-navy mt-1">{v.company_name}</div>
                  </div>
                  
                  <button 
                    onClick={(e) => toggleFavorite(v.id, e)}
                    className="p-1 text-ink-soft hover:text-rust transition-colors"
                  >
                    <Heart size={15} className={isFav ? "fill-rust text-rust" : ""} />
                  </button>
                </div>

                {/* Rating row */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center gap-0.5 text-amber">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={11} fill={i < Math.round(v.rating) ? "currentColor" : "none"} />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-ink-soft font-semibold">({v.rating})</span>
                  <span className="text-xs font-mono bg-navy text-white px-1.5 py-0.5 ml-auto font-semibold">
                    {v.performance_score} Score
                  </span>
                </div>

                {/* Scope & Logistics Specs */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono mb-4 border-t border-ink/10 pt-3">
                  <div>
                    <div className="font-semibold text-navy">{v.on_time_rate}%</div>
                    <div className="text-[9px] eyebrow text-ink-soft">On-Time</div>
                  </div>
                  <div>
                    <div className="font-semibold text-navy">{details.avgDelivery}</div>
                    <div className="text-[9px] eyebrow text-ink-soft font-semibold">Delivery</div>
                  </div>
                  <div>
                    <div className="font-semibold text-navy">{details.projectsCount}</div>
                    <div className="text-[9px] eyebrow text-ink-soft">Jobs</div>
                  </div>
                </div>

                {/* Materials Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {details.materials.map((m, idx) => (
                    <span key={idx} className="bg-paper text-ink-soft px-1.5 py-0.5 text-[9px] font-mono">
                      {m}
                    </span>
                  ))}
                </div>

              </div>

              {/* Action Buttons row */}
              <div className="flex items-center justify-between border-t border-ink/10 pt-3">
                <button
                  onClick={(e) => toggleBlacklist(v.id, e)}
                  className={`text-[10px] font-mono font-semibold ${
                    isBl ? 'text-steel' : 'text-rust hover:underline'
                  }`}
                >
                  {isBl ? 'Whitelist' : 'Blacklist'}
                </button>

                <div className="flex gap-2">
                  <Link 
                    to="/copilot"
                    className="p-1.5 border border-ink/10 hover:bg-ink/5 text-ink-soft hover:text-navy"
                  >
                    <MessageSquare size={13} />
                  </Link>
                  
                  <Link 
                    to={`/vendors/${v.id}`}
                    className="flex items-center gap-1 bg-navy text-white text-[10px] font-semibold px-2.5 py-1.5 hover:bg-navy-light"
                  >
                    <Eye size={12} /> Profile
                  </Link>
                </div>
              </div>

            </div>
          )
        })}
        {sortedVendors.length === 0 && (
          <div className="col-span-3 text-center py-12 text-ink-soft text-sm">
            No vendors found matching selection.
          </div>
        )}
      </div>

    </div>
  )
}
