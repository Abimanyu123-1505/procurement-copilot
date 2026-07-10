"""
Document Agent
--------------
Step 1 (OCR/text extraction) + Step 2 (Document Parsing) + Step 3 (Clause Understanding)
of the AI pipeline. Uses pdfplumber for text extraction and regex/heuristic parsing
to turn a vendor quotation or invoice PDF into structured JSON, standing in for an
LLM extraction call so the prototype runs with zero external API dependencies.
"""
import re
import pdfplumber


def extract_text(filepath: str) -> str:
    text_parts = []
    try:
        with pdfplumber.open(filepath) as pdf:
            for page in pdf.pages:
                t = page.extract_text() or ""
                text_parts.append(t)
    except Exception:
        pass
    return "\n".join(text_parts)


def _find(pattern, text, group=1, cast=str, default=None):
    m = re.search(pattern, text, re.IGNORECASE)
    if not m:
        return default
    try:
        val = m.group(group).replace(",", "")
        return cast(val)
    except Exception:
        return default


def parse_quotation(text: str) -> dict:
    """Extract structured fields from a vendor quotation's raw text."""
    material = _find(r"(?:material|item|product)\s*[:\-]\s*(.+)", text, default="Unspecified Material")
    if material:
        material = material.strip().split("\n")[0][:120]

    quantity = _find(r"quantity\s*[:\-]\s*([\d,]+(?:\.\d+)?)", text, cast=float, default=0.0)
    unit_price = _find(r"unit\s*price\s*[:\-]\s*(?:rs\.?|inr|₹|\$)?\s*([\d,]+(?:\.\d+)?)", text, cast=float, default=0.0)
    total_price = _find(r"total\s*(?:price|amount|cost)\s*[:\-]\s*(?:rs\.?|inr|₹|\$)?\s*([\d,]+(?:\.\d+)?)", text, cast=float, default=None)
    warranty_months = _find(r"warranty\s*[:\-]\s*(\d+)\s*(?:month|months|yr|year|years)?", text, cast=int, default=0)
    delivery_days = _find(r"delivery\s*(?:time|period)?\s*[:\-]\s*(\d+)\s*days?", text, cast=int, default=0)
    payment_terms = _find(r"payment\s*terms?\s*[:\-]\s*(.+)", text, default="Not specified")
    if payment_terms:
        payment_terms = payment_terms.strip().split("\n")[0][:120]
    tax_percent = _find(r"(?:tax|gst)\s*[:\-]\s*([\d.]+)\s*%", text, cast=float, default=0.0)

    if total_price is None:
        total_price = round((quantity or 0) * (unit_price or 0), 2)

    # naive warranty year->month conversion
    warranty_year_match = re.search(r"warranty\s*[:\-]\s*(\d+)\s*(?:yr|year|years)", text, re.IGNORECASE)
    if warranty_year_match:
        warranty_months = int(warranty_year_match.group(1)) * 12

    return {
        "material": material or "Unspecified Material",
        "quantity": quantity or 0.0,
        "unit_price": unit_price or 0.0,
        "total_price": total_price or 0.0,
        "warranty_months": warranty_months or 0,
        "delivery_days": delivery_days or 0,
        "payment_terms": payment_terms or "Not specified",
        "tax_percent": tax_percent or 0.0,
    }


PENALTY_PATTERNS = [
    (r"penalty|liquidated damages", "Penalty clause present for delays or non-compliance"),
    (r"non[\s\-]?refundable", "Non-refundable payment terms"),
    (r"advance\s*payment\s*[:\-]?\s*(\d{2,3})\s*%", "High advance payment requirement"),
    (r"no\s*warranty|without\s*warranty", "No warranty offered"),
    (r"subject to change|prices?\s*may\s*vary", "Prices subject to change without notice"),
    (r"force majeure", "Force majeure clause present"),
]


def summarize_clauses(text: str) -> tuple[str, list[str]]:
    """Step 3 - identify penalty clauses, payment conditions, warranty, legal risk flags."""
    flags = []
    for pattern, label in PENALTY_PATTERNS:
        m = re.search(pattern, text, re.IGNORECASE)
        if m:
            if "advance" in pattern and m.groups():
                pct = m.group(1)
                if int(pct) >= 50:
                    flags.append(f"High advance payment requirement ({pct}%)")
            else:
                flags.append(label)

    if not flags:
        summary = "No significant contractual risks detected. Standard commercial terms."
    else:
        summary = "Risk clauses detected: " + "; ".join(flags) + "."

    return summary, flags


def parse_invoice(text: str) -> dict:
    invoice_number = _find(r"invoice\s*(?:number|no\.?|#)\s*[:\-]\s*([A-Za-z0-9\-\/]+)", text, default="")
    amount = _find(r"total\s*(?:amount|due)?\s*[:\-]\s*(?:rs\.?|inr|₹|\$)?\s*([\d,]+(?:\.\d+)?)", text, cast=float, default=0.0)
    quantity = _find(r"quantity\s*[:\-]\s*([\d,]+(?:\.\d+)?)", text, cast=float, default=0.0)
    tax_percent = _find(r"(?:tax|gst)\s*[:\-]\s*([\d.]+)\s*%", text, cast=float, default=0.0)
    po_number = _find(r"(?:po|purchase\s*order)\s*(?:number|no\.?|#)\s*[:\-]\s*([A-Za-z0-9\-\/]+)", text, default="")

    return {
        "invoice_number": invoice_number or "",
        "amount": amount or 0.0,
        "quantity": quantity or 0.0,
        "tax_percent": tax_percent or 0.0,
        "po_number": po_number or "",
    }
