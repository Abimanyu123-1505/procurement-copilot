import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, MessageSquare, Plus, ChevronRight, User, Bot, Loader2 } from 'lucide-react'

const SUGGESTIONS = [
  { text: "Find cheapest cement vendor", detail: "Scans recent bids for OPC and PPC Cement." },
  { text: "Compare quotations for TMT bars", detail: "Compares BuildRight, Metro, and Apex quotes." },
  { text: "Summarize invoice discrepancies", detail: "Finds quantity and price mismatches." },
  { text: "Predict project steel cost", detail: "Calculates cost trend forecasts." },
  { text: "Check for invoice fraud / risk", detail: "Highlights duplicates or inflated pricing." }
]

const RESPONSES = {
  "find cheapest cement vendor": `Scanned **3 recent bids** for OPC Cement Grade 53:

1. **UltraTech Suppliers:** ₹380 per bag (Delivery: 3 days, Rating: 4.8) — **RECOMMENDED**
2. **Ambuja Trade Corp:** ₹395 per bag (Delivery: 2 days, Rating: 4.6)
3. **ACC Building Tech:** ₹410 per bag (Delivery: 5 days, Rating: 4.2)

**AI Recommendation:** Award to **UltraTech Suppliers** as they are the cheapest and hold the highest performance rating of 4.8.`,

  "compare quotations for tmt bars": `Here is the AI quotation matrix for **5,000 tons of TMT Steel Bars Fe500 12mm**:

| Vendor | Unit Price | Total Value | Delivery Time | Risk Level | Overall Score |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **BuildRight Steel Co.** | ₹62.00 | ₹3,10,000 | 45 days | High Risk | 62.5 / 100 |
| **Metro Infra Supplies** | ₹66.00 | ₹3,30,000 | 18 days | Low Risk | **78.6 / 100** |
| **Apex Construction Materials** | ₹74.00 | ₹3,70,000 | 25 days | Low Risk | 72.1 / 100 |

**AI Insight:** Metro Infra Supplies is recommended. The 6.5% cost increase compared to BuildRight is offset by a **27-day faster delivery timeline** and cleaner contract clauses.`,

  "summarize invoice discrepancies": `Found **2 discrepancies** on invoice \`INV-2026-1042\` from **Metro Infra Supplies**:

* **Quantity Mismatch:** PO quantity was **5,000.0**, but invoice requests payment for **4,700.0** (a 6.0% decrease).
* **Price Mismatch:** Expected payment of **₹3,89,400.00** (including 18% tax on ₹3,30,000), but invoiced amount is **₹3,49,800.00** (a 10.2% difference).

**Risk Level:** Moderate. Mismatches appear to be administrative corrections due to short delivery, but manual review is required before approval.`,

  "predict project steel cost": `### TMT Steel Cost Forecasting (Q3/Q4 2026)

Based on seasonal demand, logistics indexes, and global coal/iron ore futures:
* **Current Spot Price:** ₹66/kg (TMT Fe500 12mm)
* **Short-Term Trend:** Steel prices are predicted to rise by **5% - 7%** over the next 45 days due to logistics cost spikes.
* **Forecasted Cost for 100 Tons:** ₹68,00,000 - ₹71,00,000 (currently ₹66,00,000).

**Recommendation:** Procure 80% of your steel requirements for the next 6 months immediately to hedge against this price hike.`,

  "check for invoice fraud / risk": `Running fraud risk assessment across active vendors:

1. **BuildRight Steel Co. (CON-2026-0018):**
   * *Flag:* Reused invoice number sequence detected.
   * *Flag:* Inflated invoice pricing (1.5x expected PO value).
   * *AI Risk Score:* **52/100 (High Risk)**
2. **Metro Infra Supplies (CON-2026-0042):**
   * *Status:* No duplicate or anomaly indicators.
   * *AI Risk Score:* **16/100 (Low Risk)**

*Action Suggested: Hold approvals for BuildRight Steel Co. and run secondary verification.*`
}

export default function AICopilot() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hello! I am your AI Procurement Copilot. Ask me to find vendors, check compliance, compare quotes, summarize contracts, or predict costs." }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (textToSend) => {
    if (!textToSend.trim()) return
    
    // User message
    const userMsg = { role: 'user', text: textToSend }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)

    // Simulate AI response delay
    setTimeout(() => {
      const query = textToSend.toLowerCase().replace(/[?.!]/g, "").trim()
      let answer = "I'm sorry, I don't have a pre-loaded forecast or result for that query in this prototype. Try one of the quick suggestions in the sidebar!"
      
      // Match key terms
      for (const [k, v] of Object.entries(RESPONSES)) {
        if (query.includes(k) || k.includes(query)) {
          answer = v
          break
        }
      }

      setMessages(prev => [...prev, { role: 'bot', text: answer }])
      setTyping(false)
    }, 1200)
  }

  return (
    <div className="p-8 max-w-6xl mx-auto h-[calc(100vh-100px)] flex flex-col">
      <header className="mb-6">
        <div className="eyebrow">ASSISTANT · MODULE 08</div>
        <h1 className="font-display font-bold text-3xl mt-1 flex items-center gap-2">
          <Sparkles className="text-steel" /> AI Copilot Workspace
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
        
        {/* Left Side: Prompt Suggestions */}
        <div className="space-y-4 lg:col-span-1 flex flex-col min-h-0">
          <div className="eyebrow text-ink-soft">Ask AI Copilot</div>
          <div className="space-y-2 overflow-y-auto flex-1 pr-2">
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSend(s.text)}
                className="w-full text-left ledger-card p-3 border border-ink/15 hover:border-steel bg-white hover:bg-steel/5 transition-colors group flex items-start gap-2"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-navy group-hover:text-steel truncate">{s.text}</div>
                  <div className="text-[10px] text-ink-soft mt-0.5 leading-snug">{s.detail}</div>
                </div>
                <ChevronRight size={13} className="text-ink-soft mt-1" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Chatbox Workspace */}
        <div className="lg:col-span-3 flex flex-col border border-ink/15 bg-white shadow-sm rounded-sm overflow-hidden min-h-0">
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3 text-sm max-w-[85%] ${
                  m.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                <div className={`p-2 h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  m.role === 'user' ? 'bg-amber text-white' : 'bg-navy text-white'
                }`}>
                  {m.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                
                <div className={`p-3.5 border ${
                  m.role === 'user' 
                    ? 'bg-amber/10 border-amber/35 text-navy font-medium rounded-tr-none' 
                    : 'bg-paper/30 border-ink/10 text-ink rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed text-xs">{m.text}</p>
                </div>
              </div>
            ))}
            
            {typing && (
              <div className="flex gap-3 text-sm max-w-[85%]">
                <div className="p-2 h-8 w-8 rounded-full flex items-center justify-center shrink-0 bg-navy text-white">
                  <Bot size={14} />
                </div>
                <div className="p-3 bg-paper/30 border border-ink/10 rounded-sm rounded-tl-none flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-steel" />
                  <span className="text-xs text-ink-soft font-mono">Generating response...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Typing Input */}
          <div className="border-t border-ink/15 p-3.5 bg-paper/10 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
              placeholder="Ask anything (e.g. 'Compare quotations for TMT bars')..."
              className="flex-1 border border-ink/20 px-3 py-2 text-xs focus:outline-none focus:border-steel bg-white"
            />
            <button
              onClick={() => handleSend(input)}
              disabled={!input.trim()}
              className="bg-navy hover:bg-navy-light text-white p-2.5 px-4 font-semibold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-40"
            >
              <Send size={12} /> Send
            </button>
          </div>

        </div>

      </div>
    </div>
  )
}
