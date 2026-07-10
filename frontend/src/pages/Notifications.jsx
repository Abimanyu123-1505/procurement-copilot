import { useState } from 'react'
import { Bell, Info, ShieldAlert, Sparkles, Receipt, FileText, CheckCircle2, Trash2 } from 'lucide-react'

export default function Notifications() {
  const [alerts, setAlerts] = useState([
    { id: 1, type: "price", title: "Steel price index alert", desc: "Average steel market prices increased by 6.2% over the last 14 days in regional yards.", time: "10 mins ago", unread: true },
    { id: 2, type: "fraud", title: "Invoice risk flag triggered", desc: "Invoice INV-2026-1042 from Metro Infra Supplies was flagged for review due to price and quantity mismatch.", time: "1 hour ago", unread: true },
    { id: 3, type: "system", title: "Vendor portal update", desc: "BuildRight Steel Co. has been added to your Active Vendors list.", time: "2 hours ago", unread: false },
    { id: 4, type: "approval", title: "Purchase Order auto-approved", desc: "PO-202607-40263 was approved and stamped with the digital signature block.", time: "4 hours ago", unread: false },
    { id: 5, type: "expiry", title: "Contract expiration reminder", desc: "Contract CON-2026-0018 with BuildRight Steel Co. will expire in 4 days.", time: "1 day ago", unread: false }
  ])

  const clearAll = () => setAlerts([])
  const markAllRead = () => setAlerts(alerts.map(a => ({ ...a, unread: false })))

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <div className="eyebrow">ALERT CENTRE · MODULE 12</div>
          <h1 className="font-display font-bold text-3xl mt-1">Notification Center</h1>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={markAllRead} 
            className="text-xs border border-ink/15 text-ink-soft hover:bg-ink/5 px-3 py-1.5 font-semibold"
          >
            Mark all read
          </button>
          <button 
            onClick={clearAll} 
            className="text-xs text-rust hover:underline flex items-center gap-1 px-3 py-1.5"
          >
            <Trash2 size={13} /> Clear all
          </button>
        </div>
      </header>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div 
            key={alert.id}
            className={`ledger-card p-4 flex gap-3.5 transition-all border ${
              alert.unread ? 'border-l-4 border-l-steel bg-steel/5' : 'border-ink/15'
            }`}
          >
            <div className={`p-2.5 h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
              alert.type === 'price' ? 'bg-amber/15 text-amber-600' :
              alert.type === 'fraud' ? 'bg-rust/15 text-rust' :
              alert.type === 'approval' ? 'bg-emerald-50 text-emerald-700' : 'bg-paper-dark text-ink-soft'
            }`}>
              {alert.type === 'price' ? <Sparkles size={16} /> :
               alert.type === 'fraud' ? <ShieldAlert size={16} /> :
               alert.type === 'approval' ? <CheckCircle2 size={16} /> :
               alert.type === 'expiry' ? <FileText size={16} /> : <Info size={16} />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy truncate">{alert.title}</span>
                <span className="text-[10px] font-mono text-ink-soft whitespace-nowrap">{alert.time}</span>
              </div>
              <p className="text-xs text-ink-soft mt-1 leading-relaxed">{alert.desc}</p>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="text-center py-12 text-ink-soft text-sm">
            All caught up! No notifications or alerts.
          </div>
        )}
      </div>
    </div>
  )
}
