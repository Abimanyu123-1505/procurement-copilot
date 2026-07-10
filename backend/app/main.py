from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routers import projects, vendors, documents, analysis, po, invoices, dashboard

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Construction Procurement Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router)
app.include_router(vendors.router)
app.include_router(documents.router)
app.include_router(analysis.router)
app.include_router(po.router)
app.include_router(invoices.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Construction Procurement Copilot API"}
