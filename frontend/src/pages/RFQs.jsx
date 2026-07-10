import { useState, useEffect } from 'react'
import { Plus, ArrowRight, ShieldCheck, CheckCircle2, ChevronRight, AlertTriangle, Sparkles, Building2 } from 'lucide-react'
import { Vendors as VendorsApi, PurchaseOrders as POApi } from '../api'

export default function RFQs() {
  const [rfqs, setRfqs] = useState([
    {
      id: "RFQ-2026-001",
      material: "TMT Steel Bars Fe500 12mm",
      quantity: 5000,
      status: "Analyzing",
      created_at: "08 Jul 2026",
      target_delivery: "20 Jul 2026",
      bids: [
        { vendor: "BuildRight Steel Co.", price: 62.00, delivery: 45, warranty: 6, risk: "High", rating: 3.8, score: 62.5, defect: 4.5, flags: ["High advance payment (60%)", "Non-refundable terms"] },
        { vendor: "Metro Infra Supplies", price: 66.00, delivery: 18, warranty: 18, risk: "Low", rating: 4.5, score: 78.6, defect: 1.2, flags: [] },
        { vendor: "Apex Construction Materials", price: 74.00, delivery: 25, warranty: 60, risk: "Low", rating: 4.8, score: 72.1, defect: 0.8, flags: [] }
      ]
    },
    {
      id: "RFQ-2026-002",
      material: "OPC Cement Grade 53",
      quantity: 1200,
      status: "Draft",
      created_at: "07 Jul 2026",
      target_delivery: "18 Jul 2026",
      bids: []
    }
  ])
  
  const [selectedRfq, setSelectedRfq] = useState(rfqs[0])
  const [showForm, setShowForm] = useState(false)
  const [vendors, setVendors] = useState([])
  const [form, setForm] = useState({ material: '', quantity: '', target_delivery: '', selected_vendors: [] })

  useEffect(() => {
    VendorsApi.list().then(setVendors).catch(() => {})
  }, [])

  const handleCreateRfq = (e) => {
    e.preventDefault()
    const newRfq = {
      id: `RFQ-2026-00${rfqs.length + 1}`,
      material: form.material,
      quantity: parseFloat(form.quantity) || 0,
      status: "Draft",
      created_at: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      target_delivery: form.target_delivery,
      bids: []
    }
    setRfqs([newRfq, ...rfqs])
    setSelectedRfq(newRfq)
    setShowForm(false)
    setForm({ material: '', quantity: '', target_delivery: '', selected_vendors: [] })
  }

  const selectVendorCheck = (vid) => {
    const list = [...form.selected_vendors]
    const idx = list.indexOf(vid)
    if (idx > -1) list.splice(idx, 1)
    else list.push(vid)
    setForm({ ...form, selected_vendors: list })
  }

  const awardRfq = async (bid, rfq) => {
    alert(`Awarding RFQ ${rfq.id} to ${bid.vendor}! This will generate a Purchase Order.`);
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <div className="eyebrow">PROCUREMENT · SHEET 05</div>
          <h1 className="font-display font-bold text-3xl mt-1">RFQ Management</h1>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-navy text-white px-4 py-2.5 font-display text-sm font-semibold hover:bg-navy-light transition-colors"
        >
          <Plus size={16} /> New RFQ
        </button>
      </header>

      {showForm && (
        <form onSubmit={handleCreateRfq} className="ledger-card p-5 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="eyebrow block mb-1">Material / Product Description</label>
              <input required value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })}
                className="w-full border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:border-steel" 
                placeholder="OPC Cement Grade 53" />
            </div>
            <div>
              <label className="eyebrow block mb-1">Quantity</label>
              <input required type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full border border-ink/20 px-3 py-2 text-sm font-mono focus:outline-none focus:border-steel" 
                placeholder="1000" />
            </div>
            <div>
              <label className="eyebrow block mb-1">Target Delivery Date</label>
              <input required type="date" value={form.target_delivery} onChange={(e) => setForm({ ...form, target_delivery: e.target.value })}
                className="w-full border border-ink/20 px-3 py-2 text-sm font-mono focus:outline-none focus:border-steel" />
            </div>
          </div>
          
          <div>
            <label className="eyebrow block mb-2">Invite Vendors</label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {vendors.map(v => (
                <label key={v.id} className="flex items-center gap-2 border border-ink/15 p-2 bg-white cursor-pointer select-none">
                  <input type="checkbox" checked={form.selected_vendors.includes(v.id)} onChange={() => selectVendorCheck(v.id)} />
                  <span className="text-xs truncate font-medium">{v.company_name}</span>
                </label>
              ))}
            </div>
          </div>

          <button className="bg-amber text-white px-5 py-2 font-display text-sm font-semibold hover:opacity-90">
            Create RFQ &amp; Dispatch Invites
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: RFQs List */}
        <div className="space-y-3">
          <div className="eyebrow">Active RFQs</div>
          {rfqs.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRfq(r)}
              className={`w-full text-left ledger-card p-4 transition-all hover:bg-white/5 border ${
                selectedRfq.id === r.id ? 'border-steel bg-steel/5 shadow-sm' : 'border-ink/15'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-ink-soft">{r.id}</span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                  r.status === 'Analyzing' ? 'bg-amber/15 text-amber' : 'bg-ink/15 text-ink-soft'
                }`}>{r.status}</span>
              </div>
              <div className="font-display font-semibold text-sm mt-1">{r.material}</div>
              <div className="text-xs text-ink-soft mt-1 font-mono">
                Qty: {r.quantity} · Del: {r.target_delivery}
              </div>
            </button>
          ))}
        </div>

        {/* Right Side: Selected RFQ Quotation Analysis */}
        <div className="lg:col-span-2 space-y-6">
          {selectedRfq && (
            <div className="ledger-card p-5 space-y-6">
              
              <div className="flex items-start justify-between border-b border-ink/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-ink-soft">{selectedRfq.id}</span>
                  <h2 className="font-display font-bold text-xl">{selectedRfq.material}</h2>
                  <div className="text-xs text-ink-soft mt-1">
                    Requested: {selectedRfq.created_at} · Target Delivery: {selectedRfq.target_delivery} · Target Quantity: {selectedRfq.quantity}
                  </div>
                </div>
              </div>

              {selectedRfq.bids.length > 0 ? (
                <>
                  {/* AI Recommendation Alert */}
                  <div className="border-l-4 border-l-steel bg-steel/5 p-4 flex gap-3">
                    <Sparkles size={18} className="text-steel shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-sm text-navy">AI Recommendation Engine</div>
                      <p className="text-xs text-ink-soft mt-1 leading-relaxed">
                        Metro Infra Supplies is the optimal pick based on standard multi-criteria utility weighting. While 6.5% more expensive than BuildRight Steel Co., they offer a critical delivery cycle lead of 18 days (vs 45 days) and have a clean contract risk report (0 flags).
                      </p>
                    </div>
                  </div>

                  {/* Comparison Matrix Table */}
                  <div className="overflow-x-auto border border-ink/10">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="bg-paper-dark border-b border-ink/15">
                          <th className="p-2 font-semibold">Vendor</th>
                          <th className="p-2 text-right font-semibold">Unit Price</th>
                          <th className="p-2 text-right font-semibold">Total Price</th>
                          <th className="p-2 text-right font-semibold">Delivery Time</th>
                          <th className="p-2 text-center font-semibold">Risk Rating</th>
                          <th className="p-2 text-center font-semibold">AI Match Score</th>
                          <th className="p-2 text-right font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedRfq.bids.map((bid, i) => (
                          <tr key={i} className="border-b border-ink/10 last:border-0 hover:bg-ink/5">
                            <td className="p-2 font-medium flex items-center gap-1.5">
                              <Building2 size={13} className="text-ink-soft" />
                              {bid.vendor}
                            </td>
                            <td className="p-2 text-right font-mono">₹{bid.price.toFixed(2)}</td>
                            <td className="p-2 text-right font-mono font-semibold">₹{(bid.price * selectedRfq.quantity).toLocaleString('en-IN')}</td>
                            <td className="p-2 text-right font-mono text-rust font-semibold">{bid.delivery} days</td>
                            <td className="p-2 text-center">
                              <span className={`px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                bid.risk === 'High' ? 'bg-rust/15 text-rust' : 'bg-steel/15 text-steel'
                              }`}>
                                {bid.risk}
                              </span>
                            </td>
                            <td className="p-2 text-center font-mono font-bold text-navy">{bid.score}%</td>
                            <td className="p-2 text-right">
                              <button 
                                onClick={() => awardRfq(bid, selectedRfq)}
                                className="bg-amber hover:opacity-95 text-white font-semibold px-2.5 py-1 text-[11px]"
                              >
                                Award
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Individual Bid Risk Warnings */}
                  <div className="space-y-2">
                    <div className="eyebrow text-ink-soft">Risk Observations</div>
                    {selectedRfq.bids.map((bid, i) => (
                      bid.flags.length > 0 && (
                        <div key={i} className="flex gap-2 text-xs border border-rust/15 p-2 bg-rust/5 text-rust">
                          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                          <div>
                            <strong>{bid.vendor}:</strong> {bid.flags.join(", ")}
                          </div>
                        </div>
                      )
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-10 text-ink-soft text-sm">
                  No bids received for this RFQ yet. Send invites or wait for vendor updates.
                </div>
              )}

            </div>
          )}
        </div>

      </div>
    </div>
  )
}
