"""Purchase Order Agent - Step 7 of the AI pipeline."""
import os
import random
import string
from datetime import datetime, timedelta
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.pdfgen import canvas

PO_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "generated_pos")
os.makedirs(PO_DIR, exist_ok=True)


def generate_po_number() -> str:
    suffix = "".join(random.choices(string.digits, k=5))
    return f"PO-{datetime.utcnow().strftime('%Y%m')}-{suffix}"


def generate_po_pdf(po: dict, project_name: str, vendor_name: str) -> str:
    """po: dict with po_number, material, quantity, unit_price, amount,
    delivery_date, payment_schedule"""
    filepath = os.path.join(PO_DIR, f"{po['po_number']}.pdf")
    c = canvas.Canvas(filepath, pagesize=A4)
    width, height = A4

    c.setFillColor(colors.HexColor("#12213A"))
    c.rect(0, height - 30 * mm, width, 30 * mm, fill=True, stroke=False)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 20)
    c.drawString(20 * mm, height - 18 * mm, "PURCHASE ORDER")
    c.setFont("Helvetica", 11)
    c.drawString(20 * mm, height - 25 * mm, po["po_number"])

    y = height - 45 * mm
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20 * mm, y, "Project:")
    c.setFont("Helvetica", 12)
    c.drawString(55 * mm, y, project_name)

    y -= 8 * mm
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20 * mm, y, "Vendor:")
    c.setFont("Helvetica", 12)
    c.drawString(55 * mm, y, vendor_name)

    y -= 8 * mm
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20 * mm, y, "Date Issued:")
    c.setFont("Helvetica", 12)
    c.drawString(55 * mm, y, datetime.utcnow().strftime("%d %b %Y"))

    y -= 15 * mm
    c.setFillColor(colors.HexColor("#4A7A96"))
    c.rect(20 * mm, y - 2 * mm, width - 40 * mm, 8 * mm, fill=True, stroke=False)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(22 * mm, y, "MATERIAL")
    c.drawString(95 * mm, y, "QUANTITY")
    c.drawString(125 * mm, y, "UNIT PRICE")
    c.drawString(160 * mm, y, "AMOUNT")

    y -= 10 * mm
    c.setFillColor(colors.black)
    c.setFont("Helvetica", 10)
    c.drawString(22 * mm, y, str(po["material"])[:40])
    c.drawString(95 * mm, y, str(po["quantity"]))
    c.drawString(125 * mm, y, f"₹{po['unit_price']:,.2f}")
    c.drawString(160 * mm, y, f"₹{po['amount']:,.2f}")

    y -= 15 * mm
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20 * mm, y, "Delivery Date:")
    c.setFont("Helvetica", 12)
    c.drawString(60 * mm, y, po["delivery_date"])

    y -= 8 * mm
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20 * mm, y, "Payment Schedule:")
    c.setFont("Helvetica", 12)
    c.drawString(60 * mm, y, po["payment_schedule"])

    y -= 20 * mm
    c.setStrokeColor(colors.HexColor("#D98E3F"))
    c.setLineWidth(2)
    c.circle(width - 50 * mm, y, 18 * mm, stroke=True, fill=False)
    c.setFillColor(colors.HexColor("#D98E3F"))
    c.setFont("Helvetica-Bold", 10)
    c.drawCentredString(width - 50 * mm, y + 2 * mm, po.get("status", "PENDING").upper())
    c.setFont("Helvetica", 7)
    c.drawCentredString(width - 50 * mm, y - 4 * mm, "APPROVAL STAMP")

    c.showPage()
    c.save()
    return filepath


def default_delivery_date(delivery_days: int) -> str:
    return (datetime.utcnow() + timedelta(days=delivery_days or 14)).strftime("%d %b %Y")
