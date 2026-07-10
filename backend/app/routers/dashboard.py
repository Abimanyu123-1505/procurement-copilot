from collections import defaultdict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    projects = db.query(models.Project).all()
    vendors = db.query(models.Vendor).all()
    pos = db.query(models.PurchaseOrder).all()
    invoices = db.query(models.Invoice).all()

    total_procurement = sum(po.amount for po in pos)
    active_vendors = len(vendors)
    pending_approvals = len([po for po in pos if po.status == "Pending Approval"])
    high_risk_contracts = len([i for i in invoices if i.risk_score >= 40])

    # naive cost savings: sum of (highest quoted price - chosen PO amount) per PO's quotation batch
    savings = 0.0
    for po in pos:
        siblings = db.query(models.Quotation).filter(models.Quotation.project_id == po.project_id).all()
        if siblings:
            max_price = max((s.total_price or 0) for s in siblings)
            savings += max(max_price - po.amount, 0)

    monthly_spend = defaultdict(float)
    for po in pos:
        key = po.created_at.strftime("%Y-%m")
        monthly_spend[key] += po.amount

    vendor_rankings = sorted(
        [{"vendor_name": v.company_name, "performance_score": v.performance_score} for v in vendors],
        key=lambda x: x["performance_score"], reverse=True,
    )

    invoice_status_counts = defaultdict(int)
    for i in invoices:
        invoice_status_counts[i.verification_status] += 1

    risk_distribution = {"Low (0-20)": 0, "Medium (20-40)": 0, "High (40+)": 0}
    for i in invoices:
        if i.risk_score < 20:
            risk_distribution["Low (0-20)"] += 1
        elif i.risk_score < 40:
            risk_distribution["Medium (20-40)"] += 1
        else:
            risk_distribution["High (40+)"] += 1

    recent_activity = []
    for po in sorted(pos, key=lambda x: x.created_at, reverse=True)[:5]:
        recent_activity.append({
            "type": "Purchase Order",
            "detail": f"{po.po_number} - {po.material}",
            "amount": po.amount,
            "status": po.status,
            "timestamp": po.created_at,
        })
    for inv in sorted(invoices, key=lambda x: x.created_at, reverse=True)[:5]:
        recent_activity.append({
            "type": "Invoice",
            "detail": inv.invoice_number or "Unnumbered invoice",
            "amount": inv.amount,
            "status": inv.verification_status,
            "timestamp": inv.created_at,
        })
    recent_activity.sort(key=lambda x: x["timestamp"], reverse=True)

    return {
        "total_procurement": total_procurement,
        "active_vendors": active_vendors,
        "pending_approvals": pending_approvals,
        "high_risk_contracts": high_risk_contracts,
        "cost_savings": round(savings, 2),
        "monthly_spend": [{"month": k, "amount": v} for k, v in sorted(monthly_spend.items())],
        "vendor_rankings": vendor_rankings,
        "invoice_status": [{"status": k, "count": v} for k, v in invoice_status_counts.items()],
        "risk_distribution": [{"bucket": k, "count": v} for k, v in risk_distribution.items()],
        "recent_activity": recent_activity[:8],
        "projects_count": len(projects),
    }
