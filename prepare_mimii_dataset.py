"""
Preprocesses the MIMII dataset into balanced mel-spectrogram features.
Balancing is done on file paths BEFORE feature extraction so RAM usage
stays low even on a large dataset.

Run once locally:
    source .venv/bin/activate
    python prepare_mimii_dataset.py

Output (upload this folder to Google Drive):
    mimii_dataset/X.npy    — shape (N, 128, 128, 1), float32
    mimii_dataset/y.npy    — shape (N,), int8  (0=abnormal, 1=normal)
    mimii_dataset/meta.npz — counts per machine type
"""

import os
import numpy as np
import librosa
from glob import glob

BASE_PATH       = "/Volumes/CrucialSSD/Dataset"
MIMII_EXTRACTED = os.path.join(BASE_PATH, "extracted")
OUT_DIR         = os.path.join(BASE_PATH, "mimii_dataset")

MACHINES        = ["fan", "pump", "slider", "valve"]
DB_LEVELS       = ["-6_dB", "0_dB", "6_dB"]

os.makedirs(OUT_DIR, exist_ok=True)


def extract_features(file_path):
    try:
        audio, sr   = librosa.load(file_path, sr=22050, duration=5)
        mel_spec    = librosa.feature.melspectrogram(y=audio, sr=sr, n_mels=128)
        mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)

        padded = np.zeros((128, 128), dtype=np.float32)
        width  = min(128, mel_spec_db.shape[1])
        padded[:, :width] = mel_spec_db[:, :width]

        max_val = np.max(np.abs(padded))
        if max_val > 0:
            padded /= max_val

        return padded
    except Exception as e:
        print(f"  [error] {file_path}: {e}")
        return None


def collect_paths():
    """Collect all file paths grouped by machine type."""
    # paths_by_machine: { machine: { "normal": [...], "abnormal": [...] } }
    paths_by_machine = {m: {"normal": [], "abnormal": []} for m in MACHINES}

    print("\nScanning files...\n")
    for db in DB_LEVELS:
        for machine in MACHINES:
            folder = os.path.join(MIMII_EXTRACTED, f"{db}_{machine}", machine)
            if not os.path.exists(folder):
                print(f"  [skip] {db}_{machine}")
                continue
            for mid in sorted(os.listdir(folder)):
                for label in ["normal", "abnormal"]:
                    label_path = os.path.join(folder, mid, label)
                    if not os.path.exists(label_path):
                        continue
                    for fp in glob(os.path.join(label_path, "*.wav")):
                        paths_by_machine[machine][label].append(fp)

    print(f"  {'Machine':<10} {'Normal':>8} {'Abnormal':>10}")
    print("  " + "-" * 32)
    for machine in MACHINES:
        n = len(paths_by_machine[machine]["normal"])
        a = len(paths_by_machine[machine]["abnormal"])
        print(f"  {machine:<10} {n:>8} {a:>10}")

    return paths_by_machine


def flatten_paths(paths_by_machine, seed=42):
    """
    Keep ALL normal and ALL abnormal samples.
    Class imbalance is handled by class_weight during training — not by dropping data.
    """
    rng = np.random.default_rng(seed)
    all_paths = []
    machine_counts = {}

    print("\nKeeping all samples (class_weight handles imbalance)...\n")
    print(f"  {'Machine':<10} {'Normal':>8} {'Abnormal':>10} {'Total':>8}")
    print("  " + "-" * 40)

    for machine in MACHINES:
        normal_fps   = paths_by_machine[machine]["normal"]
        abnormal_fps = paths_by_machine[machine]["abnormal"]

        for fp in normal_fps:
            all_paths.append((fp, "normal", machine))
        for fp in abnormal_fps:
            all_paths.append((fp, "abnormal", machine))

        machine_counts[machine] = {"normal": len(normal_fps), "abnormal": len(abnormal_fps)}
        print(f"  {machine:<10} {len(normal_fps):>8} {len(abnormal_fps):>10} {len(normal_fps)+len(abnormal_fps):>8}")

    rng.shuffle(all_paths)
    n_total = len(all_paths)
    n_normal   = sum(1 for _, l, _ in all_paths if l == "normal")
    n_abnormal = sum(1 for _, l, _ in all_paths if l == "abnormal")
    print(f"  {'TOTAL':<10} {n_normal:>8} {n_abnormal:>10} {n_total:>8}")
    return all_paths, machine_counts


if __name__ == "__main__":
    print("=" * 50)
    print("Preprocessing MIMII dataset")
    print(f"Output: {OUT_DIR}")
    print("=" * 50)

    # Step 1 — scan paths (no audio loaded)
    paths_by_machine = collect_paths()

    # Step 2 — flatten all paths, no undersampling
    balanced_paths, machine_counts = flatten_paths(paths_by_machine)

    # Step 3 — extract features for all files
    print(f"\nExtracting features for {len(balanced_paths)} files...")
    X, y, machines = [], [], []
    total = len(balanced_paths)

    for i, (fp, label, machine) in enumerate(balanced_paths):
        if i % 500 == 0:
            print(f"  {i}/{total}", flush=True)
        feat = extract_features(fp)
        if feat is not None:
            X.append(feat)
            y.append(1 if label == "normal" else 0)
            machines.append(machine)

    X_np = np.array(X, dtype=np.float32)[..., np.newaxis]  # (N, 128, 128, 1)
    y_np = np.array(y, dtype=np.int8)

    print(f"\nFinal dataset : {len(X_np)} samples")
    print(f"  normal      : {(y_np == 1).sum()}")
    print(f"  abnormal    : {(y_np == 0).sum()}")

    # Step 4 — save
    x_path    = os.path.join(OUT_DIR, "X.npy")
    y_path    = os.path.join(OUT_DIR, "y.npy")
    meta_path = os.path.join(OUT_DIR, "meta.npz")

    print(f"\nSaving to {OUT_DIR} ...")
    np.save(x_path, X_np)
    np.save(y_path, y_np)
    np.savez(meta_path,
             total=len(X_np),
             normal=int((y_np == 1).sum()),
             abnormal=int((y_np == 0).sum()),
             machines=MACHINES,
             **{f"{m}_normal":   machine_counts[m]["normal"]   for m in MACHINES},
             **{f"{m}_abnormal": machine_counts[m]["abnormal"] for m in MACHINES})

    size_mb = os.path.getsize(x_path) / 1e6
    print("Done.")
    print(f"  X    : {X_np.shape}  {X_np.dtype}  ({size_mb:.1f} MB)")
    print(f"  y    : {y_np.shape}  {y_np.dtype}")
    print(f"\nUpload the '{OUT_DIR}' folder to Google Drive, then run EfficientNetB0_Colab.ipynb.")
