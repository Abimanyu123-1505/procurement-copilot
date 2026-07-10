from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/projects", tags=["projects"])


@router.post("", response_model=schemas.ProjectOut)
def create_project(payload: schemas.ProjectCreate, db: Session = Depends(get_db)):
    project = models.Project(
        name=payload.name, budget=payload.budget, timeline=payload.timeline,
        site_data=payload.site_data
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.get("", response_model=List[schemas.ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).order_by(models.Project.created_at.desc()).all()


@router.get("/{project_id}", response_model=schemas.ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(404, "Project not found")
    return project


@router.get("/{project_id}/documents")
def get_project_documents(project_id: int, db: Session = Depends(get_db)):
    docs = db.query(models.Document).filter(models.Document.project_id == project_id).all()
    return [
        {
            "id": d.id, "doc_type": d.doc_type, "filename": d.filename,
            "uploaded_at": d.uploaded_at,
        } for d in docs
    ]


@router.get("/{project_id}/quotations", response_model=List[schemas.QuotationOut])
def get_project_quotations(project_id: int, db: Session = Depends(get_db)):
    return db.query(models.Quotation).filter(models.Quotation.project_id == project_id).all()
