from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/vendors", tags=["vendors"])


@router.post("", response_model=schemas.VendorOut)
def create_vendor(payload: schemas.VendorCreate, db: Session = Depends(get_db)):
    vendor = models.Vendor(**payload.model_dump())
    db.add(vendor)
    db.commit()
    db.refresh(vendor)
    return vendor


@router.get("", response_model=List[schemas.VendorOut])
def list_vendors(db: Session = Depends(get_db)):
    return db.query(models.Vendor).order_by(models.Vendor.performance_score.desc()).all()


@router.get("/{vendor_id}", response_model=schemas.VendorOut)
def get_vendor(vendor_id: int, db: Session = Depends(get_db)):
    vendor = db.query(models.Vendor).filter(models.Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(404, "Vendor not found")
    return vendor


@router.get("/{vendor_id}/history")
def vendor_history(vendor_id: int, db: Session = Depends(get_db)):
    quotations = db.query(models.Quotation).filter(models.Quotation.vendor_id == vendor_id).all()
    pos = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.vendor_id == vendor_id).all()
    return {
        "quotations_count": len(quotations),
        "purchase_orders_count": len(pos),
        "total_po_value": sum(p.amount for p in pos),
    }
