from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class ProjectCreate(BaseModel):
    name: str
    budget: float = 0
    timeline: str = ""
    site_data: Optional[Any] = {}


class ProjectOut(BaseModel):
    id: int
    name: str
    budget: float
    timeline: str
    status: str
    created_at: datetime
    site_data: Optional[Any] = {}

    class Config:
        from_attributes = True


class VendorCreate(BaseModel):
    company_name: str
    email: str = ""
    phone: str = ""
    rating: float = 3.5
    performance_score: float = 70.0
    defect_rate: float = 2.0
    on_time_rate: float = 90.0
    compliant: str = "Yes"


class VendorOut(BaseModel):
    id: int
    company_name: str
    email: str
    phone: str
    rating: float
    performance_score: float
    defect_rate: float
    on_time_rate: float
    compliant: str

    class Config:
        from_attributes = True


class QuotationOut(BaseModel):
    id: int
    project_id: int
    vendor_id: int
    material: str
    quantity: float
    unit_price: float
    total_price: float
    warranty_months: int
    delivery_days: int
    payment_terms: str
    tax_percent: float
    extracted_json: Any
    risk_flags: Any
    clause_summary: str
    score_breakdown: Any
    overall_score: float

    class Config:
        from_attributes = True


class PurchaseOrderOut(BaseModel):
    id: int
    po_number: str
    project_id: int
    vendor_id: int
    quotation_id: int
    material: str
    quantity: float
    unit_price: float
    amount: float
    delivery_date: str
    payment_schedule: str
    status: str

    class Config:
        from_attributes = True


class InvoiceOut(BaseModel):
    id: int
    invoice_number: str
    po_id: Optional[int]
    vendor_id: Optional[int]
    amount: float
    quantity: float
    tax_percent: float
    verification_status: str
    mismatches: Any
    risk_score: float
    risk_flags: Any

    class Config:
        from_attributes = True
