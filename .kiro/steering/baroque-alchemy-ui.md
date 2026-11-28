---
inclusion: always
---

# AlchemiKiro Visual & Architectural Steering Rules

## Aesthetic Identity: Dark Baroque Grimoire meets Computational Cheminformatics
Every UI component, shader, and typographic element in `AlchemiKiro` must uphold a high-contrast, dark-fantasy illuminated manuscript aesthetic fused with rigorous medicinal chemistry:

1. **Color Palette Tokens**:
   - Abyssal Obsidian Background: `#09080d`
   - Scorched Vellum / Aged Parchment Surface: `#17131e` (with subtle border `#3b2f4a` and inner vignette)
   - Arcane Burnished Gold (Primary Accent): `#d4af37` / `#f5d061`
   - Crimson Curse Alert (Toxicology / PAINS / Lipinski Violation): `#b91c1c` / `#ef4444`
   - Emerald Blessing Highlight (Favorable ADMET / Bioavailability): `#10b981` / `#34d399`

2. **Typography Hierarchy**:
   - Display & Chapter Headings: `'Cinzel Decorative', Georgia, serif`
   - Illuminated Narrative & Oracle Prose: `'Cormorant Garamond', Georgia, serif`
   - SMILES Strings, Atom Counts & Physicochemical Metrics: `'JetBrains Mono', monospace`

3. **Interactive & Performance Standards**:
   - Maintain 60fps WebGL rendering in `MoleculeViewport.tsx` using pooled Three.js geometries/materials and complete GPU disposal on unmount.
   - Zero external runtime asset dependencies: audio effects must be synthesized procedurally via Web Audio API, page-flip gold stardust trails rendered via HTML5 2D Canvas, and SMILES parsing/ADMET scoring executed deterministically client-side with abort-safe optional LLM enrichment.
