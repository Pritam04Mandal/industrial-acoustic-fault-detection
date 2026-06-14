from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

import database
import model as model_module


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.init_db()
    model_module.load_model()
    yield


app = FastAPI(title="FactoryGuard API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    machine_type: str = Form(...),
):
    if not file.filename.lower().endswith(".wav"):
        raise HTTPException(status_code=400, detail="Only .wav files are accepted.")

    audio_bytes = await file.read()
    if len(audio_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    result = model_module.predict(audio_bytes, file.filename, machine_type)

    database.insert_prediction(
        machine_type=machine_type,
        filename=file.filename,
        label=result["label"],
        confidence=result["confidence"],
        normal_prob=result["normal_prob"],
        abnormal_prob=result["abnormal_prob"],
    )

    return {"filename": file.filename, "machine_type": machine_type, **result}


@app.get("/history")
def history(
    limit: int = Query(50, ge=1, le=500),
    machine_type: Optional[str] = Query(None),
    label: Optional[str] = Query(None),
):
    return database.get_history(limit=limit, machine_type=machine_type, label=label)


@app.get("/stats")
def stats():
    return database.get_stats()


@app.get("/machines")
def machines():
    return database.get_machine_status()


@app.get("/stats/daily")
def stats_daily(days: int = Query(7, ge=1, le=30)):
    return database.get_daily_stats(days)
