import { useState } from 'react'
import { FileText, Calendar, Sparkles, Building2, AlertTriangle, ShieldCheck, Search, ChevronRight } from 'lucide-react'

export default function Contracts() {
  const [contracts, setContracts] = useState([
    {
      id: "CON-2026-0042",
      project: "Riverside Tower",
      vendor: "Metro Infra Supplies",
      material: "TMT Steel Bars Fe500 12mm",
      value: 330000.0,
      expiry: "2027-02-15",
      status: "Active",
      risk: "Low",
      clauses: [
        { title: "Article 4.2: Delivery Schedule", text: "Material to be delivered in batches of 500 tons every 14 days from contract approval.", assessment: "Standard", risk: "Low" },
        { title: "Article 9.1: Liability Cap", text: "Seller liability for defect rate limited to replacement of material or refund of unit price. Under no circumstances shall total damages exceed 100% of PO value.", assessment: "Acceptable liability limit.", risk: "Low" },
        { title: "Article 12.3: Arbitration Jurisdiction", text: "Any dispute arising under this agreement shall be settled through arbitration under the rules of the Mumbai Centre for International Arbitration.", assessment: "Standard Indian jurisdiction clause.", risk: "Low" }
      ]
    },
    {
      id: "CON-2026-0018",
      project: "Riverside Tower",
      vendor: "BuildRight Steel Co.",
      material: "TMT Steel Bars Fe500 12mm",
      value: 310000.0,
      expiry: "2026-08-30",
      status: "Review Required",
      risk: "High",
      clauses: [
        { title: "Article 3.1: Advance Payment Schedule", text: "Buyer shall make an advance payment of 60% of total contract value within 5 days of signing. This payment is non-refundable in case of order cancellation.", assessment: "High Risk. 60% is above the recommended 20% limit, and non-refundable terms leave the buyer exposed.", risk: "High" },
        { title: "Article 7.4: Price Variation", text: "Prices are subject to revision by the seller based on fluctuations in raw iron ore prices without prior written notice to the buyer.", assessment: "High Risk. Subjecting final invoice pricing to raw fluctuations without notification is highly unfavorable.", risk: "High" },
        { title: "Article 11.2: Force Majeure Extension", text: "Force majeure terms include delay of local labor transport. Delivery dates shall be extended indefinitely without penalty in case of transport strike.", assessment: "Medium Risk. Indefinite extension for transport strikes is too broad.", risk: "Medium" }
      ]
    }
  ])

  const [selectedContract, setSelectedContract] = useState(contracts[0])
  const [searchTerm, setSearchTerm] = useState('')

  const filteredContracts = contracts.filter(c => 
    c.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.project.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <div className="eyebrow">CONTRACTS · SHEET 06</div>
          <h1 className="font-display font-bold text-3xl mt-1">Contracts &amp; AI Clause Analyzer</h1>
        </div>
      </header>

      {/* Global Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-3.5 text-ink-soft" size={16} />
        <input 
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search contracts by ID, vendor, or project..."
          className="w-full pl-10 pr-4 py-3 text-sm border border-ink/20 focus:outline-none focus:border-steel bg-white"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Contracts List */}
        <div className="space-y-3">
          <div className="eyebrow text-ink-soft">Contract Repository</div>
          {filteredContracts.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedContract(c)}
              className={`w-full text-left ledger-card p-4 transition-all hover:bg-white/5 border ${
                selectedContract.id === c.id ? 'border-steel bg-steel/5 shadow-sm' : 'border-ink/15'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-ink-soft">{c.id}</span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                  c.risk === 'High' ? 'bg-rust/15 text-rust' : 'bg-steel/15 text-steel'
                }`}>
                  {c.risk} Risk
                </span>
              </div>
              <div className="font-display font-semibold text-sm mt-1">{c.vendor}</div>
              <div className="text-xs text-ink-soft mt-1 font-mono">
                {c.project} · Value: ₹{c.value.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-ink-soft mt-2.5 font-mono">
                <Calendar size={12} />
                <span>Expires: {c.expiry}</span>
              </div>
            </button>
          ))}
          {filteredContracts.length === 0 && (
            <div className="text-center py-6 text-ink-soft text-sm">No contracts found.</div>
          )}
        </div>

        {/* Right Side: Contract Details & AI Clause Analyzer */}
        <div className="lg:col-span-2 space-y-6">
          {selectedContract && (
            <div className="ledger-card p-5 space-y-6">
              
              <div className="flex items-start justify-between border-b border-ink/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-ink-soft">{selectedContract.id}</span>
                  <h2 className="font-display font-bold text-xl">{selectedContract.vendor}</h2>
                  <div className="text-xs text-ink-soft mt-1">
                    Project: {selectedContract.project} · Expiry Date: {selectedContract.expiry}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs eyebrow text-ink-soft">Contract Value</div>
                  <div className="font-display font-bold text-lg text-navy">₹{selectedContract.value.toLocaleString('en-IN')}</div>
                </div>
              </div>

              {/* AI Clause Summary */}
              <div className="border-l-4 border-l-amber bg-amber/5 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-amber shrink-0" size={18} />
                  <div className="font-semibold text-sm text-navy">AI Contract Clause analyzer</div>
                </div>
                <p className="text-xs text-ink-soft leading-relaxed">
                  Automatic scanning of the contract terms shows 
                  <strong> {selectedContract.clauses.filter(cl => cl.risk === 'High').length} high-risk clause(s)</strong> and 
                  <strong> {selectedContract.clauses.filter(cl => cl.risk === 'Medium').length} medium-risk clause(s)</strong>. 
                  {selectedContract.risk === 'High' ? ' We recommend scheduling a manual review prior to renewal.' : ' The contract is largely standard and safe to proceed.'}
                </p>
              </div>

              {/* Clause List */}
              <div className="space-y-4">
                <div className="eyebrow">Audited Clauses</div>
                {selectedContract.clauses.map((clause, idx) => (
                  <div key={idx} className="border border-ink/10 p-3 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-xs text-navy">{clause.title}</div>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                        clause.risk === 'High' ? 'bg-rust/15 text-rust' : 
                        clause.risk === 'Medium' ? 'bg-amber/15 text-amber' : 'bg-steel/15 text-steel'
                      }`}>
                        {clause.risk} Risk
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-soft italic bg-paper/20 p-2 font-mono">{clause.text}</p>
                    <div className="flex items-start gap-1.5 text-xs">
                      {clause.risk !== 'Low' ? (
                        <AlertTriangle size={14} className="text-rust shrink-0 mt-0.5" />
                      ) : (
                        <ShieldCheck size={14} className="text-steel shrink-0 mt-0.5" />
                      )}
                      <span className="text-ink-soft">
                        <strong>AI Assessment:</strong> {clause.assessment}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 border-t border-ink/10 pt-4">
                <button className="border border-ink/15 text-ink-soft hover:bg-ink/5 px-4 py-2 text-xs font-semibold">
                  Download Full PDF
                </button>
                <button className="bg-navy text-white hover:bg-navy-light px-4 py-2 text-xs font-semibold">
                  Request Revision
                </button>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  )
}
