# Architecture & Design Document — AlchemiKiro

## System Overview
`AlchemiKiro` is built as a modular, zero-backend, client-first React + TypeScript + Three.js application so judges and users can launch any feature instantaneously from a static edge deployment.

```mermaid
graph TD
    A[User Input: SMILES / Pharmacopeia Selection] --> B[SMILES Topology, Tarjan Bridge & 3D Spring Engine]
    B --> C[3D Atom & Bond Graph]
    B --> D[Physicochemical & ADMET Heuristic Oracle]
    C --> E[Pooled Three.js WebGL Stage + Rotating Arcane Circle]
    D --> F[Arcane Blessings & Abyssal Curses + Abort-Safe LLM]
    D --> G[SVG Astrolabe 6-Axis Radar]
    H[Grimoire 3D Page-Flip Controller] --> I[Web Audio API Procedural Synthesizer]
    H --> J[2D Canvas Golden Stardust Page-Turn Overlay]
```

## Key Technical Components
1. **`src/utils/smilesEngine.ts`**:
   - Full SMILES tokenizer supporting recursive branch stacks, ring closures (`0-9`, `%10-%99`), `.` salt/fragment disconnects, aromatic atoms, and bracketed atoms with explicit hydrogens and formal charges.
   - Deterministic 3D force-directed layout (bond-length spring attraction + non-bonded repulsion) and Tarjan's bridge-finding algorithm for exact acyclic rotatable bond counting.
   - Fragment-based cLogP approximation, Ertl TPSA summation, complete hydrogen-inclusive molecular formulas, and medicinal chemistry structural alerts.
2. **`src/components/MoleculeViewport.tsx`**:
   - Pooled unit `SphereGeometry` and `CylinderGeometry` + cached per-element `MeshStandardMaterial` instances, eliminating GPU memory leaks across repeated molecule swaps, with full disposal on unmount and debounced auto-rotation resume.
3. **`src/components/PageFlipParticles.tsx` & `src/utils/soundEngine.ts`**:
   - Directional 2D Canvas golden stardust particle sweep synchronized with procedural Web Audio parchment turns and D-minor harmonic transmutation chimes.
