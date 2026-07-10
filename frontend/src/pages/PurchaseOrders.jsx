import { useEffect, useState } from 'react'
import { Download, CheckCircle2, Search, SlidersHorizontal, AlertTriangle, HelpCircle, Check, X } from 'lucide-react'
import { PurchaseOrders as PO } from '../api'
import Stamp from '../components/Stamp'

export default function PurchaseOrders() {
  const [pos, setPos] = useState([])
  const [approving, setApproving] = useState(null)
  const [selectedPoIds, setSelectedPoIds] = useState([])
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')

  const load = () => PO.list().then(setPos).catch(() => {})
  useEffect(() => { load() }, [])

  const handleApprove = async (id) => {
    setApproving(id)
    try {
      await PO.approve(id)
      load()
    } finally {
      setApproving(null)
    }
  }

  // Bulk actions logic
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedPoIds(pos.map(p => p.id))
    } else {
      setSelectedPoIds([])
    }
  }

  const handleSelectOne = (id) => {
    const list = [...selectedPoIds]
    const idx = list.indexOf(id)
    if (idx > -1) list.splice(idx, 1)
    else list.push(id)
    setSelectedPoIds(list)
  }

  const handleBulkApprove = async () => {
    if (selectedPoIds.length === 0) return
    if (!confirm(`Are you sure you want to approve ${selectedPoIds.length} purchase orders?`)) return
    
    setApproving('bulk')
    try {
      await Promise.all(selectedPoIds.map(id => PO.approve(id)))
      setSelectedPoIds([])
      load()
    } finally {
      setApproving(null)
    }
  }

  // Mock priority, risk score, and AI recommendations
  const getPoAIAssessment = (po) => {
    if (po.vendor_name.includes("Metro")) {
      return {
        priority: "Medium",
        risk: 12,
        recommendation: "Approve - 92% confidence",
        reason: "Reliable vendor & contract terms comply."
      }
    } else if (po.vendor_name.includes("BuildRight")) {
      return {
        priority: "High",
        risk: 52,
        recommendation: "Hold - High Clause Risk",
        reason: "60% advance payment & cancellation flags."
      }
    } else {
      return {
        priority: "Low",
        risk: 8,
        recommendation: "Approve - 96% confidence",
        reason: "Best warranty history & ISO verified."
      }
    }
  }

  // Filter lists
  const filteredPos = pos.filter(po => {
    const ai = getPoAIAssessment(po)
    const matchesSearch = po.po_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          po.vendor_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          po.material.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'All' || po.status === statusFilter
    const matchesPriority = priorityFilter === 'All' || ai.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      
      {/* Header */}
      <header className="mb-4">
        <div className="eyebrow">PURCHASE ORDERS · SHEET 03</div>
        <h1 className="font-display font-bold text-3xl mt-1 text-navy">Purchase Orders Control</h1>
      </header>

      {/* Filters Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-white p-4 border border-ink/10 shadow-sm">
        
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 text-ink-soft" size={15} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search PO number, vendor, material..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-ink/20 focus:outline-none focus:border-steel bg-white"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-ink/20 text-xs px-2 py-2 bg-white focus:outline-none focus:border-steel"
        >
          <option value="All">All Statuses</option>
          <option value="Approved">Approved</option>
          <option value="Pending Approval">Pending Approval</option>
        </select>

        {/* Priority Filter */}
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="border border-ink/20 text-xs px-2 py-2 bg-white focus:outline-none focus:border-steel"
        >
          <option value="All">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>

      </div>

      {/* Bulk Actions Bar */}
      {selectedPoIds.length > 0 && (
        <div className="bg-navy text-white px-4 py-3 flex items-center justify-between text-xs font-mono">
          <span>{selectedPoIds.length} Purchase Order(s) selected</span>
          <div className="flex gap-2">
            <button 
              onClick={handleBulkApprove}
              disabled={approving !== null}
              className="bg-amber hover:opacity-95 text-white px-3 py-1 font-semibold flex items-center gap-1"
            >
              <Check size={13} /> Approve Selected
            </button>
            <button 
              onClick={() => setSelectedPoIds([])}
              className="bg-white/10 hover:bg-white/20 text-white px-3 py-1 font-semibold flex items-center gap-1"
            >
              <X size={13} /> Clear
            </button>
          </div>
        </div>
      )}

      {/* Table Workspace */}
      <div className="ledger-card overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-ink/15 bg-paper-dark text-ink-soft">
              <th className="p-3 text-center w-8">
                <input 
                  type="checkbox" 
                  checked={pos.length > 0 && selectedPoIds.length === pos.length} 
                  onChange={handleSelectAll} 
                />
              </th>
              <th className="text-left p-3 eyebrow font-normal">PO Number</th>
              <th className="text-left p-3 eyebrow font-normal">Vendor</th>
              <th className="text-left p-3 eyebrow font-normal font-semibold">Material</th>
              <th className="text-right p-3 eyebrow font-normal">Amount</th>
              <th className="text-center p-3 eyebrow font-normal">Priority</th>
              <th className="text-left p-3 eyebrow font-normal">AI Rec &amp; Risk Index</th>
              <th className="text-center p-3 eyebrow font-normal">Status</th>
              <th className="text-right p-3 eyebrow font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPos.map((po) => {
              const ai = getPoAIAssessment(po)
              const isSelected = selectedPoIds.includes(po.id)
              
              return (
                <tr key={po.id} className={`border-b border-ink/10 last:border-0 hover:bg-ink/5 ${
                  isSelected ? 'bg-steel/5' : ''
                }`}>
                  <td className="p-3 text-center">
                    <input 
                      type="checkbox" 
                      checked={isSelected}
                      onChange={() => handleSelectOne(po.id)} 
                    />
                  </td>
                  <td className="p-3 font-mono">{po.po_number}</td>
                  <td className="p-3 font-semibold text-navy">{po.vendor_name}</td>
                  <td className="p-3 text-ink-soft">{po.material}</td>
                  <td className="p-3 text-right font-mono font-semibold">₹{po.amount.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded-sm font-mono text-[9px] font-bold ${
                      ai.priority === 'High' ? 'bg-rust/15 text-rust' :
                      ai.priority === 'Medium' ? 'bg-amber/15 text-amber' : 'bg-steel/15 text-steel'
                    }`}>
                      {ai.priority}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-col gap-0.5 max-w-xs">
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${
                          ai.risk >= 40 ? 'bg-rust' : 'bg-steel'
                        }`}></span>
                        <span className="font-semibold text-navy text-[10px]">{ai.recommendation}</span>
                        <span className="text-[10px] text-ink-soft font-mono">({ai.risk}% risk)</span>
                      </div>
                      <span className="text-[9px] text-ink-soft italic leading-snug">{ai.reason}</span>
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <Stamp status={po.status} />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-3 font-mono text-[10px]">
                      {po.status !== 'Approved' && (
                        <button
                          onClick={() => handleApprove(po.id)}
                          disabled={approving === po.id}
                          className="flex items-center gap-1 text-steel font-bold hover:underline disabled:opacity-50"
                        >
                          <CheckCircle2 size={13} /> Approve
                        </button>
                      )}
                      <a
                        href={PO.downloadUrl(po.id)}
                        className="flex items-center gap-1 text-ink-soft font-semibold hover:text-navy hover:underline"
                      >
                        <Download size={13} /> PDF
                      </a>
                    </div>
                  </td>
                </tr>
              )
            })}
            {filteredPos.length === 0 && (
              <tr>
                <td colSpan={9} className="p-8 text-center text-ink-soft">
                  No purchase orders found matching selection.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  )
}
