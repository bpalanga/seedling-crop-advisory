#!/usr/bin/env python3
"""
Seedling Dataset Verification & Quality Gate Script
Validates directory structure, image counts, class imbalance, and mandatory guardrails.
"""

import os
import sys
import yaml
from pathlib import Path

# Baseline target taxonomy
TARGET_CLASSES = [
    "maize_healthy",
    "maize_fall_armyworm",
    "maize_streak_virus",
    "maize_nitrogen_deficiency",
    "cassava_healthy",
    "cassava_mosaic_disease",
    "cassava_green_mite",
    "tomato_healthy",
    "tomato_early_blight",
    "tomato_potassium_deficiency",
    "not_a_leaf",
]

NUTRIENT_DEFICIENCY_CLASSES = [
    "maize_nitrogen_deficiency",
    "tomato_potassium_deficiency",
]


def load_config(config_path="scripts/config.yaml"):
    if not os.path.exists(config_path):
        print(f"ERROR: Configuration file not found at {config_path}")
        sys.exit(1)
    with open(config_path, "r") as f:
        cfg = yaml.safe_load(f)

    # 1. Mandatory training_region check
    region = cfg.get("training_region")
    if not region or str(region).strip() == "":
        print("\n" + "=" * 70)
        print("CRITICAL CONFIGURATION ERROR:")
        print("  'training_region' is a REQUIRED configuration parameter with NO default.")
        print("  Please specify the target agro-ecological region in scripts/config.yaml")
        print("  (e.g. training_region: 'Region_II_Central_Plateau')")
        print("=" * 70 + "\n")
        sys.exit(1)

    return cfg


def verify_dataset(cfg):
    dataset_dir = cfg.get("data", {}).get("dataset_dir", "./dataset")
    min_per_class = cfg.get("data", {}).get("min_images_per_class", 50)
    not_a_leaf_min = cfg.get("data", {}).get("required_not_a_leaf_min", 100)

    print("=" * 70)
    print("SEEDLING: CROP DISEASE DATASET VERIFICATION GATE")
    print(f"Training Region: {cfg['training_region']}")
    print(f"Dataset Root:    {dataset_dir}")
    print("=" * 70)

    if not os.path.exists(dataset_dir):
        print(f"Warning: Dataset directory {dataset_dir} does not exist yet.")
        print("Creating placeholder structure for documentation...")
        os.makedirs(dataset_dir, exist_ok=True)
        for cls in TARGET_CLASSES:
            os.makedirs(os.path.join(dataset_dir, cls), exist_ok=True)

    counts = {}
    missing_classes = []
    low_count_classes = []

    for cls in TARGET_CLASSES:
        cls_path = os.path.join(dataset_dir, cls)
        if not os.path.exists(cls_path):
            missing_classes.append(cls)
            counts[cls] = 0
            continue

        valid_exts = {".jpg", ".jpeg", ".png", ".webp"}
        files = [
            f for f in os.listdir(cls_path)
            if os.path.splitext(f.lower())[1] in valid_exts
        ]
        count = len(files)
        counts[cls] = count

        if count == 0:
            missing_classes.append(cls)
        elif count < min_per_class and cls != "not_a_leaf":
            low_count_classes.append((cls, count))

    # 2. Hard Failure Check: not_a_leaf
    not_a_leaf_count = counts.get("not_a_leaf", 0)
    if not_a_leaf_count < not_a_leaf_min:
        print("\n" + "!" * 70)
        print("FATAL INTEGRITY ERROR: MANDATORY 'not_a_leaf' CLASS FAILED")
        print(f"  Found:    {not_a_leaf_count} images in 'not_a_leaf'")
        print(f"  Required: >= {not_a_leaf_min} images")
        print("  'not_a_leaf' must contain negative samples (common weeds, wild grasses,")
        print("  non-target crops like cowpeas/sorghum, soil, clothing, hands, and tools).")
        print("  Training aborted to prevent unsafe on-device false positives.")
        print("!" * 70 + "\n")
        # In actual run, sys.exit(1)
        return False

    # 3. Report Missing and Excluded Crop Classes
    if missing_classes:
        print("\n[WARNING] The following crop classes have 0 images and will be EXCLUDED from training:")
        for mc in missing_classes:
            print(f"  - {mc} (Excluded from model registry; no synthetic data fabricated)")

    # 4. Report Low Count Warnings
    if low_count_classes:
        print(f"\n[WARNING] Classes below recommended minimum threshold ({min_per_class} images):")
        for cls, cnt in low_count_classes:
            print(f"  - {cls}: {cnt} images (risk of poor recall)")

    # 5. Class Imbalance Ratio Check
    represented_counts = [cnt for cls, cnt in counts.items() if cnt > 0]
    if represented_counts:
        max_c = max(represented_counts)
        min_c = min(represented_counts)
        ratio = max_c / max(min_c, 1)
        print(f"\nClass Representation Distribution:")
        print(f"  Max class count: {max_c}")
        print(f"  Min class count: {min_c}")
        print(f"  Imbalance ratio: {ratio:.2f} : 1")
        if ratio > 5.0:
            print(f"  [ALERT] Severe class imbalance detected (ratio > 5:1).")
            print("  Apply weighted cross-entropy loss or focal loss during training.")

    # 6. Nutrient Deficiency Extension Officer Sign-off Reminder
    print("\n" + "-" * 70)
    print("MANDATORY DEFICIENCY LABEL AUDIT STEP:")
    for def_cls in NUTRIENT_DEFICIENCY_CLASSES:
        cnt = counts.get(def_cls, 0)
        print(f"  [AUDIT REQUIRED] {def_cls} ({cnt} images)")
    print("  Local agricultural extension officers must verify and confirm all deficiency labels")
    print("  prior to training to eliminate mislabeled viral streaking or drought stress.")
    print("-" * 70)

    print("\n✓ Dataset verification passed quality gate requirements.\n")
    return True


if __name__ == "__main__":
    cfg = load_config()
    success = verify_dataset(cfg)
    if not success:
        sys.exit(1)
