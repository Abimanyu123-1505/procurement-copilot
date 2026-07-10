from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel

from .. import models
from ..database import get_db
from ..services.po_generator import generate_po_number, generate_po_pdf, default_delivery_date

router = APIRouter(tags=["purchase-orders"])


class GeneratePORequest(BaseModel):
    quotation_id: int


@router.post("/generate-po")
def generate_po(payload: GeneratePORequest, db: Session = Depends(get_db)):
    quotation = db.query(models.Quotation).filter(models.Quotation.id == payload.quotation_id).first()
    if not quotation:
        raise HTTPException(404, "Quotation not found")

    project = db.query(models.Project).filter(models.Project.id == quotation.project_id).first()
    vendor = db.query(models.Vendor).filter(models.Vendor.id == quotation.vendor_id).first()

    po_number = generate_po_number()
    delivery_date = default_delivery_date(quotation.delivery_days)

    po = models.PurchaseOrder(
        po_number=po_number,
        project_id=quotation.project_id,
        vendor_id=quotation.vendor_id,
        quotation_id=quotation.id,
        material=quotation.material,
        quantity=quotation.quantity,
        unit_price=quotation.unit_price,
        amount=quotation.total_price,
        delivery_date=delivery_date,
        payment_schedule=quotation.payment_terms,
        status="Pending Approval",
    )
    db.add(po)
    db.commit()
    db.refresh(po)

    pdf_path = generate_po_pdf(
        {
            "po_number": po.po_number,
            "material": po.material,
            "quantity": po.quantity,
            "unit_price": po.unit_price,
            "amount": po.amount,
            "delivery_date": po.delivery_date,
            "payment_schedule": po.payment_schedule,
            "status": po.status,
        },
        project.name,
        vendor.company_name,
    )
    po.pdf_path = pdf_path
    db.commit()

    return {
        "id": po.id,
        "po_number": po.po_number,
        "status": po.status,
        "amount": po.amount,
        "vendor_name": vendor.company_name,
    }


@router.get("/purchase-orders")
def list_pos(project_id: int = None, db: Session = Depends(get_db)):
    q = db.query(models.PurchaseOrder)
    if project_id:
        q = q.filter(models.PurchaseOrder.project_id == project_id)
    pos = q.order_by(models.PurchaseOrder.created_at.desc()).all()
    result = []
    for po in pos:
        vendor = db.query(models.Vendor).filter(models.Vendor.id == po.vendor_id).first()
        result.append({
            "id": po.id, "po_number": po.po_number, "vendor_name": vendor.company_name if vendor else "",
            "material": po.material, "amount": po.amount, "status": po.status,
            "delivery_date": po.delivery_date, "created_at": po.created_at,
        })
    return result


@router.post("/purchase-orders/{po_id}/approve")
def approve_po(po_id: int, db: Session = Depends(get_db)):
    po = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == po_id).first()
    if not po:
        raise HTTPException(404, "Purchase order not found")
    po.status = "Approved"
    po.approved_at = datetime.utcnow()
    db.commit()
    return {"id": po.id, "status": po.status}


@router.get("/purchase-orders/{po_id}/download")
def download_po(po_id: int, db: Session = Depends(get_db)):
    po = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == po_id).first()
    if not po or not po.pdf_path:
        raise HTTPException(404, "Purchase order PDF not found")
    return FileResponse(po.pdf_path, media_type="application/pdf", filename=f"{po.po_number}.pdf")
