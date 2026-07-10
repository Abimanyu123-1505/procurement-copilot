import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ArrowRight, ShieldCheck, User, Calendar, Target, AlertCircle } from 'lucide-react'
import { Projects as ProjectsApi } from '../api'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', budget: '', timeline: '', manager: 'Abimanyu' })
  const [saving, setSaving] = useState(false)

  const load = () => ProjectsApi.list().then(setProjects).catch(() => {})

  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await ProjectsApi.create({
        name: form.name,
        budget: parseFloat(form.budget) || 0,
        timeline: form.timeline,
      })
      setForm({ name: '', budget: '', timeline: '', manager: 'Abimanyu' })
      setShowForm(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  // Enriched mock variables based on actual IDs
  const getProjectMetrics = (id, budget) => {
    if (id === 1 || id % 2 === 1) {
      return {
        progress: 80,
        utilized: budget * 0.72,
        forecast: "15 Oct 2026",
        issues: 1,
        orders: 2,
        health: 94,
        pm: "Abimanyu",
        materials: ["TMT Steel", "Cement", "Concrete"]
      }
    } else {
      return {
        progress: 35,
        utilized: budget * 0.15,
        forecast: "12 Dec 2026",
        issues: 3,
        orders: 1,
        health: 78,
        pm: "Abimanyu",
        materials: ["Cement", "Aggregate", "Piles"]
      }
    }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <div className="eyebrow">PROJECTS · SHEET 01</div>
          <h1 className="font-display font-bold text-3xl mt-1 text-navy">Projects Directory</h1>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-navy text-white px-4 py-2.5 font-display text-sm font-semibold hover:bg-navy-light transition-colors"
        >
          <Plus size={16} /> New Project
        </button>
      </header>

      {showForm && (
        <form onSubmit={handleCreate} className="ledger-card p-5 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 bg-white">
          <div>
            <label className="eyebrow block mb-1">Project Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs focus:outline-none focus:border-steel"
              placeholder="BKC Commercial Complex"
            />
          </div>
          <div>
            <label className="eyebrow block mb-1">Budget (₹)</label>
            <input
              type="number"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs font-mono focus:outline-none focus:border-steel"
              placeholder="5000000"
            />
          </div>
          <div>
            <label className="eyebrow block mb-1">Timeline</label>
            <input
              value={form.timeline}
              onChange={(e) => setForm({ ...form, timeline: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs focus:outline-none focus:border-steel"
              placeholder="12 months"
            />
          </div>
          <div>
            <label className="eyebrow block mb-1">Project Manager</label>
            <input
              value={form.manager}
              onChange={(e) => setForm({ ...form, manager: e.target.value })}
              className="w-full border border-ink/20 px-3 py-2 text-xs focus:outline-none focus:border-steel"
            />
          </div>
          <div className="md:col-span-4 pt-1">
            <button
              disabled={saving}
              className="bg-amber text-white px-5 py-2 font-display text-xs font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Creating…' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      {/* Projects Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((p) => {
          const metrics = getProjectMetrics(p.id, p.budget)
          return (
            <Link 
              key={p.id} 
              to={`/projects/${p.id}`} 
              className="ledger-card p-5 hover:shadow-md transition-shadow group flex flex-col justify-between"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between border-b border-ink/10 pb-2 mb-3">
                  <div>
                    <div className="eyebrow font-mono text-[9px]">PROJ-{String(p.id).padStart(4, '0')} · {p.status}</div>
                    <div className="font-display font-bold text-lg text-navy mt-0.5 group-hover:text-steel transition-colors">{p.name}</div>
                  </div>
                  <div className="flex items-center gap-1 bg-steel/15 text-steel text-[10px] font-mono px-2 py-0.5 font-semibold">
                    <ShieldCheck size={11} /> {metrics.health}% AI Health
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-soft">Work Progress</span>
                    <span className="font-mono font-semibold">{metrics.progress}%</span>
                  </div>
                  <div className="w-full bg-paper-dark h-2 rounded-sm overflow-hidden flex">
                    <div className="bg-steel h-full transition-all duration-500" style={{ width: `${metrics.progress}%` }}></div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1 text-ink-soft">
                    <div>Used: ₹{metrics.utilized.toLocaleString('en-IN')}</div>
                    <div className="text-right">Budget: ₹{p.budget.toLocaleString('en-IN')}</div>
                  </div>
                </div>

                {/* Scope & Details list */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs border-t border-ink/10 pt-3">
                  <div className="flex items-center gap-1.5 text-ink-soft">
                    <User size={13} />
                    <span>PM: {metrics.pm}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-ink-soft">
                    <Calendar size={13} />
                    <span>Forecast: {metrics.forecast}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-ink-soft">
                    <Target size={13} />
                    <span>Pending POs: {metrics.orders}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-ink-soft">
                    <AlertCircle size={13} className={metrics.issues > 1 ? 'text-rust' : ''} />
                    <span>Open Issues: {metrics.issues}</span>
                  </div>
                </div>
              </div>

              {/* Action and tags */}
              <div className="flex items-center justify-between border-t border-ink/10 pt-3.5 mt-4">
                <div className="flex flex-wrap gap-1">
                  {metrics.materials.map((m, idx) => (
                    <span key={idx} className="bg-paper text-ink-soft px-1.5 py-0.5 text-[9px] font-mono">
                      {m}
                    </span>
                  ))}
                </div>
                <ArrowRight size={16} className="text-steel translate-x-0 group-hover:translate-x-1.5 transition-transform" />
              </div>

            </Link>
          )
        })}
        
        {projects.length === 0 && (
          <div className="col-span-2 text-center py-12 text-ink-soft text-sm">
            No active projects. Click "New Project" to launch.
          </div>
        )}
      </div>

    </div>
  )
}
