import io
import base64
from pathlib import Path

import numpy as np
import librosa
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import tensorflow as tf

MODEL_PATH = Path(__file__).parent.parent / "models" / "efficientnetb0_mimii_final.keras"
CLASSES = ["abnormal", "normal"]   # alphabetical order matches LabelEncoder

_model = None


def load_model():
    global _model
    print(f"Loading model from {MODEL_PATH} …")
    _model = tf.keras.models.load_model(MODEL_PATH)
    print("Model ready.")
    return _model


def get_model():
    if _model is None:
        load_model()
    return _model


# ── feature extraction (must stay in sync with Training notebook) ─────────────

def extract_mel(audio_bytes: bytes) -> np.ndarray:
    buf = io.BytesIO(audio_bytes)
    y, sr = librosa.load(buf, sr=22050, duration=5)
    mel = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=128)
    mel_db = librosa.power_to_db(mel, ref=np.max)

    # pad / truncate time axis to 128 frames
    if mel_db.shape[1] < 128:
        mel_db = np.pad(mel_db, ((0, 0), (0, 128 - mel_db.shape[1])), mode="constant")
    else:
        mel_db = mel_db[:, :128]

    # normalise to [0, 1]
    m = mel_db.max()
    if m != 0:
        mel_db = mel_db / m

    return mel_db   # (128, 128) float32


def predict(audio_bytes: bytes, filename: str, machine_type: str) -> dict:
    mel = extract_mel(audio_bytes)

    # (128,128) → (1, 128, 128, 3)  — EfficientNetB0 expects 3-channel input
    x = np.repeat(mel[np.newaxis, ..., np.newaxis], 3, axis=-1).astype(np.float32)

    probs = get_model().predict(x, verbose=0)[0]   # [abnormal_prob, normal_prob]

    label_idx  = int(np.argmax(probs))
    label      = CLASSES[label_idx].upper()
    confidence = float(probs[label_idx]) * 100.0

    return {
        "label":          label,
        "confidence":     round(confidence, 2),
        "abnormal_prob":  round(float(probs[0]) * 100, 2),
        "normal_prob":    round(float(probs[1]) * 100, 2),
        "spectrogram_b64": _mel_to_base64(mel),
    }


def _mel_to_base64(mel: np.ndarray) -> str:
    fig, ax = plt.subplots(figsize=(4, 3), dpi=80)
    ax.imshow(mel, aspect="auto", origin="lower", cmap="magma", interpolation="nearest")
    ax.axis("off")
    plt.tight_layout(pad=0)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", pad_inches=0)
    plt.close(fig)
    buf.seek(0)
    return base64.b64encode(buf.read()).decode()
