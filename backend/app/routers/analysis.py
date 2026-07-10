from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db
from ..services.parser import parse_quotation, summarize_clauses
from ..services.scoring import score_quotations, build_recommendation

router = APIRouter(tags=["analysis"])


@router.post("/analyze/{project_id}")
def analyze_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(404, "Project not found")

    quote_docs = (
        db.query(models.Document)
        .filter(models.Document.project_id == project_id, models.Document.doc_type == "Quotation")
        .all()
    )
    if not quote_docs:
        raise HTTPException(400, "No vendor quotations uploaded for this project yet")

    # clear old quotations for this project so re-analysis is idempotent
    db.query(models.Quotation).filter(models.Quotation.project_id == project_id).delete()
    db.commit()

    scored_input = []
    for doc in quote_docs:
        if not doc.vendor_id:
            continue
        vendor = db.query(models.Vendor).filter(models.Vendor.id == doc.vendor_id).first()
        if not vendor:
            continue

        fields = parse_quotation(doc.extracted_text or "")
        clause_summary, risk_flags = summarize_clauses(doc.extracted_text or "")

        quotation = models.Quotation(
            project_id=project_id,
            vendor_id=vendor.id,
            document_id=doc.id,
            material=fields["material"],
            quantity=fields["quantity"],
            unit_price=fields["unit_price"],
            total_price=fields["total_price"],
            warranty_months=fields["warranty_months"],
            delivery_days=fields["delivery_days"],
            payment_terms=fields["payment_terms"],
            tax_percent=fields["tax_percent"],
            extracted_json=fields,
            risk_flags=risk_flags,
            clause_summary=clause_summary,
        )
        db.add(quotation)
        db.commit()
        db.refresh(quotation)

        scored_input.append({
            "quotation_id": quotation.id,
            "vendor_id": vendor.id,
            "vendor_name": vendor.company_name,
            "total_price": fields["total_price"],
            "delivery_days": fields["delivery_days"],
            "warranty_months": fields["warranty_months"],
            "defect_rate": vendor.defect_rate,
            "performance_score": vendor.performance_score,
            "risk_flags": risk_flags,
        })

    if not scored_input:
        raise HTTPException(400, "Quotations were uploaded but none are linked to a vendor")

    scored = score_quotations(scored_input)
    for s in scored:
        q = db.query(models.Quotation).filter(models.Quotation.id == s["quotation_id"]).first()
        q.score_breakdown = s["score_breakdown"]
        q.overall_score = s["overall_score"]
        db.commit()

    recommendation = build_recommendation(scored)

    quotations_out = (
        db.query(models.Quotation)
        .filter(models.Quotation.project_id == project_id)
        .all()
    )

    return {
        "project_id": project_id,
        "quotations": [
            {
                "id": q.id,
                "vendor_id": q.vendor_id,
                "vendor_name": db.query(models.Vendor).get(q.vendor_id).company_name,
                "material": q.material,
                "quantity": q.quantity,
                "unit_price": q.unit_price,
                "total_price": q.total_price,
                "warranty_months": q.warranty_months,
                "delivery_days": q.delivery_days,
                "payment_terms": q.payment_terms,
                "tax_percent": q.tax_percent,
                "risk_flags": q.risk_flags,
                "clause_summary": q.clause_summary,
                "score_breakdown": q.score_breakdown,
                "overall_score": q.overall_score,
            }
            for q in quotations_out
        ],
        "recommendation": recommendation,
    }
