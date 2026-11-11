# Seedling: Offline Crop Disease Detection & Multilingual Farmer Advisory System

A resilient, offline-first Progressive Web App (PWA) and TensorFlow machine learning pipeline engineered for smallholder farming communities in Zambia.

---

## Programmatic Color Contrast Verification (Measured)

*The following values are dynamically calculated by `scripts/check_contrast.js` using the official W3C relative luminance equations:*

| Token Pair Description | Foreground | Background | Measured Contrast Ratio | WCAG AA (>4.5:1) | WCAG AAA (>7:1) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Amber Button Fill on Dark Charcoal Text** | `#1F2933` | `#F9A825` | **7.49 : 1** | ✓ Pass | ✓ Pass |
| **Status Warning on Canvas** | `#8A5300` | `#F7F9F4` | **5.97 : 1** | ✓ Pass | Fail (AA Only) |
| **Dark Charcoal Body Text on Canvas** | `#1F2933` | `#F7F9F4` | **13.92 : 1** | ✓ Pass | ✓ Pass |
| **Primary Leaf Green on Pure White** | `#2E7D32` | `#FFFFFF` | **5.13 : 1** | ✓ Pass | Fail (AA Only) |
| **Primary Leaf Green on Soft Light Green** | `#2E7D32` | `#A5D6A7` | **3.12 : 1** | Fail | Fail (AA Only) |
| **Disease Red on Pure White** | `#D32F2F` | `#FFFFFF` | **4.98 : 1** | ✓ Pass | Fail (AA Only) |


---

## Architecture & Capabilities

1. **Farmer PWA Bundle**:
   - Ultra-lean application logic (<150KB gzipped).
   - High-contrast outdoor UI with local bundled **Sora** typography.
   - Dual-pass crop-mismatch detection using localized `[selected_crop]` and `[detected_crop]` templates.
   - On-device speech playback (Web Speech API for EN and SW with missing-voice detection; decoupled offline audio packs for Kaonde and Luvale).
   - Safe agricultural advice (nutrient guidance restricted to deficiencies; zero raw chemical trade names; mandatory local extension officer referrals).
   - Universal `not_a_leaf` guardrail and rejection threshold for low-confidence scans (<70%).

2. **Decoupled Extension & Developer Tools (`/tools`)**:
   - Built outside the farmer application bundle.
   - Dataset verification gate enforcing `not_a_leaf` and required `training_region`.
   - On-device hardware profiler benchmarking load time and inference latency on 2GB RAM Android devices.
   - Multi-region field testing protocol and farmer verbal consent guidelines.

3. **Python ML Pipeline (`/scripts`)**:
   - `scripts/config.yaml`: Centralized pipeline config with mandatory `training_region`.
   - `scripts/verify_dataset.py`: Dataset health checker, reports class counts, flags imbalance >5:1, and requires local extension officer sign-off on nutrient deficiency labels.
   - `scripts/data_prep.py`: Grouped data splitting via `manifest.csv` (plant/session ID) with EXIF timestamp fallback, and harsh glare data augmentation.
   - `scripts/train_mobilenet.py`: MobileNetV2 transfer learning evaluating width multipliers $\alpha \in \{1.0, 0.75, 0.5\}$.
   - `scripts/calibrate_and_export.py`: Fits temperature $T$ and threshold $\tau$ on validation set ($\text{FPR}_{\text{neg}} \le 0.05$), evaluates on held-out test set, and exports 8-bit quantized TF.js web model.
   - `scripts/check_contrast.js`: Programmatic WCAG compliance validator.
