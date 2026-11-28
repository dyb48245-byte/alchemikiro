# AlchemiKiro — Baroque Molecular Grimoire & ADMET Oracle

> **Kiroween 2026 Submission** · Targeting **Costume Contest** & **Frankenstein** Categories  
> *“Ars Cheminformatica & Divinatio ADMET” — Where 17th-Century Illuminated Manuscript Aesthetics Meet Real-Time 3D Medicinal Chemistry.*

[![License: MIT](https://img.shields.io/badge/License-MIT-d4af37.svg)](LICENSE)
[![Built with Kiro](https://img.shields.io/badge/Built%20with-Kiro%20IDE-8b5cf6.svg)](https://kiro.dev)
[![React 18 + Three.js](https://img.shields.io/badge/Stack-React%2018%20%7C%20Three.js%20%7C%20TypeScript-10b981.svg)](#architecture)

---

## Overview

**AlchemiKiro** reimagines computational drug discovery as an interactive **3D Baroque Alchemical Grimoire**. Instead of sterile spreadsheet dashboards, medicinal chemists, students, and curious explorers unseal an embossed obsidian-and-gold tome to transmute raw **SMILES** strings into levitating **3D WebGL molecular conformers** suspended above a counter-rotating **Arcane Geometric Circle**.

Every summoned molecule is analyzed in real time by a client-side cheminformatics oracle that translates molecular weight, Wildman-Crippen `cLogP`, Ertl `TPSA`, Tarjan-bridge rotatable bonds, Lipinski's Rule of 5, and structural alerts into **Arcane Blessings** (favorable bioavailability & target affinity traits) and **Abyssal Curses** (metabolic liabilities, endoperoxide reactivity, salt counterions, or lipophilic CYP3A4 risks).

---

## Key Features

1. **Interactive 3D Baroque Grimoire & Directional Stardust Page Flips**
   - Embossed cover with rotating astrolabe seal, 3D perspective page turns, and a custom **HTML5 2D Canvas golden stardust trail** sweeping across the tome spine.
   - Procedural **Web Audio API** soundscape synthesizing parchment page rustles and D-minor harmonic transmutation chimes without external audio files.
2. **Leak-Free Pooled 3D Molecular Stage & Glowing Arcane Circle (`Three.js`)**
   - CPK-colored jewel atoms (including counterions/metals) and metallic gold single, double, and triple bonds rendered with pooled unit geometries/materials and complete GPU disposal on unmount.
3. **Zero-Backend Client-Side SMILES Parser & 3D Conformer Engine**
   - Parses arbitrary SMILES strings (rings, branches, aromatic atoms, `.` salt disconnects, and bracketed ions like `[Na+]`, `[O-]`, `[NH4+]`), calculates exact Hill-system formulas including hydrogens, counts acyclic rotatable bonds via Tarjan's bridge algorithm, and relaxes 3D conformers in `<15ms`.
4. **Curated Medicinal Pharmacopeia + Abort-Safe ADMET Divination**
   - Includes pre-inscribed clinical compounds (**Artemisinin**, **Acetylsalicylic Acid**, **Caffeine**, **Oseltamivir**, **Imatinib**, **Taxol Diterpene Core**) alongside custom SMILES transmutation, a 6-axis SVG Astrolabe Radar, and abort-safe optional OpenAI-compatible LLM prophecy enrichment.

---

## How Kiro IDE Shaped Development (`.kiro/` Directory)

In full compliance with **Kiroween 2026** rules, the root `.kiro/` directory is preserved and actively drove the engineering lifecycle:

- **`.kiro/specs/alchemikiro-grimoire/`**: Complete `requirements.md` (EARS acceptance criteria), `design.md` (Mermaid dataflow architecture), and `tasks.md`.
- **`.kiro/steering/baroque-alchemy-ui.md`**: Global design steering enforcing the `#09080d` obsidian / `#17131e` scorched vellum / `#d4af37` burnished gold palette, GPU disposal discipline, and zero-backend resilience.
- **`.kiro/hooks/grimoire-typecheck.kiro.hook`**: Automated `fileEdited` hook auditing TypeScript strictness, resource disposal, and visual token consistency.

---

## Quickstart (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Launch the development server
npm run dev

# 3. Build production bundle
npm run build
```

---

## License

Released under the [MIT License](LICENSE).
