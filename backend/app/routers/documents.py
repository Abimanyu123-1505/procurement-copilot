import os
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db
from ..services.parser import extract_text

router = APIRouter(tags=["documents"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload-document")
async def upload_document(
    project_id: int = Form(...),
    doc_type: str = Form(...),  # BOQ, Specification, Drawing, Quotation, Invoice, DeliveryReceipt
    vendor_id: int = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(404, "Project not found")

    project_dir = os.path.join(UPLOAD_DIR, str(project_id))
    os.makedirs(project_dir, exist_ok=True)
    filepath = os.path.join(project_dir, file.filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    extracted_text = ""
    if file.filename.lower().endswith(".pdf"):
        extracted_text = extract_text(filepath)

    doc = models.Document(
        project_id=project_id,
        vendor_id=vendor_id,
        doc_type=doc_type,
        filename=file.filename,
        filepath=filepath,
        extracted_text=extracted_text,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    return {
        "id": doc.id,
        "filename": doc.filename,
        "doc_type": doc.doc_type,
        "vendor_id": vendor_id,
        "text_preview": extracted_text[:500],
    }
