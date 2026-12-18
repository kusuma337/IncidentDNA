
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware

from backend.agent import analyze_incident
from backend.memory import (
    retain_memory,
    recall_memory,
    reflect_memory
)

app = FastAPI(
    title="IncidentDNA",
    description="AI Incident Response Agent with Persistent Memory",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


class IncidentRequest(BaseModel):
    incident: str = Field(min_length=10, max_length=20000)
    use_memory: bool = True


class MemoryRequest(BaseModel):
    incident_id: str
    service: str
    error: str
    root_cause: str
    successful_solution: str
    failed_solution: str = ""
    verified: bool = False
    simulated: bool = True


class SearchRequest(BaseModel):
    query: str = Field(min_length=3, max_length=5000)


@app.get("/")
def home():
    return {
        "project": "IncidentDNA",
        "status": "Running",
        "version": "1.0.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/analyze")
def analyze(request: IncidentRequest):
    try:
        return analyze_incident(
            request.incident,
            request.use_memory
        )
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Incident analysis failed. Check API configuration."
        )


@app.post("/memory/retain")
def retain(request: MemoryRequest):

    if not request.verified:
        raise HTTPException(
            status_code=400,
            detail="Resolution must be verified before storing."
        )

    incident_type = (
        "Simulated incident"
        if request.simulated
        else "Real incident"
    )

    content = f"""
    Type: {incident_type}
    Incident ID: {request.incident_id}
    Service: {request.service}
    Error: {request.error}
    Root cause: {request.root_cause}
    Failed solution: {request.failed_solution}
    Successful solution: {request.successful_solution}
    Resolution verified by user.
    """

    try:
        retain_memory(content)

        return {
            "status": "success",
            "message": "Verified incident stored in Hindsight",
            "incident_id": request.incident_id
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Memory storage failed."
        )


@app.post("/memory/recall")
def recall(request: SearchRequest):
    try:
        memories = recall_memory(request.query)

        return {
            "query": request.query,
            "memories_found": len(memories),
            "memories": memories
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Memory retrieval failed."
        )


@app.post("/memory/reflect")
def reflect(request: SearchRequest):
    try:
        return {
            "query": request.query,
            "insights": reflect_memory(request.query)
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Memory reflection failed."
        )
