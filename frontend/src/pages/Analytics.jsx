import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts'
import { TrendingUp, Sparkles, Filter, Calendar } from 'lucide-react'

const SPEND_DATA = {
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

const MATERIAL_TRENDS = [
  { month: 'Jan', Steel: 58, Cement: 360, Concrete: 4200 },
  { month: 'Feb', Steel: 59, Cement: 365, Concrete: 4250 },
  { month: 'Mar', Steel: 61, Cement: 370, Concrete: 4300 },
  { month: 'Apr', Steel: 63, Cement: 372, Concrete: 4350 },
  { month: 'May', Steel: 64, Cement: 375, Concrete: 4400 },
  { month: 'Jun', Steel: 66, Cement: 380, Concrete: 4500 }
]

export default function Analytics() {
  const [timeScale, setTimeScale] = useState('Monthly')
  const [activeMaterial, setActiveMaterial] = useState('Steel')

  const fmt = (v) => `₹${Number(v).toLocaleString('en-IN')}`

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <div className="eyebrow">ANALYTICS · MODULE 09</div>
          <h1 className="font-display font-bold text-3xl mt-1">Analytics Dashboard</h1>
        </div>

        <div className="flex items-center gap-2">
          {['Weekly', 'Monthly', 'Quarterly', 'Yearly'].map((t) => (
            <button
              key={t}
              onClick={() => setTimeScale(t)}
              className={`px-3 py-1.5 border text-xs font-mono font-semibold transition-all ${
                timeScale === t ? 'bg-navy border-navy text-white' : 'border-ink/15 text-ink-soft hover:bg-ink/5'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* KPI Stats Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="ledger-card p-5 border-l-4 border-l-steel bg-steel/5">
          <div className="flex items-start justify-between">
            <div>
              <div className="eyebrow">Price Prediction</div>
              <div className="text-xl font-display font-bold text-navy mt-1">+6% Steel Price Spike</div>
              <p className="text-[10px] text-ink-soft mt-1">AI models forecast iron ore spikes affecting regional TMT steel costs in next 45 days.</p>
            </div>
            <Sparkles className="text-steel shrink-0" size={18} />
          </div>
        </div>

        <div className="ledger-card p-5 border-l-4 border-l-amber bg-amber/5">
          <div className="flex items-start justify-between">
            <div>
              <div className="eyebrow">Delay Prediction</div>
              <div className="text-xl font-display font-bold text-navy mt-1">3.4 Days Average Delay</div>
              <p className="text-[10px] text-ink-soft mt-1">Logistic strikes in Western Corridors may delay Concrete supply shipments by 2-4 days.</p>
            </div>
            <TrendingUp className="text-amber shrink-0" size={18} />
          </div>
        </div>

        <div className="ledger-card p-5 border-l-4 border-l-navy bg-navy/5">
          <div className="flex items-start justify-between">
            <div>
              <div className="eyebrow">Savings Target</div>
              <div className="text-xl font-display font-bold text-navy mt-1">₹83,000 Hedges Realized</div>
              <p className="text-[10px] text-ink-soft mt-1">Automated quotation analysis saved 8% compared to original base bids this month.</p>
            </div>
            <Calendar className="text-navy shrink-0" size={18} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Spend Chart */}
        <div className="ledger-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="eyebrow">Spend vs Budget vs Forecast ({timeScale})</div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={SPEND_DATA[timeScale]}>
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

        {/* Material Price Index */}
        <div className="ledger-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="eyebrow">Material Indices</div>
            <select
              value={activeMaterial}
              onChange={(e) => setActiveMaterial(e.target.value)}
              className="border border-ink/20 text-xs px-2 py-1"
            >
              <option value="Steel">Steel (₹/kg)</option>
              <option value="Cement">Cement (₹/bag)</option>
              <option value="Concrete">Concrete (₹/m³)</option>
            </select>
          </div>
          
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MATERIAL_TRENDS}>
              <defs>
                <linearGradient id="colorIndex" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4A7A96" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#4A7A96" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E1DACB" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip />
              <Area type="monotone" dataKey={activeMaterial} stroke="#4A7A96" strokeWidth={2} fillOpacity={1} fill="url(#colorIndex)" />
            </AreaChart>
          </ResponsiveContainer>
          
          <div className="text-[10px] text-ink-soft mt-3 font-mono leading-relaxed">
            * Data updated daily. Price forecasts compile market indexes from MCX and local distribution yards.
          </div>
        </div>

      </div>
    </div>
  )
}
