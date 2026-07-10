import { useEffect, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, 
  CartesianGrid, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  AreaChart, Area
} from 'recharts'
import { 
  IndianRupee, Users, Clock, ShieldAlert, TrendingDown, Sparkles, 
  TrendingUp, Award, Calendar, AlertTriangle, MessageSquare, ShieldCheck, ChevronRight
} from 'lucide-react'
import { Dashboard as DashboardApi } from '../api'
import Stamp from '../components/Stamp'
import { Link, useNavigate } from 'react-router-dom'

const SPARKLINE_DATA = [
  { pv: 2400 }, { pv: 1398 }, { pv: 9800 }, { pv: 3908 }, { pv: 4800 }, { pv: 3800 }, { pv: 4300 }
]

const MONTHLY_SERIES = {
  Weekly: [
    { name: 'W1', Spend: 45000, Budget: 50000, Forecast: 47000 },
    { name: 'W2', Spend: 52000, Budget: 50000, Forecast: 51000 },
    { name: 'W3', Spend: 48000, Budget: 50000, Forecast: 49000 },
    { name: 'W4', Spend: 61000, Budget: 50000, Forecast: 58000 }
  ],
  Monthly: [
    { name: 'Jan', Spend: 120000, Budget: 150000, Forecast: 130000 },
    { name: 'Feb', Spend: 145000, Budget: 150000, Forecast: 140000 },
    { name: 'Mar', Spend: 180000, Budget: 160000, Forecast: 175000 },
    { name: 'Apr', Spend: 110000, Budget: 160000, Forecast: 120000 },
    { name: 'May', Spend: 195000, Budget: 180000, Forecast: 190000 },
    { name: 'Jun', Spend: 230000, Budget: 200000, Forecast: 225000 }
  ],
  Quarterly: [
    { name: 'Q1', Spend: 445000, Budget: 460000, Forecast: 445000 },
    { name: 'Q2', Spend: 535000, Budget: 540000, Forecast: 535000 },
    { name: 'Q3', Spend: 610000, Budget: 580000, Forecast: 620000 },
    { name: 'Q4', Spend: 680000, Budget: 650000, Forecast: 670000 }
  ],
  Yearly: [
    { name: '2023', Spend: 1500000, Budget: 1600000, Forecast: 1550000 },
    { name: '2024', Spend: 1850000, Budget: 1800000, Forecast: 1820000 },
    { name: '2025', Spend: 2100000, Budget: 2000000, Forecast: 2050000 },
    { name: '2026', Spend: 2450000, Budget: 2400000, Forecast: 2420000 }
  ]
}

const RISK_RADAR = [
  { subject: 'Fraud', A: 12, fullMark: 100 },
  { subject: 'Delivery', A: 34, fullMark: 100 },
  { subject: 'Quality', A: 20, fullMark: 100 },
  { subject: 'Compliance', A: 10, fullMark: 100 },
  { subject: 'Financial Health', A: 15, fullMark: 100 }
]

function Sparkline() {
  return (
    <ResponsiveContainer width={60} height={20}>
      <LineChart data={SPARKLINE_DATA}>
        <Line type="monotone" dataKey="pv" stroke="#4A7A96" strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

function KpiCard({ icon: Icon, label, value, change, changeType, accent }) {
  return (
    <div className="ledger-card p-4 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <span className="text-[10px] eyebrow text-ink-soft">{label}</span>
        <div className="p-1.5 rounded-sm" style={{ background: `${accent}15`, color: accent }}>
          <Icon size={14} />
        </div>
      </div>
      <div className="mt-2.5">
        <span className="font-display font-bold text-xl text-navy">{value}</span>
      </div>
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-ink/5">
        <Sparkline />
        <span className={`text-[9px] font-mono font-semibold ${
          changeType === 'up' ? 'text-steel' : 'text-rust'
        }`}>
          {change}
        </span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [timeScale, setTimeScale] = useState('Monthly')
  const navigate = useNavigate()

  useEffect(() => {
    DashboardApi.get().then(setData).catch(() => {})
  }, [])

  if (!data) {
    return <div className="p-10 eyebrow text-center">Loading ledger overview…</div>
  }

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

  // KPI Calculations based on API data
  const totalBudget = 5000000
  const budgetUtilized = data.total_procurement
  const remainingBudget = totalBudget - budgetUtilized
  const procurementScore = 84.5
  const avgVendorRating = 4.3

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <header className="flex items-center justify-between mb-2">
        <div>
          <div className="eyebrow">DASHBOARD · SHEET 00</div>
          <h1 className="font-display font-bold text-3xl mt-1 text-navy">Procurement Overview</h1>
        </div>
      </header>

      {/* AI Insights Large Panel */}
      <div className="ledger-card p-5 border-l-4 border-l-amber bg-amber/5 flex flex-col md:flex-row justify-between gap-6">
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber shrink-0 animate-pulse" size={20} />
            <h2 className="font-display font-bold text-lg text-navy">AI Procurement Assistant — Today's Insights</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-ink-soft">
            <div className="flex items-center gap-1.5">
              <TrendingUp size={13} className="text-rust" />
              <span>Steel prices increased 5% in local markets this week.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award size={13} className="text-steel" />
              <span>Recommended vendor: <strong>Metro Infra Supplies</strong> (Match: 78.6%).</span>
            </div>
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={13} className="text-rust" />
              <span>2 invoices contain discrepancies or anomaly risks.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={13} className="text-amber" />
              <span>Contract <strong>CON-2026-0018</strong> expires in 4 days.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldAlert size={13} className="text-rust" />
              <span>One active vendor is at high fraud risk (BuildRight).</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingDown size={13} className="text-steel" />
              <span>Estimated savings realized: <strong>₹80,000</strong>.</span>
            </div>
          </div>
        </div>

        <div className="flex items-center shrink-0">
          <Link 
            to="/copilot"
            className="flex items-center gap-1 bg-navy hover:bg-navy-light text-white text-xs font-semibold px-4 py-2.5 transition-colors"
          >
            <MessageSquare size={13} /> Open AI Assistant <ChevronRight size={13} />
          </Link>
        </div>
      </div>

      {/* Ten KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <KpiCard icon={IndianRupee} label="Total Budget" value={fmt(totalBudget)} change="Hedged" changeType="up" accent="#4A7A96" />
        <KpiCard icon={IndianRupee} label="Budget Utilized" value={fmt(budgetUtilized)} change="+15% MoM" changeType="up" accent="#8B4A3C" />
        <KpiCard icon={IndianRupee} label="Remaining Budget" value={fmt(remainingBudget)} change="Allocated" changeType="up" accent="#4A7A96" />
        <KpiCard icon={Award} label="Procurement Score" value={`${procurementScore}%`} change="98% compliance" changeType="up" accent="#4A7A96" />
        <KpiCard icon={Users} label="Avg Vendor Rating" value={`${avgVendorRating} / 5`} change="Highly Rated" changeType="up" accent="#D98E3F" />
        <KpiCard icon={Calendar} label="Open RFQs" value="1" change="Draft: 1" changeType="up" accent="#4A7A96" />
        <KpiCard icon={Clock} label="Invoices Pending" value="1" change="Manual check" changeType="rust" accent="#D98E3F" />
        <KpiCard icon={ShieldAlert} label="AI Risk Alerts" value="2" change="High: 1" changeType="rust" accent="#8B4A3C" />
        <KpiCard icon={AlertTriangle} label="Material Delay Risk" value="Low" change="BKC Yard safe" changeType="up" accent="#4A7A96" />
        <KpiCard icon={TrendingDown} label="Savings This Month" value={fmt(data.cost_savings)} change="8% Savings Index" changeType="up" accent="#4A7A96" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart: Spend, Budget, Forecast */}
        <div className="ledger-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="eyebrow">Cumulative Spend vs Budget vs Forecast</div>
            <div className="flex gap-1.5">
              {['Weekly', 'Monthly', 'Quarterly', 'Yearly'].map(t => (
                <button 
                  key={t}
                  onClick={() => setTimeScale(t)}
                  className={`px-2.5 py-1 text-[10px] font-mono border font-semibold ${
                    timeScale === t ? 'bg-navy border-navy text-white' : 'border-ink/15 text-ink-soft bg-white hover:bg-ink/5'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={MONTHLY_SERIES[timeScale]}>
              <CartesianGrid stroke="#E1DACB" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="Spend" stroke="#8B4A3C" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Budget" stroke="#4A7A96" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Forecast" stroke="#D98E3F" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Radar Chart: Risk dimensions */}
        <div className="ledger-card p-5">
          <div className="eyebrow mb-3">AI Vendor Risk Radar Index</div>
          <ResponsiveContainer width="100%" height={230}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={RISK_RADAR}>
              <PolarGrid stroke="#E1DACB" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
              <Radar name="Platform Risk Score" dataKey="A" stroke="#8B4A3C" fill="#8B4A3C" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Rankings + Recent activity row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Vendor Rankings */}
        <div className="ledger-card p-5">
          <div className="eyebrow mb-3">Vendor Performance Rankings</div>
          <div className="space-y-2">
            {data.vendor_rankings.map((v, i) => (
              <div key={i} className="flex items-center justify-between border-b border-ink/10 pb-2">
                <span className="text-xs font-medium">{i + 1}. {v.vendor_name}</span>
                <span className="font-mono text-xs font-semibold text-steel">{v.performance_score} Score</span>
              </div>
            ))}
            {data.vendor_rankings.length === 0 && <p className="text-xs text-ink-soft">No vendors yet.</p>}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="ledger-card p-5">
          <div className="eyebrow mb-3">Recent System Events</div>
          <div className="space-y-3">
            {data.recent_activity.map((a, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-navy">{a.detail}</div>
                  <div className="text-[10px] text-ink-soft font-mono mt-0.5">{a.type} · {fmt(a.amount)}</div>
                </div>
                <Stamp status={a.status} />
              </div>
            ))}
            {data.recent_activity.length === 0 && <p className="text-xs text-ink-soft">No events yet.</p>}
          </div>
        </div>

      </div>

    </div>
  )
}
