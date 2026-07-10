"""Generates Phase 10 test fixtures: 3 vendor quotations + 1 invoice with intentional errors."""
import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

OUT = os.path.dirname(__file__)


def write_pdf(filename, lines):
    path = os.path.join(OUT, filename)
    c = canvas.Canvas(path, pagesize=A4)
    width, height = A4
    y = height - 50
    c.setFont("Helvetica", 11)
    for line in lines:
        c.drawString(50, y, line)
        y -= 18
    c.save()
    return path


# Vendor A - Cheap, late delivery, high risk
write_pdf("vendor_a_quotation.pdf", [
    "VENDOR QUOTATION",
    "Vendor: BuildRight Steel Co.",
    "Material: TMT Steel Bars Fe500 12mm",
    "Quantity: 5000",
    "Unit Price: Rs. 62.00",
    "Total Amount: Rs. 310000.00",
    "Warranty: 6 months",
    "Delivery Time: 45 days",
    "Payment Terms: 60% advance payment, non-refundable",
    "Tax: 18%",
    "Note: Prices subject to change without notice.",
    "Penalty clause applies for order cancellation.",
])

# Vendor B - Moderate cost, fast delivery, low risk
write_pdf("vendor_b_quotation.pdf", [
    "VENDOR QUOTATION",
    "Vendor: Metro Infra Supplies",
    "Material: TMT Steel Bars Fe500 12mm",
    "Quantity: 5000",
    "Unit Price: Rs. 66.00",
    "Total Amount: Rs. 330000.00",
    "Warranty: 18 months",
    "Delivery Time: 18 days",
    "Payment Terms: 20% advance, balance on delivery",
    "Tax: 18%",
])

# Vendor C - Highest cost, best warranty
write_pdf("vendor_c_quotation.pdf", [
    "VENDOR QUOTATION",
    "Vendor: Apex Construction Materials",
    "Material: TMT Steel Bars Fe500 12mm",
    "Quantity: 5000",
    "Unit Price: Rs. 74.00",
    "Total Amount: Rs. 370000.00",
    "Warranty: 5 years",
    "Delivery Time: 25 days",
    "Payment Terms: 10% advance, 90% on delivery",
    "Tax: 18%",
])

# Invoice with intentional discrepancies (quantity + price mismatch vs the winning PO)
write_pdf("invoice_with_errors.pdf", [
    "INVOICE",
    "Invoice Number: INV-2026-1042",
    "PO Number: (reference only, not parsed)",
    "Vendor: Metro Infra Supplies",
    "Quantity: 4700",
    "Total Amount: Rs. 349800.00",
    "Tax: 18%",
])

print("Sample PDFs generated in", OUT)
