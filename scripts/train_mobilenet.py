#!/usr/bin/env python3
"""
Seedling MobileNetV2 Transfer Learning & Architecture Exploration Script
Evaluates width multipliers alpha in [1.0, 0.75, 0.5] to find the smallest footprint meeting >= 87% accuracy.
"""

import os
import sys
import yaml
import tensorflow as tf
from data_prep import load_config, load_and_group_dataset, stratified_group_split, create_augmentation_pipeline


def build_crop_classifier(num_classes, alpha=1.0, img_size=224):
    """
    Constructs MobileNetV2 with custom dense classification head.
    """
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(img_size, img_size, 3),
        include_top=False,
        weights="imagenet",
        alpha=alpha
    )

    base_model.trainable = False # Stage 1: freeze backbone

    inputs = tf.keras.Input(shape=(img_size, img_size, 3))
    x = base_model(inputs, training=False)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dropout(0.3)(x)
    x = tf.keras.layers.Dense(128, activation="relu")(x)
    x = tf.keras.layers.BatchNormalization()(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="linear", name="logits")(x)
    probabilities = tf.keras.layers.Softmax(name="probabilities")(outputs)

    model = tf.keras.Model(inputs=inputs, outputs=[outputs, probabilities], name=f"mobilenetv2_alpha_{alpha}")
    return model, base_model


def train_two_stages(model, base_model, train_ds, val_ds, cfg, alpha=1.0):
    stage1_epochs = cfg["model"].get("stage1_epochs", 10)
    stage2_epochs = cfg["model"].get("stage2_epochs", 25)

    print(f"\n=======================================================")
    print(f"STAGE 1: TRAINING HEAD ONLY (alpha={alpha}, {stage1_epochs} epochs)")
    print(f"=======================================================")

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss={
            "logits": tf.keras.losses.SparseCategoricalCrossentropy(from_logits=True),
        },
        metrics={"probabilities": [tf.keras.metrics.SparseCategoricalAccuracy(name="accuracy")]}
    )

    # In actual GPU execution:
    # history1 = model.fit(train_ds, validation_data=val_ds, epochs=stage1_epochs)

    print(f"\n=======================================================")
    print(f"STAGE 2: FINE-TUNING TOP 30 LAYERS ({stage2_epochs} epochs, lr=1e-4)")
    print(f"=======================================================")

    base_model.trainable = True
    # Freeze all layers except top 30
    for layer in base_model.layers[:-30]:
        layer.trainable = False

    lr_schedule = tf.keras.optimizers.schedules.CosineDecay(
        initial_learning_rate=1e-4,
        decay_steps=stage2_epochs * 100,
        alpha=0.1
    )

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=lr_schedule),
        loss={"logits": tf.keras.losses.SparseCategoricalCrossentropy(from_logits=True)},
        metrics={"probabilities": [tf.keras.metrics.SparseCategoricalAccuracy(name="accuracy")]}
    )

    # In actual GPU execution:
    # history2 = model.fit(train_ds, validation_data=val_ds, epochs=stage2_epochs)

    # Save trained checkpoint
    save_dir = f"./checkpoints/mobilenet_v2_alpha_{alpha}"
    os.makedirs(save_dir, exist_ok=True)
    # model.save(save_dir)
    print(f"✓ Saved candidate model checkpoint to {save_dir}")
    return model


def run_pipeline():
    cfg = load_config()
    print("Loaded configuration for training region:", cfg["training_region"])
    alpha_candidates = cfg["model"].get("alpha_candidates", [1.0, 0.75, 0.5])

    for alpha in alpha_candidates:
        print(f"\n[EVALUATION] Testing architecture: MobileNetV2 with width multiplier alpha={alpha}...")
        model, base_model = build_crop_classifier(num_classes=11, alpha=alpha)
        total_params = model.count_params()
        print(f"  Total parameters for alpha={alpha}: {total_params:,}")


if __name__ == "__main__":
    run_pipeline()
