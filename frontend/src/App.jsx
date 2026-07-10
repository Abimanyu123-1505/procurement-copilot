import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Vendors from './pages/Vendors'
import VendorProfile from './pages/VendorProfile'
import PurchaseOrders from './pages/PurchaseOrders'
import InvoiceVerification from './pages/InvoiceVerification'
import RFQs from './pages/RFQs'
import Contracts from './pages/Contracts'
import AICopilot from './pages/AICopilot'
import Analytics from './pages/Analytics'
import Documents from './pages/Documents'
import Settings from './pages/Settings'
import Notifications from './pages/Notifications'

function Shell({ children }) {
  return <Layout>{children}</Layout>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Shell><Dashboard /></Shell>} />
        <Route path="/projects" element={<Shell><Projects /></Shell>} />
        <Route path="/projects/:id" element={<Shell><ProjectDetail /></Shell>} />
        <Route path="/vendors" element={<Shell><Vendors /></Shell>} />
        <Route path="/vendors/:id" element={<Shell><VendorProfile /></Shell>} />
        <Route path="/purchase-orders" element={<Shell><PurchaseOrders /></Shell>} />
        <Route path="/invoices" element={<Shell><InvoiceVerification /></Shell>} />
        <Route path="/rfqs" element={<Shell><RFQs /></Shell>} />
        <Route path="/contracts" element={<Shell><Contracts /></Shell>} />
        <Route path="/copilot" element={<Shell><AICopilot /></Shell>} />
        <Route path="/analytics" element={<Shell><Analytics /></Shell>} />
        <Route path="/documents" element={<Shell><Documents /></Shell>} />
        <Route path="/settings" element={<Shell><Settings /></Shell>} />
        <Route path="/notifications" element={<Shell><Notifications /></Shell>} />
      </Routes>
    </BrowserRouter>
  )
}
