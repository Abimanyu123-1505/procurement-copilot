from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON
)
from sqlalchemy.orm import relationship
from .database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    budget = Column(Float, default=0)
    timeline = Column(String, default="")
    status = Column(String, default="Active")
    created_at = Column(DateTime, default=datetime.utcnow)
    site_data = Column(JSON, default={})

    documents = relationship("Document", back_populates="project", cascade="all, delete")
    quotations = relationship("Quotation", back_populates="project", cascade="all, delete")
    purchase_orders = relationship("PurchaseOrder", back_populates="project", cascade="all, delete")


class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String, nullable=False)
    email = Column(String, default="")
    phone = Column(String, default="")
    rating = Column(Float, default=3.5)
    performance_score = Column(Float, default=70.0)
    defect_rate = Column(Float, default=2.0)  # percent
    on_time_rate = Column(Float, default=90.0)  # percent
    compliant = Column(String, default="Yes")
    created_at = Column(DateTime, default=datetime.utcnow)

    quotations = relationship("Quotation", back_populates="vendor", cascade="all, delete")


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=True)
    doc_type = Column(String)  # BOQ, Specification, Drawing, Quotation, Invoice, DeliveryReceipt
    filename = Column(String)
    filepath = Column(String)
    extracted_text = Column(Text, default="")
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", back_populates="documents")


class Quotation(Base):
    __tablename__ = "quotations"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    vendor_id = Column(Integer, ForeignKey("vendors.id"))
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=True)

    material = Column(String, default="")
    quantity = Column(Float, default=0)
    unit_price = Column(Float, default=0)
    total_price = Column(Float, default=0)
    warranty_months = Column(Integer, default=0)
    delivery_days = Column(Integer, default=0)
    payment_terms = Column(String, default="")
    tax_percent = Column(Float, default=0)

    extracted_json = Column(JSON, default={})
    risk_flags = Column(JSON, default=[])
    clause_summary = Column(Text, default="")

    score_breakdown = Column(JSON, default={})
    overall_score = Column(Float, default=0)

    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", back_populates="quotations")
    vendor = relationship("Vendor", back_populates="quotations")


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id = Column(Integer, primary_key=True, index=True)
    po_number = Column(String, unique=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    vendor_id = Column(Integer, ForeignKey("vendors.id"))
    quotation_id = Column(Integer, ForeignKey("quotations.id"))

    material = Column(String, default="")
    quantity = Column(Float, default=0)
    unit_price = Column(Float, default=0)
    amount = Column(Float, default=0)
    delivery_date = Column(String, default="")
    payment_schedule = Column(String, default="")
    status = Column(String, default="Pending Approval")
    pdf_path = Column(String, default="")

    created_at = Column(DateTime, default=datetime.utcnow)
    approved_at = Column(DateTime, nullable=True)

    project = relationship("Project", back_populates="purchase_orders")


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String, default="")
    po_id = Column(Integer, ForeignKey("purchase_orders.id"), nullable=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=True)

    amount = Column(Float, default=0)
    quantity = Column(Float, default=0)
    tax_percent = Column(Float, default=0)

    verification_status = Column(String, default="Pending")
    mismatches = Column(JSON, default=[])
    risk_score = Column(Float, default=0)
    risk_flags = Column(JSON, default=[])

    created_at = Column(DateTime, default=datetime.utcnow)
