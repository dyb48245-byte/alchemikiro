# Requirements Document — AlchemiKiro

## Introduction
`AlchemiKiro` is an interactive 3D Baroque Grimoire for molecular visualization and ADMET drug-likeness divination, engineered for **Kiroween 2026** (targeting **Costume Contest** and **Frankenstein** categories). It bridges medicinal cheminformatics (SMILES parsing, Tarjan bridge-based rotatable bond detection, 3D conformer generation, Lipinski Rule of 5, structural alerts) with dark-fantasy illuminated manuscript aesthetics.

## Requirements

### Requirement 1: 3D Baroque Grimoire & Golden Stardust Page-Flip Navigation
**User Story:** As a user exploring the grimoire, I want to open an embossed 3D tome and flip between chapters with parchment physics and golden particle trails.
- **Acceptance Criteria:**
  1. WHEN the application loads, THE Grimoire SHALL present an ornate closed cover featuring a rotating astrolabe seal and an invocation trigger.
  2. WHEN a user flips pages forward or backward, THE Grimoire SHALL animate a 3D perspective page turn accompanied by a directional HTML5 2D Canvas golden stardust trail and synthesized parchment audio.
  3. THE Grimoire SHALL organize tools into four modular chapters: Transmutation Altar, Codex Pharmacopeia, Astrolabe Ledger, and Kiro Architecture.

### Requirement 2: 3D Molecular Conformer & Arcane Circle Stage
**User Story:** As a chemist or curious explorer, I want to inspect any molecule in 3D suspended above a glowing rotating alchemical circle without WebGL memory degradation.
- **Acceptance Criteria:**
  1. WHEN a molecule is summoned, THE Three.js Viewport SHALL render CPK-colored jewel spheres for atoms and metallic gold cylinders for single, double, and triple bonds using pooled geometries and materials.
  2. THE Viewport SHALL render a multi-ring counter-rotating glowing alchemical geometric circle beneath the levitating molecule.
  3. WHEN a new molecule is transmuted, THE Viewport SHALL trigger a golden particle burst and cleanly dispose all GPU resources on unmount.

### Requirement 3: Client-Side SMILES Parser & Pharmacopeia
**User Story:** As a user without a local Python/RDKit backend, I want to browse curated drugs and type custom SMILES strings (including salts and bracketed ions) directly in the browser.
- **Acceptance Criteria:**
  1. THE Pharmacopeia SHALL provide at least 6 pre-validated medicinal compounds (Artemisinin, Aspirin, Caffeine, Oseltamivir, Imatinib, Taxol Core) with accurate formulas and 3D coordinates.
  2. WHEN a user inputs a custom SMILES string (including `.` salt disconnects and bracketed atoms such as `[Na+]`, `[O-]`, `[nH]`), THE SMILES Engine SHALL tokenize atoms, bonds, branches, and ring closures, compute exact implicit hydrogens and complete molecular formulas, and relax 3D coordinates via force-directed physics.

### Requirement 4: Alchemical ADMET Oracle (Blessings & Curses)
**User Story:** As a drug hunter, I want physicochemical descriptors and structural alerts translated into interpretable ADMET diagnostics.
- **Acceptance Criteria:**
  1. THE Oracle SHALL compute Molecular Weight (MW), estimated LogP, H-Bond Donors (HBD), H-Bond Acceptors (HBA), Topological Polar Surface Area (TPSA), Tarjan-bridge rotatable bonds, and Lipinski violations.
  2. THE Oracle SHALL present favorable properties as **Arcane Blessings** and structural/metabolic liabilities as **Abyssal Curses**, optionally enriched via an abort-safe OpenAI-compatible API call.
