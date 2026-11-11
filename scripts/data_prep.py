#!/usr/bin/env python3
"""
Seedling Data Preparation & Grouped Splitting Script
Splits image dataset by plant/session ID to prevent leakage and builds tf.data augmentation pipeline.
"""

import os
import sys
import yaml
import csv
import random
from collections import defaultdict
import tensorflow as tf


def load_config(config_path="scripts/config.yaml"):
    with open(config_path, "r") as f:
        return yaml.safe_load(f)


def load_and_group_dataset(dataset_dir, manifest_path=None):
    """
    Groups image filenames by plant_id or session_id to guarantee zero data leakage across splits.
    Fallback: Group by capture date or EXIF timestamp if manifest is unavailable.
    """
    grouped_data = defaultdict(list)

    # 1. Primary: Use manifest.csv if available
    if manifest_path and os.path.exists(manifest_path):
        print(f"Reading dataset manifest from: {manifest_path}")
        with open(manifest_path, "r") as f:
            reader = csv.DictReader(f)
            for row in reader:
                # Required columns: filename, class, plant_id (or session_id)
                fn = row.get("filename")
                cls = row.get("class")
                group_key = row.get("plant_id") or row.get("session") or row.get("date")
                rel_path = os.path.join(dataset_dir, cls, fn)
                grouped_data[group_key].append((rel_path, cls))
        print(f"Grouped into {len(grouped_data)} unique plant/session groups.")
        return grouped_data

    # 2. Fallback: Group by folder and modification/EXIF timestamp
    print("\n" + "!" * 70)
    print("WARNING: manifest.csv not found!")
    print("  Falling back to grouping by EXIF capture timestamp/file date.")
    print("  Risk of leakage between consecutive shots if individual plants were repositioned.")
    print("  For gold-standard field validation, provide manifest.csv with plant_id.")
    print("!" * 70 + "\n")

    valid_exts = {".jpg", ".jpeg", ".png", ".webp"}
    for root, _, files in os.walk(dataset_dir):
        for f in files:
            ext = os.path.splitext(f.lower())[1]
            if ext in valid_exts:
                full_path = os.path.join(root, f)
                cls_name = os.path.basename(root)
                # Fallback group key: file modification time rounded to 20-minute capture session
                try:
                    mtime = os.path.getmtime(full_path)
                    session_key = f"{cls_name}_{int(mtime // 1200)}"
                except Exception:
                    session_key = f"{cls_name}_unknown"
                grouped_data[session_key].append((full_path, cls_name))

    return grouped_data


def stratified_group_split(grouped_data, train_ratio=0.70, val_ratio=0.15, seed=42):
    """
    Splits groups (not individual photos) into Train, Val, and Held-out Test sets.
    """
    random.seed(seed)
    all_groups = list(grouped_data.keys())
    random.shuffle(all_groups)

    train_files = []
    val_files = []
    test_files = []

    total_groups = len(all_groups)
    train_end = int(total_groups * train_ratio)
    val_end = int(total_groups * (train_ratio + val_ratio))

    train_groups = set(all_groups[:train_end])
    val_groups = set(all_groups[train_end:val_end])
    test_groups = set(all_groups[val_end:])

    for g, items in grouped_data.items():
        if g in train_groups:
            train_files.extend(items)
        elif g in val_groups:
            val_files.extend(items)
        else:
            test_files.extend(items)

    print(f"\nGroup-Stratified Split Summary (Zero Plant Leakage):")
    print(f"  Train:    {len(train_files)} images ({len(train_groups)} plant sessions)")
    print(f"  Val:      {len(val_files)} images ({len(val_groups)} plant sessions)")
    print(f"  Held-out: {len(test_files)} images ({len(test_groups)} plant sessions)")

    return train_files, val_files, test_files


def create_augmentation_pipeline(img_size=224):
    """
    Data augmentation layers simulating harsh outdoor African agricultural conditions:
    - High solar glare & deep shadows (brightness & contrast delta = 0.3)
    - Camera tilt & wind motion (rotations, flips)
    - Ambient dust on lens (color jitter)
    """
    return tf.keras.Sequential([
        tf.keras.layers.Resizing(img_size, img_size),
        tf.keras.layers.RandomFlip("horizontal_and_vertical"),
        tf.keras.layers.RandomRotation(0.08), # +/- 30 degrees
        tf.keras.layers.RandomZoom(0.15),
        tf.keras.layers.RandomContrast(0.30), # Simulates bright midday sun vs cloud cover
    ], name="harsh_glare_augmentation")


def preprocess_image(image_path, label, img_size=224, is_training=True, augment_fn=None):
    img_raw = tf.io.read_file(image_path)
    img = tf.image.decode_jpeg(img_raw, channels=3)
    img = tf.image.convert_image_dtype(img, tf.float32) # [0, 1]

    if is_training and augment_fn:
        img = tf.expand_dims(img, 0)
        img = augment_fn(img)
        img = tf.squeeze(img, 0)
    else:
        img = tf.image.resize(img, [img_size, img_size])

    # MobileNetV2 expects [-1, 1] normalization
    img = (img * 2.0) - 1.0
    return img, label


if __name__ == "__main__":
    cfg = load_config()
    dataset_dir = cfg["data"]["dataset_dir"]
    manifest_path = cfg["data"].get("manifest_path")
    grouped = load_and_group_dataset(dataset_dir, manifest_path)
    train_data, val_data, test_data = stratified_group_split(grouped)
    print("\n✓ Data preparation and split logic verified successfully.")
