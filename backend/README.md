# Backend — FastAPI Inference Server

REST API that accepts `.wav` audio uploads, runs EfficientNetB0 inference, and logs every prediction to SQLite.

## Stack

| Component | Detail |
|---|---|
| Framework | FastAPI + Uvicorn (ASGI) |
| ML runtime | TensorFlow 2.16 / Keras 3 |
| Audio processing | librosa 0.11 |
| Persistence | SQLite via Python `sqlite3` |

## Setup

```bash
# from the backend/ directory
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

The trained model must be present at `../models/efficientnetb0_mimii_final.keras` relative to this directory.

## Run

```bash
uvicorn main:app --reload --port 8000
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/predict` | Upload `.wav` + `machine_type` → label + confidence |
| `GET` | `/history` | Prediction log (filter by machine / label) |
| `GET` | `/stats` | Aggregate counts |
| `GET` | `/stats/daily` | Per-day breakdown (last N days) |
| `GET` | `/machines` | Per-machine-type status summary |

Interactive docs available at `http://localhost:8000/docs` once running.

## `/predict` request format

```
POST /predict
Content-Type: multipart/form-data

file        : <.wav audio file>
machine_type: fan | pump | slider | valve
```

### Example response

```json
{
  "filename": "pump_id_00_normal_00001.wav",
  "machine_type": "pump",
  "label": "NORMAL",
  "confidence": 97.3,
  "normal_prob": 97.3,
  "abnormal_prob": 2.7
}
```

## Feature Extraction

Each audio file is processed identically to the training pipeline:

```
librosa.load(file, sr=22050, duration=5)
→ mel spectrogram (n_mels=128)
→ power_to_db
→ pad / truncate to (128, 128)
→ normalise by max
→ model input shape: (1, 128, 128, 1)
```
