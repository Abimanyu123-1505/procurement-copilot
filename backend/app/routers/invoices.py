import os
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db
from ..services.parser import extract_text, parse_invoice
from ..services.invoice_verifier import verify_invoice

router = APIRouter(tags=["invoices"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", "invoices")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/verify-invoice")
async def verify_invoice_endpoint(
    po_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    po = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == po_id).first()
    if not po:
        raise HTTPException(404, "Purchase order not found")

    filepath = os.path.join(UPLOAD_DIR, file.filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    extracted_text = extract_text(filepath) if file.filename.lower().endswith(".pdf") else ""
    fields = parse_invoice(extracted_text)

    doc = models.Document(
        project_id=po.project_id, vendor_id=po.vendor_id, doc_type="Invoice",
        filename=file.filename, filepath=filepath, extracted_text=extracted_text,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    existing_numbers = [
        i.invoice_number for i in
        db.query(models.Invoice).filter(models.Invoice.vendor_id == po.vendor_id).all()
        if i.invoice_number
    ]

    result = verify_invoice(
        {
            "invoice_number": fields["invoice_number"],
            "amount": fields["amount"],
            "quantity": fields["quantity"],
            "tax_percent": fields["tax_percent"],
        },
        {"amount": po.amount, "quantity": po.quantity, "unit_price": po.unit_price},
        existing_numbers,
    )

    invoice = models.Invoice(
        invoice_number=fields["invoice_number"],
        po_id=po.id,
        vendor_id=po.vendor_id,
        document_id=doc.id,
        amount=fields["amount"],
        quantity=fields["quantity"],
        tax_percent=fields["tax_percent"],
        verification_status=result["verification_status"],
        mismatches=result["mismatches"],
        risk_score=result["risk_score"],
        risk_flags=result["risk_flags"],
    )
    db.add(invoice)
    db.commit()
    db.refresh(invoice)

    return {
        "id": invoice.id,
        "invoice_number": invoice.invoice_number,
        "po_number": po.po_number,
        "invoiced_amount": invoice.amount,
        "po_amount": po.amount,
        "invoiced_quantity": invoice.quantity,
        "po_quantity": po.quantity,
        "verification_status": invoice.verification_status,
        "mismatches": invoice.mismatches,
        "risk_flags": invoice.risk_flags,
        "risk_score": invoice.risk_score,
    }


@router.get("/invoices")
def list_invoices(project_id: int = None, db: Session = Depends(get_db)):
    q = db.query(models.Invoice)
    if project_id:
        po_ids = [p.id for p in db.query(models.PurchaseOrder).filter(models.PurchaseOrder.project_id == project_id).all()]
        q = q.filter(models.Invoice.po_id.in_(po_ids))
    invoices = q.order_by(models.Invoice.created_at.desc()).all()
    result = []
    for inv in invoices:
        vendor = db.query(models.Vendor).filter(models.Vendor.id == inv.vendor_id).first()
        po = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == inv.po_id).first()
        result.append({
            "id": inv.id, "invoice_number": inv.invoice_number,
            "vendor_name": vendor.company_name if vendor else "",
            "po_number": po.po_number if po else "",
            "amount": inv.amount, "verification_status": inv.verification_status,
            "risk_score": inv.risk_score, "mismatches": inv.mismatches,
            "risk_flags": inv.risk_flags, "created_at": inv.created_at,
        })
    return result
