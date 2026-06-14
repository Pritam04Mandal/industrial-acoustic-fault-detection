# Industrial Acoustic Fault Detection Using Deep Learning

A full-stack system that classifies industrial machine sounds as **normal** or **abnormal** in real time using EfficientNetB0 transfer learning trained on the [MIMII dataset](https://zenodo.org/record/3384388).

## Project Overview

| Layer | Technology |
|---|---|
| ML model | EfficientNetB0 (TensorFlow / Keras), trained on MIMII |
| Feature extraction | Mel spectrogram — 128 × 128, via librosa |
| Backend API | FastAPI + Uvicorn, SQLite prediction log |
| Frontend dashboard | Next.js 14 (App Router), Tailwind CSS, shadcn/ui |

**Supported machines:** Fan · Pump · Slider · Valve  
**Model accuracy:** 95.86 % (internal test set) · 91.10 % (external MIMII Mini validation)

---

## Repository Structure

```
├── backend/                  # FastAPI inference server
├── frontend/                 # Next.js 14 dashboard (FactoryGuard)
├── models/
│   └── efficientnetb0_mimii_final.keras   # trained model (~51 MB)
├── EfficientNetB0_Colab_new.ipynb         # training notebook (Google Colab)
├── Testing_EfficientNetB0.ipynb           # evaluation notebook
└── prepare_mimii_dataset.py               # dataset preparation script
```

---

## Quick Start

### 1 — Clone

```bash
git clone https://github.com/pritam04mandal/industrial-acoustic-fault-detection.git
cd industrial-acoustic-fault-detection
```

### 2 — Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API available at `http://localhost:8000` · Swagger docs at `http://localhost:8000/docs`

### 3 — Frontend

```bash
cd frontend
npm install
npm run dev
```

Dashboard available at `http://localhost:3000`

---

## Dataset

The model was trained on the **MIMII (Malfunctioning Industrial Machine Investigation and Inspection)** dataset:

- 4 machine types × 4 IDs × 3 SNR levels (−6 dB, 0 dB, +6 dB)
- ~1 000 normal and ~100–143 abnormal `.wav` clips per machine ID
- Class imbalance handled via `compute_class_weight('balanced')` — no resampling

External validation used the [MIMII Mini Dataset](https://www.kaggle.com/datasets/niptloxcompany/mimii-mini-dataset-100-nums-of-all) (4 800 samples) downloaded via KaggleHub.

---

## Model Architecture

EfficientNetB0 pretrained on ImageNet, fine-tuned in two phases:

1. **Phase 1** — backbone frozen; only the classification head is trained (20 epochs)
2. **Phase 2** — all layers unfrozen; end-to-end fine-tuning at lr = 1 × 10⁻⁴ (10 epochs)

Input: mel spectrogram image `(128, 128, 1)` → replicated to `(128, 128, 3)` for EfficientNetB0 preprocessing.

---

## Author

**Pritam Mandal** — MCA Final Semester, Amity University Online  
Contact: pritammandalvnbs@gmail.com
