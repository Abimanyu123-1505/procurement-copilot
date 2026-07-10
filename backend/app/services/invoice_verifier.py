"""
Invoice Agent + Fraud Agent
---------------------------
Step 8 (invoice verification against PO) + Step 9 (fraud detection) of the AI pipeline.
"""


def verify_invoice(invoice: dict, po: dict, existing_invoice_numbers: list[str]) -> dict:
    """
    invoice: {invoice_number, amount, quantity, tax_percent}
    po: {amount, quantity, unit_price}
    existing_invoice_numbers: invoice numbers already seen for this vendor/PO (fraud check)
    """
    mismatches = []
    risk_flags = []
    risk_score = 0.0

    # Quantity mismatch
    if po.get("quantity") and invoice.get("quantity"):
        qty_diff_pct = abs(invoice["quantity"] - po["quantity"]) / po["quantity"] * 100
        if qty_diff_pct > 1:
            mismatches.append(
                f"Quantity mismatch: PO={po['quantity']}, Invoice={invoice['quantity']} "
                f"({qty_diff_pct:.1f}% difference)"
            )
            risk_score += min(qty_diff_pct, 30)

    # Price mismatch (compare invoice amount vs PO amount, allow for tax difference)
    expected_amount = po.get("amount", 0) * (1 + (invoice.get("tax_percent", 0) / 100))
    if expected_amount and invoice.get("amount"):
        amt_diff_pct = abs(invoice["amount"] - expected_amount) / expected_amount * 100
        if amt_diff_pct > 1:
            mismatches.append(
                f"Price mismatch: expected \u20b9{expected_amount:,.2f}, invoiced \u20b9{invoice['amount']:,.2f} "
                f"({amt_diff_pct:.1f}% difference)"
            )
            risk_score += min(amt_diff_pct, 30)

    if invoice.get("amount", 0) > po.get("amount", 0) * 1.5:
        risk_flags.append("Inflated pricing: invoice far exceeds PO amount")
        risk_score += 20

    # Duplicate / reused invoice number
    if invoice.get("invoice_number") and invoice["invoice_number"] in existing_invoice_numbers:
        risk_flags.append("Duplicate invoice number reused")
        risk_score += 30

    if not invoice.get("invoice_number"):
        mismatches.append("Missing invoice number")
        risk_score += 10

    if not mismatches and not risk_flags:
        status = "Verified"
    elif risk_score >= 40:
        status = "Flagged - High Risk"
    else:
        status = "Flagged - Review Needed"

    risk_score = round(min(risk_score, 100), 1)

    return {
        "verification_status": status,
        "mismatches": mismatches,
        "risk_flags": risk_flags,
        "risk_score": risk_score,
    }
