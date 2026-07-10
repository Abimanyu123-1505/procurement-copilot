"""
Vendor Agent + Recommendation Agent
------------------------------------
Step 5 (weighted vendor comparison) + Step 6 (explainable recommendation)
of the AI pipeline.
"""

WEIGHTS = {
    "price": 0.30,
    "delivery": 0.20,
    "quality": 0.20,
    "warranty": 0.10,
    "risk": 0.10,
    "history": 0.10,
}


def _normalize_lower_better(values):
    """Higher score (out of 100) for lower raw value."""
    lo, hi = min(values), max(values)
    if hi == lo:
        return [100.0 for _ in values]
    return [100.0 * (hi - v) / (hi - lo) for v in values]


def _normalize_higher_better(values):
    lo, hi = min(values), max(values)
    if hi == lo:
        return [100.0 for _ in values]
    return [100.0 * (v - lo) / (hi - lo) for v in values]


def score_quotations(quotations: list[dict]) -> list[dict]:
    """
    quotations: list of dicts each containing quotation + vendor fields:
      total_price, delivery_days, warranty_months, risk_flags (list),
      defect_rate, performance_score
    Returns same list with 'score_breakdown' and 'overall_score' attached.
    """
    if not quotations:
        return quotations

    prices = [q["total_price"] or 0 for q in quotations]
    deliveries = [q["delivery_days"] or 999 for q in quotations]
    warranties = [q["warranty_months"] or 0 for q in quotations]
    defect_rates = [q["defect_rate"] if q.get("defect_rate") is not None else 2.0 for q in quotations]
    histories = [q["performance_score"] if q.get("performance_score") is not None else 70.0 for q in quotations]
    risk_counts = [len(q.get("risk_flags") or []) for q in quotations]

    price_scores = _normalize_lower_better(prices)
    delivery_scores = _normalize_lower_better(deliveries)
    warranty_scores = _normalize_higher_better(warranties)
    quality_scores = _normalize_lower_better(defect_rates)  # lower defect rate = higher quality
    risk_scores = _normalize_lower_better(risk_counts)      # fewer flags = higher score
    history_scores = _normalize_higher_better(histories)

    for i, q in enumerate(quotations):
        breakdown = {
            "price": round(price_scores[i], 1),
            "delivery": round(delivery_scores[i], 1),
            "quality": round(quality_scores[i], 1),
            "warranty": round(warranty_scores[i], 1),
            "risk": round(risk_scores[i], 1),
            "history": round(history_scores[i], 1),
        }
        overall = sum(breakdown[k] * WEIGHTS[k] for k in WEIGHTS)
        q["score_breakdown"] = breakdown
        q["overall_score"] = round(overall, 1)

    return quotations


def build_recommendation(quotations: list[dict]) -> dict:
    """Step 6 - explain *why* the top vendor was chosen, not just lowest price."""
    if not quotations:
        return {"recommended_vendor_id": None, "reasons": [], "explanation": ""}

    ranked = sorted(quotations, key=lambda q: q["overall_score"], reverse=True)
    winner = ranked[0]
    cheapest = min(quotations, key=lambda q: q["total_price"] or float("inf"))

    reasons = []

    if winner["vendor_id"] != cheapest["vendor_id"]:
        price_diff_pct = 0
        if cheapest["total_price"]:
            price_diff_pct = round(
                100 * (winner["total_price"] - cheapest["total_price"]) / cheapest["total_price"], 1
            )
        if price_diff_pct > 0:
            reasons.append(f"{price_diff_pct}% higher price than the cheapest bid")
    else:
        reasons.append("Lowest price among compared bids")

    fastest = min(quotations, key=lambda q: q["delivery_days"] or 9999)
    if winner["vendor_id"] == fastest["vendor_id"]:
        reasons.append("Fastest delivery timeline")
    else:
        slowest_delivery = max(q["delivery_days"] or 0 for q in quotations)
        if slowest_delivery and winner["delivery_days"]:
            pct_faster = round(100 * (slowest_delivery - winner["delivery_days"]) / slowest_delivery, 1)
            if pct_faster > 0:
                reasons.append(f"{pct_faster}% faster delivery than the slowest bidder")

    best_warranty = max(quotations, key=lambda q: q["warranty_months"] or 0)
    if winner["vendor_id"] == best_warranty["vendor_id"] and winner["warranty_months"]:
        reasons.append(f"Best warranty coverage ({winner['warranty_months']} months)")

    lowest_defect = min(quotations, key=lambda q: q.get("defect_rate", 2.0))
    if winner["vendor_id"] == lowest_defect["vendor_id"]:
        reasons.append("Lowest historical defect rate")

    if not (winner.get("risk_flags") or []):
        reasons.append("Fully compliant with no contractual risk flags")
    elif len(winner.get("risk_flags") or []) < max(len(q.get("risk_flags") or []) for q in quotations):
        reasons.append("Fewer contractual risk flags than competing bids")

    explanation = f"{winner['vendor_name']} is recommended (score {winner['overall_score']}/100) because:\n" + \
        "\n".join(f"\u2022 {r}" for r in reasons)

    return {
        "recommended_vendor_id": winner["vendor_id"],
        "recommended_quotation_id": winner.get("quotation_id"),
        "reasons": reasons,
        "explanation": explanation,
        "ranking": [
            {"vendor_id": q["vendor_id"], "vendor_name": q["vendor_name"], "overall_score": q["overall_score"]}
            for q in ranked
        ],
    }
