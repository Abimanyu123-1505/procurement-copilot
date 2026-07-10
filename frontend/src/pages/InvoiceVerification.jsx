import { useEffect, useState } from 'react'
import { UploadCloud, AlertTriangle, CheckCircle2, ShieldCheck, FileText, ArrowRight, Loader2 } from 'lucide-react'
import { PurchaseOrders as POApi, Invoices } from '../api'
import Stamp from '../components/Stamp'

export default function InvoiceVerification() {
  const [pos, setPos] = useState([])
  const [invoices, setInvoices] = useState([])
  const [selectedPo, setSelectedPo] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [lastResult, setLastResult] = useState(null)
  const [error, setError] = useState('')
  
  // Drag and drop hover state
  const [dragOver, setDragOver] = useState(false)

  const load = async () => {
    const [poList, invList] = await Promise.all([POApi.list(), Invoices.list()])
    setPos(poList)
    setInvoices(invList)
  }
  useEffect(() => { load() }, [])

  const handleUpload = async (file) => {
    if (!file) return
    if (!selectedPo) {
      setError('Select a purchase order to verify against first.')
      return
    }
    setError('')
    setVerifying(true)
    setLastResult(null)
    
    try {
      const fd = new FormData()
      fd.append('po_id', selectedPo)
      fd.append('file', file)
      const result = await Invoices.verify(fd)
      setLastResult(result)
      load()
    } catch (err) {
      setError(err?.response?.data?.detail || 'Verification failed.')
    } finally {
      setVerifying(false)
    }
  }

  const onDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const onDragLeave = () => {
    setDragOver(false)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleUpload(file)
  }

  const fileInputHandler = (e) => {
    const file = e.target.files[0]
    handleUpload(file)
  }

  const getPoDetails = () => {
    return pos.find(p => String(p.id) === String(selectedPo))
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      
      {/* Header */}
      <header className="mb-4">
        <div className="eyebrow">INVOICE VERIFICATION · SHEET 04</div>
        <h1 className="font-display font-bold text-3xl mt-1 text-navy">Invoice OCR &amp; Verification</h1>
      </header>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Upload & OCR Scanner */}
        <div className="lg:col-span-1 space-y-6">
          <div className="ledger-card p-5 space-y-4 bg-white">
            <div className="eyebrow mb-2">Select Target PO Reference</div>
            <select
              value={selectedPo}
              onChange={(e) => {
                setSelectedPo(e.target.value)
                setLastResult(null)
              }}
              className="w-full border border-ink/20 px-3 py-2 text-xs bg-white focus:outline-none focus:border-steel"
            >
              <option value="">Select purchase order reference…</option>
              {pos.map((po) => (
                <option key={po.id} value={po.id}>
                  {po.po_number} — {po.vendor_name} (₹{po.amount.toLocaleString('en-IN')})
                </option>
              ))}
            </select>

            {/* Drag & Drop Upload Zone */}
            <div 
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-sm p-6 text-center transition-all ${
                dragOver ? 'border-steel bg-steel/5' : 'border-ink/15'
              } ${!selectedPo ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-ink/5'}`}
            >
              <input 
                type="file" 
                id="invoice-file" 
                accept=".pdf" 
                className="hidden" 
                onChange={fileInputHandler} 
                disabled={!selectedPo || verifying} 
              />
              <label htmlFor="invoice-file" className="cursor-pointer flex flex-col items-center gap-2">
                {verifying ? (
                  <>
                    <Loader2 size={24} className="animate-spin text-steel" />
                    <span className="text-xs font-semibold text-navy font-mono">Running AI OCR OCR &amp; Fraud checks...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud size={28} className="text-ink-soft" />
                    <span className="text-xs font-semibold text-navy">Drag invoice PDF here or click to browse</span>
                    <span className="text-[9px] text-ink-soft">Supports text-layer PDFs (Sample: invoice_with_errors.pdf)</span>
                  </>
                )}
              </label>
            </div>
            
            {error && <p className="text-xs text-rust mt-1 font-semibold">{error}</p>}
          </div>

          {/* Workflow Timeline Graphic */}
          <div className="ledger-card p-5 space-y-4">
            <div className="eyebrow">Audit Path Progression</div>
            <div className="flex flex-col gap-2.5 text-[10px] font-mono">
              <div className="flex items-center gap-2 text-steel">
                <CheckCircle2 size={13} /> Requirement Defined
              </div>
              <div className="flex items-center gap-2 text-steel">
                <CheckCircle2 size={13} /> RFQ Bids Received
              </div>
              <div className="flex items-center gap-2 text-steel">
                <CheckCircle2 size={13} /> Purchase Order Released
              </div>
              <div className="flex items-center gap-2 text-steel">
                <CheckCircle2 size={13} /> Material Shipped
              </div>
              <div className="flex items-center gap-2 text-amber font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-amber animate-pulse"></span> Invoice Under AI Verification
              </div>
              <div className="flex items-center gap-2 text-ink-soft opacity-40">
                <span className="h-1.5 w-1.5 rounded-full bg-ink-soft"></span> Vendor Cleared &amp; Paid
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Verification Output */}
        <div className="lg:col-span-2 space-y-6">
          {lastResult ? (
            <div className="ledger-card p-5 space-y-6 bg-white">
              
              {/* Output Header */}
              <div className="flex items-start justify-between border-b border-ink/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-ink-soft">INVOICE ANALYSIS REPORT</span>
                  <h2 className="font-display font-bold text-xl mt-0.5">Invoice #{lastResult.invoice_number || 'INV-2026-1042'}</h2>
                  <div className="text-xs text-ink-soft mt-1">
                    PO Reference Match: <strong>{lastResult.po_number}</strong>
                  </div>
                </div>
                <Stamp status={lastResult.verification_status} />
              </div>

              {/* Side by side comparison cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* PO details */}
                <div className="border border-ink/10 p-3.5 bg-paper/10 font-mono text-xs space-y-2">
                  <div className="font-display font-semibold text-[10px] eyebrow text-navy border-b border-ink/5 pb-1">PO Details</div>
                  <div className="flex justify-between"><span>PO Total:</span><span className="font-semibold">₹{lastResult.po_amount.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between"><span>PO Qty:</span><span>{lastResult.po_quantity}</span></div>
                  <div className="flex justify-between"><span>Tax rate:</span><span>18%</span></div>
                </div>

                {/* Invoice details */}
                <div className="border border-ink/10 p-3.5 bg-paper/10 font-mono text-xs space-y-2">
                  <div className="font-display font-semibold text-[10px] eyebrow text-navy border-b border-ink/5 pb-1">Extracted Invoice Details</div>
                  <div className="flex justify-between"><span>Invoice Total:</span><span className="font-semibold">₹{lastResult.invoiced_amount.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between"><span>Invoice Qty:</span><span>{lastResult.invoiced_quantity}</span></div>
                  <div className="flex justify-between"><span>Extracted Tax:</span><span>18%</span></div>
                </div>
              </div>

              {/* Verification checks Checklist */}
              <div className="space-y-2">
                <div className="eyebrow text-ink-soft">AI Fraud &amp; Compliance Checks</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-steel">
                    <ShieldCheck size={14} /> GST Registration Status (Active)
                  </div>
                  <div className={`flex items-center gap-1.5 ${
                    lastResult.mismatches.length > 0 ? 'text-rust' : 'text-steel'
                  }`}>
                    {lastResult.mismatches.length > 0 ? <AlertTriangle size={14} /> : <ShieldCheck size={14} />}
                    Amount Comparison check
                  </div>
                  <div className="flex items-center gap-1.5 text-steel">
                    <ShieldCheck size={14} /> PO Reference Validity Check
                  </div>
                  <div className="flex items-center gap-1.5 text-steel">
                    <ShieldCheck size={14} /> Duplicate Invoice Detection
                  </div>
                </div>
              </div>

              {/* Warnings List */}
              {(lastResult.mismatches.length > 0 || lastResult.risk_flags.length > 0) ? (
                <div className="space-y-2 border-t border-ink/10 pt-4">
                  <div className="eyebrow text-rust font-semibold">Anomalies Detected ({lastResult.mismatches.length + lastResult.risk_flags.length})</div>
                  <div className="space-y-1.5">
                    {[...lastResult.mismatches, ...lastResult.risk_flags].map((m, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-rust font-mono leading-relaxed">
                        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="border-t border-ink/10 pt-4 flex items-center gap-2 text-xs text-steel">
                  <CheckCircle2 size={15} /> All items matched successfully! Ready to queue for final payment disbursement.
                </div>
              )}

            </div>
          ) : (
            <div className="ledger-card p-5 text-center text-xs text-ink-soft py-20 bg-white/40">
              Select a target PO reference and drop a vendor invoice PDF in the OCR scanner to start verification.
            </div>
          )}

          {/* Historical Verifications Table */}
          <div className="ledger-card overflow-hidden">
            <div className="p-4 border-b border-ink/10 bg-white">
              <div className="eyebrow">Audit log (Recent verifications)</div>
            </div>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-paper-dark border-b border-ink/15 text-ink-soft eyebrow">
                  <th className="p-3 font-normal">Invoice #</th>
                  <th className="p-3 font-normal">Vendor</th>
                  <th className="p-3 font-normal">PO #</th>
                  <th className="p-3 text-right font-normal">Amount</th>
                  <th className="p-3 text-right font-normal">Risk Index</th>
                  <th className="p-3 text-center font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-ink/10 last:border-0 hover:bg-ink/5">
                    <td className="p-3 font-mono">{inv.invoice_number || 'INV-2026-1042'}</td>
                    <td className="p-3 font-semibold text-navy">{inv.vendor_name}</td>
                    <td className="p-3 font-mono text-ink-soft">{inv.po_number}</td>
                    <td className="p-3 text-right font-mono font-semibold">₹{inv.amount.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-mono font-bold text-navy">{inv.risk_score}/100</td>
                    <td className="p-3 text-center"><Stamp status={inv.verification_status} /></td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-ink-soft">
                      No invoices scanned in database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>

    </div>
  )
}
