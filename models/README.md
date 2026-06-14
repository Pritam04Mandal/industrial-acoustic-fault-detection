# Models

This directory contains the trained EfficientNetB0 model used by the backend inference server.

## Active Model

| File | Size | Description |
|---|---|---|
| `efficientnetb0_mimii_final.keras` | ~51 MB | EfficientNetB0 fine-tuned on full MIMII dataset |

## Performance

| Evaluation Set | Accuracy |
|---|---|
| Internal held-out test set (20 %, 10 812 samples) | **95.86 %** |
| External MIMII Mini Dataset — Kaggle (4 800 samples) | **91.10 %** |

AUC score: **0.988** · Abnormal recall: **90 %** · Abnormal precision: **88 %**

## Training

The model was trained in Google Colab using the notebook `EfficientNetB0_Colab_new.ipynb` at the root of this repository.

**Architecture:** EfficientNetB0 (ImageNet weights) + GlobalAveragePooling2D + Dense(256, relu) + Dropout(0.3) + Dense(2, softmax)

**Training strategy:**
- Phase 1 — backbone frozen, head only, 20 epochs, lr = 1 × 10⁻³
- Phase 2 — all layers unfrozen, end-to-end, 10 epochs, lr = 1 × 10⁻⁴

**Class imbalance:** handled via `compute_class_weight('balanced')` passed to `model.fit()`.

## Loading the Model

```python
import tensorflow as tf
model = tf.keras.models.load_model("models/efficientnetb0_mimii_final.keras")
```

Input shape: `(batch, 128, 128, 1)` — single-channel mel spectrogram normalised to [0, 1].  
Output: softmax probabilities for `["abnormal", "normal"]` (alphabetical order).
