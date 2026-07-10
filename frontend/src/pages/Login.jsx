import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('procurement.manager@site.com')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-navy blueprint-grid flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="eyebrow text-steel">DRG. NO. PC-001 &nbsp;·&nbsp; REV. A</div>
          <h1 className="font-display font-bold text-3xl text-white mt-2">Procurement Copilot</h1>
          <p className="text-white/50 text-sm mt-2">Construction procurement, analyzed and ledgered.</p>
        </div>

        <form onSubmit={handleSubmit} className="ledger-card bg-paper p-6">
          <label className="eyebrow block mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-ink/20 bg-white px-3 py-2 mb-4 text-sm font-mono focus:outline-none focus:border-steel"
          />
          <label className="eyebrow block mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border border-ink/20 bg-white px-3 py-2 mb-6 text-sm font-mono focus:outline-none focus:border-steel"
          />
          <button
            type="submit"
            className="w-full bg-navy text-white font-display font-semibold py-2.5 hover:bg-navy-light transition-colors"
          >
            Sign in
          </button>
        </form>
        <p className="text-center text-white/30 text-xs mt-4 font-mono">
          Demo build — any credentials will do
        </p>
      </div>
    </div>
  )
}
