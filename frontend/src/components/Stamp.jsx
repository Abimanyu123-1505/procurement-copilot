export default function Stamp({ status }) {
  const map = {
    'Approved': { color: '#4A7A96', label: 'APPROVED' },
    'Pending Approval': { color: '#D98E3F', label: 'PENDING' },
    'Verified': { color: '#4A7A96', label: 'VERIFIED' },
    'Flagged - Review Needed': { color: '#D98E3F', label: 'REVIEW' },
    'Flagged - High Risk': { color: '#8B4A3C', label: 'HIGH RISK' },
    'Pending': { color: '#D98E3F', label: 'PENDING' },
  }
  const cfg = map[status] || { color: '#55524A', label: status?.toUpperCase() || 'UNKNOWN' }

  return (
    <span className="stamp" style={{ color: cfg.color }}>
      <span>{cfg.label}</span>
    </span>
  )
}
