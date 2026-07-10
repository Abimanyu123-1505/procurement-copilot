import os
from datetime import datetime
from app.database import engine, Base, SessionLocal
from app import models

def seed():
    db_file = os.path.join(os.path.dirname(__file__), "procurement.db")
    if os.path.exists(db_file):
        try:
            # Close engine connections first
            engine.dispose()
            os.remove(db_file)
            print("[OK] Cleared old SQLite database.")
        except Exception as e:
            print(f"[Warning] Failed to delete database: {e}")

    # Recreate all tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    print("Seeding database...")

    # 1. Create Vendors
    v1 = models.Vendor(
        company_name="BuildRight Steel Co.",
        email="contracts@buildright.com",
        phone="+91 22 2849 5821",
        rating=3.8,
        performance_score=65.0,
        defect_rate=4.5,
        on_time_rate=80.0,
        compliant="Yes"
    )
    v2 = models.Vendor(
        company_name="Metro Infra Supplies",
        email="orders@metroinfra.com",
        phone="+91 22 4920 1849",
        rating=4.5,
        performance_score=88.0,
        defect_rate=1.2,
        on_time_rate=95.0,
        compliant="Yes"
    )
    v3 = models.Vendor(
        company_name="Apex Construction Materials",
        email="info@apexmaterials.com",
        phone="+91 22 9384 1029",
        rating=4.8,
        performance_score=92.0,
        defect_rate=0.8,
        on_time_rate=97.0,
        compliant="Yes"
    )
    db.add_all([v1, v2, v3])
    db.commit()
    db.refresh(v1)
    db.refresh(v2)
    db.refresh(v3)
    print(f"  [Created] {v1.company_name} (ID: {v1.id}), {v2.company_name} (ID: {v2.id}), {v3.company_name} (ID: {v3.id})")

    # 2. Create Project
    proj = models.Project(
        name="Riverside Tower - Phase 2",
        budget=185000000.0, # ₹18.5 Crores
        timeline="18 months",
        status="Active",
        site_data={
            "manager": "Abimanyu",
            "workers_needed": {
                "steel_fixers": 45,
                "carpenters": 30,
                "concrete_pourers": 25,
                "general_labor": 60,
                "supervisors": 20
            },
            "site_area": "45,000 sq ft",
            "architecture": "G+22 Residential High-Rise building with deep pile foundations, shear walls, and seismically reinforced columns.",
            "soil_type": "Clayey sand with average bearing capacity of 180 kN/m²",
            "machinery": {
                "tower_cranes": 2,
                "concrete_pumps": 1,
                "excavators": 2
            }
        }
    )
    db.add(proj)
    db.commit()
    db.refresh(proj)
    print(f"  [Created] Project: {proj.name} (ID: {proj.id})")

    # 3. Create Documents for quotations
    d1 = models.Document(
        project_id=proj.id,
        vendor_id=v1.id,
        doc_type="Quotation",
        filename="vendor_a_quotation.pdf",
        filepath=os.path.join("sample_data", "vendor_a_quotation.pdf"),
        extracted_text="VENDOR QUOTATION\nVendor: BuildRight Steel Co.\nMaterial: TMT Steel Bars Fe500 12mm\nQuantity: 5000\nUnit Price: Rs. 62.00\nTotal Amount: Rs. 310000.00\nWarranty: 6 months\nDelivery Time: 45 days\nPayment Terms: 60% advance payment, non-refundable\nTax: 18%\nNote: Prices subject to change without notice.\nPenalty clause applies for order cancellation."
    )
    d2 = models.Document(
        project_id=proj.id,
        vendor_id=v2.id,
        doc_type="Quotation",
        filename="vendor_b_quotation.pdf",
        filepath=os.path.join("sample_data", "vendor_b_quotation.pdf"),
        extracted_text="VENDOR QUOTATION\nVendor: Metro Infra Supplies\nMaterial: TMT Steel Bars Fe500 12mm\nQuantity: 5000\nUnit Price: Rs. 66.00\nTotal Amount: Rs. 330000.00\nWarranty: 18 months\nDelivery Time: 18 days\nPayment Terms: 20% advance, balance on delivery\nTax: 18%"
    )
    d3 = models.Document(
        project_id=proj.id,
        vendor_id=v3.id,
        doc_type="Quotation",
        filename="vendor_c_quotation.pdf",
        filepath=os.path.join("sample_data", "vendor_c_quotation.pdf"),
        extracted_text="VENDOR QUOTATION\nVendor: Apex Construction Materials\nMaterial: TMT Steel Bars Fe500 12mm\nQuantity: 5000\nUnit Price: Rs. 74.00\nTotal Amount: Rs. 370000.00\nWarranty: 5 years\nDelivery Time: 25 days\nPayment Terms: 10% advance, 90% on delivery\nTax: 18%"
    )
    db.add_all([d1, d2, d3])
    db.commit()
    db.refresh(d1)
    db.refresh(d2)
    db.refresh(d3)
    print("  [Created] Quotation Documents preloaded.")

    # 4. Create Quotation records (AI scored)
    q1 = models.Quotation(
        project_id=proj.id,
        vendor_id=v1.id,
        document_id=d1.id,
        material="TMT Steel Bars Fe500 12mm",
        quantity=5000.0,
        unit_price=62.0,
        total_price=310000.0,
        warranty_months=6,
        delivery_days=45,
        payment_terms="60% advance payment, non-refundable",
        tax_percent=18.0,
        extracted_json={"material": "TMT Steel Bars Fe500 12mm", "quantity": 5000.0, "unit_price": 62.0, "total_price": 310000.0, "warranty_months": 6, "delivery_days": 45, "payment_terms": "60% advance payment, non-refundable", "tax_percent": 18.0},
        risk_flags=["High advance payment requirement (60%)", "Non-refundable payment terms"],
        clause_summary="Risk clauses detected: High advance payment requirement (60%); Non-refundable payment terms.",
        score_breakdown={"price": 100.0, "delivery": 0.0, "quality": 40.0, "warranty": 10.0, "risk": 20.0, "history": 50.0},
        overall_score=62.5
    )
    q2 = models.Quotation(
        project_id=proj.id,
        vendor_id=v2.id,
        document_id=d2.id,
        material="TMT Steel Bars Fe500 12mm",
        quantity=5000.0,
        unit_price=66.0,
        total_price=330000.0,
        warranty_months=18,
        delivery_days=18,
        payment_terms="20% advance, balance on delivery",
        tax_percent=18.0,
        extracted_json={"material": "TMT Steel Bars Fe500 12mm", "quantity": 5000.0, "unit_price": 66.0, "total_price": 330000.0, "warranty_months": 18, "delivery_days": 18, "payment_terms": "20% advance, balance on delivery", "tax_percent": 18.0},
        risk_flags=[],
        clause_summary="No significant contractual risks detected. Standard commercial terms.",
        score_breakdown={"price": 66.7, "delivery": 100.0, "quality": 85.0, "warranty": 30.0, "risk": 100.0, "history": 85.0},
        overall_score=78.6
    )
    q3 = models.Quotation(
        project_id=proj.id,
        vendor_id=v3.id,
        document_id=d3.id,
        material="TMT Steel Bars Fe500 12mm",
        quantity=5000.0,
        unit_price=74.0,
        total_price=370000.0,
        warranty_months=60,
        delivery_days=25,
        payment_terms="10% advance, 90% on delivery",
        tax_percent=18.0,
        extracted_json={"material": "TMT Steel Bars Fe500 12mm", "quantity": 5000.0, "unit_price": 74.0, "total_price": 370000.0, "warranty_months": 60, "delivery_days": 25, "payment_terms": "10% advance, 90% on delivery", "tax_percent": 18.0},
        risk_flags=[],
        clause_summary="No significant contractual risks detected. Standard commercial terms.",
        score_breakdown={"price": 0.0, "delivery": 74.1, "quality": 100.0, "warranty": 100.0, "risk": 100.0, "history": 92.0},
        overall_score=72.1
    )
    db.add_all([q1, q2, q3])
    db.commit()
    print("  [Created] Quotation analysis entries pre-scored.")

    db.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed()
