# Construction Procurement Copilot — Working Prototype

An end-to-end MVP of the AI Procurement Intelligence Platform: upload vendor
quotations, get an explainable AI recommendation, generate a purchase order,
and catch invoice discrepancies and fraud risk — all backed by a real
FastAPI + SQLite backend and a React/Tailwind frontend.

This is a **rule-based / heuristic AI pipeline** (regex + weighted scoring),
not an LLM integration — it was built this way so the prototype runs
completely offline with zero API keys and is fast to demo. The architecture
(`backend/app/services/`) is structured so each step (parsing, clause
summarization, scoring, recommendation) can be swapped for a real LLM call
later without touching the routers or frontend.

## What's implemented (Phase 2 MVP scope)

- Project creation
- Vendor portal (add vendors, performance/defect/on-time stats)
- Upload vendor quotations (PDF) → AI extracts structured fields (price,
  quantity, warranty, delivery, payment terms, tax) + flags risky clauses
  (penalty clauses, non-refundable terms, high advance payments, etc.)
- Weighted vendor comparison engine (price 30% / delivery 20% / quality 20% /
  warranty 10% / risk 10% / history 10%) — matches the roadmap's exact
  weighting model
- Explainable AI recommendation (not just "cheapest wins" — explains *why*)
- One-click Purchase Order generation as a real PDF with an approval stamp
- Invoice upload + verification against the PO: quantity/price mismatch
  detection, duplicate invoice detection, inflated-pricing flag, risk score
- Procurement dashboard: total spend, active vendors, pending approvals,
  high-risk contracts, cost savings, monthly spend chart, vendor rankings,
  risk distribution, recent activity feed

Sample test data (Phase 10 of the roadmap) is included: three vendor
quotations (cheap/risky, balanced, premium) and one invoice with intentional
quantity + price mismatches, in `backend/sample_data/`.

## Project structure

```
procurement-copilot/
  backend/
    app/
      main.py            FastAPI app + router registration
      models.py          SQLAlchemy models (SQLite)
      schemas.py          Pydantic response models
      routers/            projects, vendors, documents, analysis, po, invoices, dashboard
      services/
        parser.py          PDF text extraction + field/clause extraction ("Document Agent")
        scoring.py          Weighted vendor scoring + recommendation ("Vendor/Recommendation Agent")
        po_generator.py     PDF purchase order generation ("Purchase Order Agent")
        invoice_verifier.py Mismatch + fraud detection ("Invoice/Fraud Agent")
    sample_data/           Sample vendor quotations + a discrepant invoice, plus the generator script
    requirements.txt
  frontend/
    src/
      pages/               Login, Dashboard, Projects, ProjectDetail (AI analysis), Vendors,
                           PurchaseOrders, InvoiceVerification
      components/          Layout (nav), Stamp (status badge), Gauge (score dial)
      api.js               API client
```

## Running it locally

### Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate   # optional but recommended
pip install -r requirements.txt
python3 -m uvicorn app.main:app --reload --port 8000
```

The API will be at `http://localhost:8000`. SQLite database file
(`procurement.db`) is created automatically on first run in `backend/`.

To load the sample data:
```bash
cd backend
python3 sample_data/generate_samples.py   # regenerates the 4 sample PDFs if needed
```
Then use the Vendor Portal and a Project's upload panel in the UI to upload
`sample_data/vendor_a_quotation.pdf`, `vendor_b_quotation.pdf`, and
`vendor_c_quotation.pdf` against three vendors, click **Run AI Analysis**,
generate a PO for the recommended vendor, then upload
`sample_data/invoice_with_errors.pdf` in Invoice Verification against that PO
to see the mismatch detection in action.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173` and proxies `/api/*` to the backend at
`localhost:8000` (see `vite.config.js`). Log in with any email/password —
auth is a stub for this prototype.

## Demo script (maps to Phase 11 of the roadmap)

1. Create a project (e.g. "Riverside Tower - Phase 2").
2. Add 3 vendors in the Vendor Portal.
3. In the project, upload each vendor's quotation PDF against the matching vendor.
4. Click **Run AI Analysis** — see extracted fields, risk flags, vendor
   comparison gauges, and the explainable recommendation.
5. Generate a Purchase Order for the recommended vendor; approve it; download the PDF.
6. In Invoice Verification, upload an invoice against that PO — see quantity/
   price mismatches and a risk score if the invoice doesn't match.
7. Check the Dashboard for spend, vendor rankings, risk distribution, and
   recent activity.

## Marked as future work (per the roadmap's Phase 2 scope control)

- OCR for scanned/image-based documents (current parsing assumes text-layer PDFs)
- Real LLM-based clause understanding and RAG over procurement policy/contract history (stubbed with regex heuristics — swap in `services/parser.py` and `services/scoring.py`)
- Vector DB (Qdrant/FAISS) + Neo4j knowledge graph
- Multi-agent orchestration layer (currently each "agent" is a plain Python function/module — see comments in `services/`)
- Role-based auth, PostgreSQL in place of SQLite, email-to-vendor PO delivery
