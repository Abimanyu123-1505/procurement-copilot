import { useState, useEffect } from 'react'
import { NavLink, useLocation, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, FolderKanban, Users, FileText, ReceiptText, LogOut,
  ChevronLeft, ChevronRight, HelpCircle, Settings, Bell, Search, Plus, 
  Menu, Sparkles, MessageSquare, ShieldAlert, Award, FileSearch, BarChart3,
  User, CheckCircle2, AlertTriangle, ScrollText, GitPullRequest, HelpCircle as HelpIcon
} from 'lucide-react'

export default function Layout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [showNotificationTray, setShowNotificationTray] = useState(false)
  const [showAiDrawer, setShowAiDrawer] = useState(false)
  const [showCreateMenu, setShowCreateMenu] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  
  // AI assistant drawer state
  const [aiMessages, setAiMessages] = useState([
    { role: 'bot', text: "Hi! I am your quick AI Assistant. Ask me anything, or type 'help'." }
  ])
  const [aiInput, setAiInput] = useState('')
  const [aiTyping, setAiTyping] = useState(false)

  // System notifications
  const [notifications, setNotifications] = useState([
    { id: 1, text: "3 invoices pending approval", time: "5m ago", type: "warning" },
    { id: 2, text: "Vendor compliance expired (ACC)", time: "1h ago", type: "danger" },
    { id: 3, text: "Steel price increased 6% this week", time: "2h ago", type: "info" }
  ])

  const [activeProject, setActiveProject] = useState("Riverside Tower")

  const handleAiSend = () => {
    if (!aiInput.trim()) return
    const userMsg = { role: 'user', text: aiInput }
    setAiMessages(prev => [...prev, userMsg])
    setAiInput('')
    setAiTyping(true)

    setTimeout(() => {
      let reply = "I'm analyzing your request. Try asking 'Compare quotations' or check the full AI Copilot workspace."
      const cleanInput = aiInput.toLowerCase()
      if (cleanInput.includes("cement") || cleanInput.includes("price")) {
        reply = "UltraTech Suppliers is currently the most cost-efficient option for Cement Grade 53 at ₹380/bag."
      } else if (cleanInput.includes("steel") || cleanInput.includes("compare")) {
        reply = "BuildRight Steel offers raw pricing of ₹62/kg, but Metro Infra Supplies (₹66/kg) is recommended due to an 18-day delivery timeline."
      } else if (cleanInput.includes("invoice") || cleanInput.includes("mismatch")) {
        reply = "Invoice INV-2026-1042 has a 6% quantity mismatch and a 10.2% price discrepancy vs the purchase order."
      } else if (cleanInput.includes("help")) {
        reply = "You can ask me to: 'compare steel quotes', 'check invoice discrepancies', or 'find cement prices'."
      }

      setAiMessages(prev => [...prev, { role: 'bot', text: reply }])
      setAiTyping(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen flex paper-texture text-ink relative overflow-hidden">
      
      {/* Sidebar */}
      <aside className={`shrink-0 bg-navy blueprint-grid text-white flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      } border-r border-white/10 z-20`}>
        
        {/* Sidebar Header */}
        <div className="px-4 py-5 border-b border-white/10 flex items-center justify-between">
          {!collapsed && (
            <div>
              <div className="eyebrow text-steel text-[9px]">DRG. NO. PC-2026</div>
              <div className="font-display font-bold text-base leading-tight mt-0.5">
                Procurement Copilot
              </div>
            </div>
          )}
          {collapsed && (
            <div className="mx-auto font-display font-bold text-lg text-steel">PC</div>
          )}
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto space-y-1 scrollbar-thin">
          
          {/* Main items */}
          <NavLink to="/dashboard" className={({ isActive }) => `flex items-center gap-3 px-4 py-2.5 text-xs transition-colors border-l-2 ${
            isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
          }`}>
            <LayoutDashboard size={15} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          <NavLink to="/projects" className={({ isActive }) => `flex items-center gap-3 px-4 py-2.5 text-xs transition-colors border-l-2 ${
            isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
          }`}>
            <FolderKanban size={15} />
            {!collapsed && <span>Projects</span>}
          </NavLink>

          {/* Section: Procurement */}
          <div className="pt-2">
            {!collapsed && <div className="px-4 py-1 text-[9px] eyebrow text-steel/70 font-semibold">Procurement</div>}
            
            <NavLink to="/rfqs" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <GitPullRequest size={14} className="ml-1" />
              {!collapsed && <span>RFQs</span>}
            </NavLink>

            <NavLink to="/purchase-orders" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <FileText size={14} className="ml-1" />
              {!collapsed && <span>Purchase Orders</span>}
            </NavLink>

            <NavLink to="/contracts" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <ScrollText size={14} className="ml-1" />
              {!collapsed && <span>Contracts</span>}
            </NavLink>

            <NavLink to="/invoices" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <ReceiptText size={14} className="ml-1" />
              {!collapsed && <span>Invoice Verification</span>}
            </NavLink>
          </div>

          {/* Section: Vendors */}
          <div className="pt-2">
            {!collapsed && <div className="px-4 py-1 text-[9px] eyebrow text-steel/70 font-semibold">Vendors</div>}
            
            <NavLink to="/vendors" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <Users size={14} className="ml-1" />
              {!collapsed && <span>Vendor Directory</span>}
            </NavLink>
          </div>

          {/* Section: AI Copilot */}
          <div className="pt-2">
            {!collapsed && <div className="px-4 py-1 text-[9px] eyebrow text-steel/70 font-semibold">AI Intelligence</div>}
            
            <NavLink to="/copilot" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <Sparkles size={14} className="ml-1 text-amber" />
              {!collapsed && <span className="text-amber">AI Copilot Chat</span>}
            </NavLink>
          </div>

          {/* Bottom Items */}
          <div className="pt-2 border-t border-white/5">
            <NavLink to="/analytics" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <BarChart3 size={15} />
              {!collapsed && <span>Analytics</span>}
            </NavLink>

            <NavLink to="/documents" className={({ isActive }) => `flex items-center gap-3 px-4 py-2 text-xs transition-colors border-l-2 ${
              isActive ? 'bg-white/10 border-amber text-white font-semibold' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`}>
              <FileSearch size={15} />
              {!collapsed && <span>Documents</span>}
            </NavLink>
          </div>

        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 bg-navy-light/40">
          
          {/* Quick Controls */}
          <div className="flex flex-col text-xs text-white/60 py-1.5 border-b border-white/5">
            <NavLink to="/notifications" className="flex items-center gap-3 px-4 py-1.5 hover:text-white">
              <Bell size={13} />
              {!collapsed && <span className="flex-1">Notifications (5)</span>}
            </NavLink>
            <NavLink to="/settings" className="flex items-center gap-3 px-4 py-1.5 hover:text-white">
              <Settings size={13} />
              {!collapsed && <span>Settings</span>}
            </NavLink>
            <a href="#" onClick={(e) => { e.preventDefault(); alert("Help Center is under development.")}} className="flex items-center gap-3 px-4 py-1.5 hover:text-white">
              <HelpCircle size={13} />
              {!collapsed && <span>Help Center</span>}
            </a>
            <NavLink to="/login" className="flex items-center gap-3 px-4 py-1.5 hover:text-white text-rust/80 hover:text-rust">
              <LogOut size={13} />
              {!collapsed && <span>Sign Out</span>}
            </NavLink>
          </div>

          {/* Collapse Button */}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full py-2 hover:bg-white/5 text-white/50 flex items-center justify-center border-b border-white/5"
          >
            {collapsed ? <ChevronRight size={14} /> : <div className="flex items-center gap-1.5 text-xs"><ChevronLeft size={14} /> Collapse</div>}
          </button>

          {/* User Profile Block */}
          {!collapsed && (
            <div className="p-3.5 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-steel text-white font-bold flex items-center justify-center text-xs">
                AM
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">Abimanyu</div>
                <div className="text-[10px] text-white/40 truncate">Project Manager</div>
              </div>
            </div>
          )}
        </div>

      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Header */}
        <header className="h-14 bg-white border-b border-ink/10 shrink-0 px-6 flex items-center justify-between z-10 shadow-sm">
          
          {/* Left: Menu Toggle + Breadcrumbs/Project Select */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCollapsed(!collapsed)}
              className="text-ink hover:text-steel p-1"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-soft">Project:</span>
              <select
                value={activeProject}
                onChange={(e) => setActiveProject(e.target.value)}
                className="font-semibold text-navy border-none focus:outline-none focus:ring-0 bg-transparent pr-8 py-0 cursor-pointer"
              >
                <option value="Riverside Tower">Riverside Tower</option>
                <option value="BKC Commercial Complex">BKC Commercial</option>
                <option value="Metro Line 3 Phase 1">Metro Line 3</option>
              </select>
            </div>
          </div>

          {/* Middle: Search Box */}
          <div className="hidden md:flex max-w-sm w-full relative">
            <Search className="absolute left-3 top-2 text-ink-soft" size={14} />
            <input
              type="text"
              placeholder="Search Procurement..."
              className="w-full bg-paper/20 border border-ink/10 pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-steel"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  navigate(`/documents?q=${e.target.value}`)
                }
              }}
            />
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            
            {/* Create Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowCreateMenu(!showCreateMenu)}
                className="flex items-center gap-1 bg-navy hover:bg-navy-light text-white text-xs font-semibold px-3 py-1.5"
              >
                <Plus size={13} /> Create
              </button>
              {showCreateMenu && (
                <div className="absolute right-0 mt-1.5 w-40 bg-white border border-ink/10 shadow-lg text-xs py-1 z-50">
                  <Link to="/projects" onClick={() => setShowCreateMenu(false)} className="block px-3 py-1.5 hover:bg-ink/5">New Project</Link>
                  <Link to="/vendors" onClick={() => setShowCreateMenu(false)} className="block px-3 py-1.5 hover:bg-ink/5">Add Vendor</Link>
                  <Link to="/rfqs" onClick={() => setShowCreateMenu(false)} className="block px-3 py-1.5 hover:bg-ink/5">New RFQ</Link>
                </div>
              )}
            </div>

            {/* Notifications Alert Center Button */}
            <div className="relative">
              <button 
                onClick={() => setShowNotificationTray(!showNotificationTray)}
                className="p-2 border border-ink/10 hover:bg-ink/5 relative"
              >
                <Bell size={14} />
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-rust"></span>
              </button>
              
              {showNotificationTray && (
                <div className="absolute right-0 mt-1.5 w-72 bg-white border border-ink/10 shadow-lg py-2 z-50">
                  <div className="px-3 pb-2 border-b border-ink/10 flex justify-between items-center">
                    <span className="eyebrow text-xs">Alerts &amp; Updates</span>
                    <Link to="/notifications" onClick={() => setShowNotificationTray(false)} className="text-[10px] text-steel hover:underline">View all</Link>
                  </div>
                  <div className="divide-y divide-ink/10 max-h-60 overflow-y-auto">
                    {notifications.map(n => (
                      <div key={n.id} className="p-2 px-3 hover:bg-ink/5 text-xs">
                        <div className="font-medium text-navy">{n.text}</div>
                        <div className="text-[9px] text-ink-soft font-mono mt-0.5">{n.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* AI Assistant Floating Drawer Toggle */}
            <button 
              onClick={() => setShowAiDrawer(!showAiDrawer)}
              className="flex items-center gap-1.5 bg-amber hover:opacity-95 text-white text-xs font-semibold px-3 py-1.5"
            >
              <MessageSquare size={13} /> AI Assistant
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="h-8 w-8 rounded-full border border-ink/10 flex items-center justify-center hover:bg-ink/5"
              >
                <User size={15} />
              </button>
              {showProfileMenu && (
                <div className="absolute right-0 mt-1.5 w-40 bg-white border border-ink/10 shadow-lg text-xs py-1 z-50">
                  <div className="px-3 py-1.5 border-b border-ink/10 text-ink-soft">Signed in as <strong>Abimanyu</strong></div>
                  <Link to="/settings" onClick={() => setShowProfileMenu(false)} className="block px-3 py-1.5 hover:bg-ink/5">Settings</Link>
                  <Link to="/login" onClick={() => setShowProfileMenu(false)} className="block px-3 py-1.5 hover:bg-ink/5 text-rust">Sign Out</Link>
                </div>
              )}
            </div>

          </div>

        </header>

        {/* Content Container */}
        <div className="flex-1 overflow-y-auto relative">
          {children}
        </div>

        {/* Side AI Drawer */}
        {showAiDrawer && (
          <div className="absolute top-14 right-0 bottom-0 w-80 bg-white border-l border-ink/15 shadow-xl flex flex-col z-30 transition-all duration-300 animate-slide-in">
            
            <div className="p-3.5 bg-navy text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold font-display">
                <Sparkles size={14} className="text-amber" /> Quick AI Agent
              </div>
              <button onClick={() => setShowAiDrawer(false)} className="text-white/70 hover:text-white text-xs">Close</button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-paper/10 scrollbar-thin">
              {aiMessages.map((m, idx) => (
                <div key={idx} className={`flex gap-2 text-xs ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`p-2 border rounded-sm leading-relaxed max-w-[85%] ${
                    m.role === 'user' ? 'bg-amber/10 border-amber/30 text-navy' : 'bg-white border-ink/10 text-ink'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {aiTyping && (
                <div className="text-[10px] text-ink-soft font-mono flex items-center gap-1">
                  <span className="animate-pulse">Thinking...</span>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-ink/15 bg-white flex gap-1.5 shrink-0">
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAiSend()}
                placeholder="Ask steel price, quote info..."
                className="flex-1 border border-ink/20 px-2.5 py-1.5 text-xs focus:outline-none focus:border-steel bg-white"
              />
              <button 
                onClick={handleAiSend}
                className="bg-navy text-white px-3 py-1.5 font-semibold text-xs"
              >
                Send
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  )
}
