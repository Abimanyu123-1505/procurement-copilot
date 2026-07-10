import { useState } from 'react'
import { Sparkles, Sliders, Shield, Save } from 'lucide-react'

export default function Settings() {
  const [weights, setWeights] = useState({
    price: 30,
    delivery: 20,
    quality: 20,
    warranty: 10,
    risk: 10,
    history: 10
  })

  const [ocrAutoApprove, setOcrAutoApprove] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSave = (e) => {
    e.preventDefault()
    // Verify weights sum to 100%
    const total = Object.values(weights).reduce((a, b) => a + b, 0)
    if (total !== 100) {
      alert(`Invalid Configuration! Criteria weights must sum to exactly 100%. Currently they sum to ${total}%.`);
      return
    }
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2500)
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <header className="mb-4">
        <div className="eyebrow">SYSTEM · MODULE 11</div>
        <h1 className="font-display font-bold text-3xl mt-1">Control Settings</h1>
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Weight Allocation Panel */}
        <div className="ledger-card p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-ink/10 pb-3">
            <Sliders className="text-steel" size={18} />
            <h2 className="font-display font-semibold text-base text-navy">Weighted scoring algorithm configuration</h2>
          </div>
          
          <p className="text-xs text-ink-soft leading-relaxed">
            Configure how the AI recommendation engine scores competing vendor bids. Adjust weights to fit your current procurement strategy (e.g., lower price weight if delivery timing is critical). Total weights must sum to 100%.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {Object.keys(weights).map((k) => (
              <div key={k} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="capitalize">{k} Weight</span>
                  <span>{weights[k]}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  step="5"
                  value={weights[k]}
                  onChange={(e) => setWeights({ ...weights, [k]: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-paper-dark accent-steel cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="border-t border-ink/10 pt-3 flex justify-between items-center text-xs font-mono">
            <span>Cumulative Weight:</span>
            <span className={`font-bold ${
              Object.values(weights).reduce((a, b) => a + b, 0) === 100 ? 'text-steel' : 'text-rust'
            }`}>
              {Object.values(weights).reduce((a, b) => a + b, 0)}% / 100%
            </span>
          </div>
        </div>

        {/* AI & Automation Features */}
        <div className="ledger-card p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-ink/10 pb-3">
            <Shield className="text-steel" size={18} />
            <h2 className="font-display font-semibold text-base text-navy">AI Auto-Approval Thresholds</h2>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div>
              <div className="font-medium text-xs">OCR Auto-Approval Suggestions</div>
              <p className="text-[10px] text-ink-soft">Enables smart auto-approvals for low-risk invoices matching POs within 1% variance.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={ocrAutoApprove} 
                onChange={(e) => setOcrAutoApprove(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-9 h-5 bg-paper-dark peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-steel"></div>
            </label>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center gap-3">
          <button 
            type="submit"
            className="flex items-center gap-1.5 bg-navy text-white px-5 py-2.5 font-display text-sm font-semibold hover:bg-navy-light transition-all shadow-sm"
          >
            <Save size={14} /> Save Configuration
          </button>
          
          {saveSuccess && (
            <span className="text-xs text-steel font-mono font-semibold flex items-center gap-1">
              <Sparkles size={13} /> Settings saved successfully!
            </span>
          )}
        </div>

      </form>
    </div>
  )
}
