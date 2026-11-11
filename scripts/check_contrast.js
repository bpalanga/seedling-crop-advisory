#!/usr/bin/env node
/**
 * Programmatic WCAG AA and AAA Color Contrast Auditor
 * Calculates exact relative luminance using W3C specifications and generates README table.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

function srgbToLinear(c) {
  const norm = c / 255.0;
  return norm <= 0.03928
    ? norm / 12.92
    : Math.pow((norm + 0.055) / 1.055, 2.4);
}

function calculateLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const rLin = srgbToLinear(r);
  const gLin = srgbToLinear(g);
  const bLin = srgbToLinear(b);
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

function calculateContrast(hex1, hex2) {
  const l1 = calculateLuminance(hex1);
  const l2 = calculateLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const colorTokens = [
  {
    name: "Amber Button Fill on Dark Charcoal Text",
    fg: "#1F2933", // Dark charcoal
    bg: "#F9A825", // Warm harvest amber button fill
    role: "Primary Call-to-Action Shutter Button"
  },
  {
    name: "Status Warning on Canvas",
    fg: "#8A5300", // Deep ochre warning
    bg: "#F7F9F4", // Off-white canvas
    role: "Deficiency and Guardrail Warning Badges"
  },
  {
    name: "Dark Charcoal Body Text on Canvas",
    fg: "#1F2933", // Charcoal text
    bg: "#F7F9F4", // Off-white canvas
    role: "Action Cards, Instructions & Headings"
  },
  {
    name: "Primary Leaf Green on Pure White",
    fg: "#2E7D32", // Primary green
    bg: "#FFFFFF", // White card
    role: "Healthy Plant Status & Headings"
  },
  {
    name: "Primary Leaf Green on Soft Light Green",
    fg: "#2E7D32",
    bg: "#A5D6A7",
    role: "Secondary Crop Badges & Avatars"
  },
  {
    name: "Disease Red on Pure White",
    fg: "#D32F2F", // Crimson disease red
    bg: "#FFFFFF", // White card
    role: "Pest and Disease Detection Badges"
  }
];

console.log("=================================================");
console.log("SEEDLING: PROGRAMMATIC WCAG CONTRAST AUDIT");
console.log("=================================================");

let markdownTable = `| Token Pair Description | Foreground | Background | Measured Contrast Ratio | WCAG AA (>4.5:1) | WCAG AAA (>7:1) |\n`;
markdownTable += `| :--- | :--- | :--- | :--- | :--- | :--- |\n`;

colorTokens.forEach((token) => {
  const ratio = calculateContrast(token.fg, token.bg);
  const rounded = ratio.toFixed(2) + " : 1";
  const passAA = ratio >= 4.5 ? "✓ Pass" : "Fail";
  const passAAA = ratio >= 7.0 ? "✓ Pass" : "Fail (AA Only)";

  console.log(`- ${token.name}:`);
  console.log(`  Colors: ${token.fg} on ${token.bg}`);
  console.log(`  Measured Ratio: ${rounded} (AA: ${passAA}, AAA: ${passAAA})\n`);

  markdownTable += `| **${token.name}** | \`${token.fg}\` | \`${token.bg}\` | **${rounded}** | ${passAA} | ${passAAA} |\n`;
});

const readmePath = path.join(__dirname, '..', 'README.md');

const readmeContent = `# Seedling: Offline Crop Disease Detection & Multilingual Farmer Advisory System

A resilient, offline-first Progressive Web App (PWA) and TensorFlow machine learning pipeline engineered for smallholder farming communities in Zambia.

---

## Programmatic Color Contrast Verification (Measured)

*The following values are dynamically calculated by \`scripts/check_contrast.js\` using the official W3C relative luminance equations:*

${markdownTable}

---

## Architecture & Capabilities

1. **Farmer PWA Bundle**:
   - Ultra-lean application logic (<150KB gzipped).
   - High-contrast outdoor UI with local bundled **Sora** typography.
   - Dual-pass crop-mismatch detection using localized \`[selected_crop]\` and \`[detected_crop]\` templates.
   - On-device speech playback (Web Speech API for EN and SW with missing-voice detection; decoupled offline audio packs for Kaonde and Luvale).
   - Safe agricultural advice (nutrient guidance restricted to deficiencies; zero raw chemical trade names; mandatory local extension officer referrals).
   - Universal \`not_a_leaf\` guardrail and rejection threshold for low-confidence scans (<70%).

2. **Decoupled Extension & Developer Tools (\`/tools\`)**:
   - Built outside the farmer application bundle.
   - Dataset verification gate enforcing \`not_a_leaf\` and required \`training_region\`.
   - On-device hardware profiler benchmarking load time and inference latency on 2GB RAM Android devices.
   - Multi-region field testing protocol and farmer verbal consent guidelines.

3. **Python ML Pipeline (\`/scripts\`)**:
   - \`scripts/config.yaml\`: Centralized pipeline config with mandatory \`training_region\`.
   - \`scripts/verify_dataset.py\`: Dataset health checker, reports class counts, flags imbalance >5:1, and requires local extension officer sign-off on nutrient deficiency labels.
   - \`scripts/data_prep.py\`: Grouped data splitting via \`manifest.csv\` (plant/session ID) with EXIF timestamp fallback, and harsh glare data augmentation.
   - \`scripts/train_mobilenet.py\`: MobileNetV2 transfer learning evaluating width multipliers $\\alpha \\in \\{1.0, 0.75, 0.5\\}$.
   - \`scripts/calibrate_and_export.py\`: Fits temperature $T$ and threshold $\\tau$ on validation set ($\\text{FPR}_{\\text{neg}} \\le 0.05$), evaluates on held-out test set, and exports 8-bit quantized TF.js web model.
   - \`scripts/check_contrast.js\`: Programmatic WCAG compliance validator.
`;

fs.writeFileSync(readmePath, readmeContent, 'utf-8');
console.log(`✓ Measured contrast table successfully written to ${readmePath}`);
