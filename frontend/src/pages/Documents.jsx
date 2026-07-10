import { useState } from 'react'
import { Folder, FileText, Search, Download, Trash, Eye, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react'

export default function Documents() {
  const [activeFolder, setActiveFolder] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDoc, setSelectedDoc] = useState(null)

  const folders = ['All', 'Contracts', 'Invoices', 'Purchase Orders', 'Compliance']

  const documents = [
    { id: 1, name: "vendor_a_quotation.pdf", category: "Contracts", type: "Quotation", date: "08 Jul 2026", size: "124 KB", vendor: "BuildRight Steel Co.", tags: ["High Risk", "Steel"] },
    { id: 2, name: "vendor_b_quotation.pdf", category: "Contracts", type: "Quotation", date: "08 Jul 2026", size: "118 KB", vendor: "Metro Infra Supplies", tags: ["Preferred", "Steel"] },
    { id: 3, name: "vendor_c_quotation.pdf", category: "Contracts", type: "Quotation", date: "08 Jul 2026", size: "116 KB", vendor: "Apex Construction Materials", tags: ["Trusted", "Steel"] },
    { id: 4, name: "invoice_with_errors.pdf", category: "Invoices", type: "Invoice", date: "08 Jul 2026", size: "82 KB", vendor: "Metro Infra Supplies", tags: ["Discrepancy Detected"] },
    { id: 5, name: "ISO_9001_Certification.pdf", category: "Compliance", type: "Certificate", date: "01 Jul 2026", size: "342 KB", vendor: "Apex Construction Materials", tags: ["Valid"] },
    { id: 6, name: "PO-202607-40263.pdf", category: "Purchase Orders", type: "PO", date: "08 Jul 2026", size: "94 KB", vendor: "Metro Infra Supplies", tags: ["Approved"] }
  ]

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          doc.vendor.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFolder = activeFolder === 'All' || doc.category === activeFolder
    return matchesSearch && matchesFolder
  })

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <header className="mb-4">
        <div className="eyebrow">VAULT · MODULE 10</div>
        <h1 className="font-display font-bold text-3xl mt-1">Documents Repository</h1>
      </header>

      {/* Folders & Search Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 text-ink-soft" size={15} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documents by filename or vendor..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-ink/20 focus:outline-none focus:border-steel bg-white"
          />
        </div>

        {/* Folder Selectors */}
        <div className="md:col-span-2 flex gap-1 overflow-x-auto">
          {folders.map(f => (
            <button
              key={f}
              onClick={() => setActiveFolder(f)}
              className={`px-3 py-2 text-xs font-mono font-semibold whitespace-nowrap border transition-all ${
                activeFolder === f ? 'bg-navy border-navy text-white' : 'border-ink/15 text-ink-soft bg-white hover:bg-ink/5'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Documents Table */}
        <div className="lg:col-span-2 space-y-3">
          <div className="ledger-card overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-paper-dark border-b border-ink/15 text-ink-soft eyebrow">
                  <th className="p-3 font-normal">Document Name</th>
                  <th className="p-3 font-normal">Type</th>
                  <th className="p-3 font-normal">Uploaded Date</th>
                  <th className="p-3 font-normal">Size</th>
                  <th className="p-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.map((doc) => (
                  <tr 
                    key={doc.id} 
                    onClick={() => setSelectedDoc(doc)}
                    className={`border-b border-ink/10 last:border-0 hover:bg-ink/5 cursor-pointer transition-all ${
                      selectedDoc?.id === doc.id ? 'bg-steel/5' : ''
                    }`}
                  >
                    <td className="p-3 font-semibold flex items-center gap-2">
                      <FileText size={15} className="text-steel shrink-0" />
                      <span className="truncate max-w-[200px]">{doc.name}</span>
                    </td>
                    <td className="p-3 font-mono text-ink-soft">{doc.type}</td>
                    <td className="p-3 font-mono text-ink-soft">{doc.date}</td>
                    <td className="p-3 font-mono text-ink-soft">{doc.size}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2" onClick={e => e.stopPropagation()}>
                        <button 
                          onClick={() => setSelectedDoc(doc)}
                          className="text-steel hover:underline text-[10px]"
                        >
                          Details
                        </button>
                        <a 
                          href="#"
                          onClick={e => { e.preventDefault(); alert(`Downloading file: ${doc.name}`)}}
                          className="text-ink hover:underline text-[10px]"
                        >
                          Download
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredDocs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-ink-soft">
                      No documents found in this directory.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Document Preview Drawer */}
        <div className="lg:col-span-1">
          {selectedDoc ? (
            <div className="ledger-card p-5 space-y-4">
              <div className="flex items-start gap-2 border-b border-ink/10 pb-3">
                <FileText size={22} className="text-steel mt-1 shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-sm truncate">{selectedDoc.name}</h3>
                  <div className="text-[10px] text-ink-soft font-mono mt-0.5">Category: {selectedDoc.category}</div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-ink-soft">Vendor Scope:</span>
                  <div className="font-medium">{selectedDoc.vendor}</div>
                </div>
                <div>
                  <span className="text-ink-soft">Upload Info:</span>
                  <div className="font-mono text-[10px]">{selectedDoc.date} · {selectedDoc.size}</div>
                </div>
                <div>
                  <span className="text-ink-soft">AI Tagging &amp; Classification:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedDoc.tags.map((t, idx) => (
                      <span key={idx} className={`px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                        t.includes('High Risk') || t.includes('Discrepancy') ? 'bg-rust/15 text-rust' :
                        t.includes('Approved') || t.includes('Trusted') || t.includes('Preferred') ? 'bg-steel/15 text-steel' :
                        'bg-ink/10 text-ink-soft'
                      }`}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-paper/30 border border-ink/10 p-3 rounded-sm">
                <div className="font-semibold text-[10px] eyebrow text-navy mb-1.5">OCR Extracted Text Snippet</div>
                <p className="text-[10px] text-ink-soft font-mono leading-relaxed max-h-36 overflow-y-auto">
                  {selectedDoc.type === 'Invoice' ? (
                    `INVOICE\nInvoice Number: INV-2026-1042\nVendor: Metro Infra Supplies\nQuantity: 4700.0\nTotal Amount: Rs. 349800.00\nTax: 18%\nPO Mismatches Detected.`
                  ) : selectedDoc.type === 'Quotation' ? (
                    `VENDOR QUOTATION\nMaterial: TMT Steel Bars Fe500 12mm\nQuantity: 5000\nUnit Price: Rs. 66.00\nTotal Amount: Rs. 330000.00\nWarranty: 18 months\nDelivery: 18 days`
                  ) : (
                    `ISO 9001:2015 Quality Management System Certification. Certificate Number: QMS-8394-BK.\nValid Until: 30 Dec 2027.\nRegistered Entity: Apex Construction Materials.`
                  )}
                </p>
              </div>

              <button 
                onClick={() => alert(`Downloading: ${selectedDoc.name}`)}
                className="w-full flex items-center justify-center gap-1.5 bg-navy text-white text-xs font-semibold py-2 hover:bg-navy-light"
              >
                <Download size={13} /> Download File
              </button>
            </div>
          ) : (
            <div className="ledger-card p-5 text-center text-xs text-ink-soft py-14">
              Select any document in the list to view its AI tagging index, OCR text extraction, and metadata preview.
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
