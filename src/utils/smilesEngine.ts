import {
  AdmetDescriptors,
  AtomNode,
  BondEdge,
  ElementSymbol,
  MoleculeEntry,
  OracleReading,
} from '../types/alchemy';

const ATOMIC_WEIGHTS: Record<ElementSymbol, number> = {
  C: 12.011,
  N: 14.007,
  O: 15.999,
  S: 32.06,
  P: 30.974,
  F: 18.998,
  Cl: 35.45,
  Br: 79.904,
  I: 126.9,
  H: 1.008,
  B: 10.81,
  Si: 28.085,
  Na: 22.99,
  K: 39.098,
  Li: 6.94,
  Ca: 40.078,
  Mg: 24.305,
  Fe: 55.845,
  Zn: 65.38,
};

const VALENCE: Record<ElementSymbol, number> = {
  C: 4,
  N: 3,
  O: 2,
  S: 2,
  P: 3,
  F: 1,
  Cl: 1,
  Br: 1,
  I: 1,
  H: 1,
  B: 3,
  Si: 4,
  Na: 0,
  K: 0,
  Li: 0,
  Ca: 0,
  Mg: 0,
  Fe: 0,
  Zn: 0,
};

const METAL_ELEMENTS = new Set<ElementSymbol>(['Na', 'K', 'Li', 'Ca', 'Mg', 'Fe', 'Zn']);

interface ParsedGraph {
  atoms: AtomNode[];
  bonds: BondEdge[];
  ringCount: number;
}

/**
 * Parse a bracketed SMILES atom token such as [Na+], [O-], [NH4+], [nH], [C@@H].
 */
function parseBracketedAtom(inside: string): {
  element: ElementSymbol;
  aromatic: boolean;
  explicitH: number;
  charge: number;
} {
  // Strip leading isotope digits
  const withoutIsotope = inside.replace(/^\d+/, '');

  // Match two-letter elements before single-letter elements so [Na+] isn't read as N
  const elemMatch = withoutIsotope.match(
    /^(Cl|Br|Si|Na|Ca|Mg|Fe|Zn|Li|[CNOSPFIBHKcnospb])/
  );
  const rawSym = elemMatch ? elemMatch[1] : 'C';
  const aromatic = rawSym.length === 1 && rawSym === rawSym.toLowerCase();
  const normalized = (rawSym.charAt(0).toUpperCase() + rawSym.slice(1)) as ElementSymbol;
  const element: ElementSymbol = normalized in ATOMIC_WEIGHTS ? normalized : 'C';

  const rest = elemMatch ? withoutIsotope.slice(elemMatch[0].length) : '';

  // Explicit hydrogens inside brackets (e.g., H, H2, H3, H4)
  let explicitH = 0;
  if (element !== 'H') {
    const hMatch = rest.match(/H(\d*)/);
    if (hMatch) {
      explicitH = hMatch[1] ? parseInt(hMatch[1], 10) : 1;
    }
  }

  // Formal charge inside brackets (e.g., +, ++, +2, -, --, -2)
  let charge = 0;
  const chargeMatch = rest.match(/([+-])(\d*|[+-]*)/);
  if (chargeMatch) {
    const sign = chargeMatch[1] === '+' ? 1 : -1;
    const tail = chargeMatch[2];
    if (!tail) {
      charge = sign;
    } else if (/^\d+$/.test(tail)) {
      charge = sign * parseInt(tail, 10);
    } else {
      charge = sign * (1 + tail.length);
    }
  }

  return { element, aromatic, explicitH, charge };
}

/**
 * Deterministic client-side SMILES tokenizer & 3D force-directed conformer builder.
 */
export function parseSmilesTo3D(rawSmiles: string): ParsedGraph {
  const smiles = rawSmiles.trim();
  const atoms: AtomNode[] = [];
  const bonds: BondEdge[] = [];
  const branchStack: number[] = [];
  const ringClosures = new Map<string, { atomIdx: number; order: 1 | 2 | 3 }>();

  let prevAtomIdx: number | null = null;
  let pendingOrder: 1 | 2 | 3 = 1;
  let ringCount = 0;
  let fragmentIndex = 0;

  let i = 0;
  while (i < smiles.length) {
    const ch = smiles[i];

    // Disconnected component / salt separator (e.g., CC(=O)[O-].[Na+])
    if (ch === '.') {
      prevAtomIdx = null;
      pendingOrder = 1;
      fragmentIndex += 1;
      i++;
      continue;
    }

    if (ch === '(') {
      if (prevAtomIdx !== null) {
        branchStack.push(prevAtomIdx);
      }
      i++;
      continue;
    }

    if (ch === ')') {
      if (branchStack.length > 0) {
        prevAtomIdx = branchStack.pop()!;
      }
      pendingOrder = 1;
      i++;
      continue;
    }

    if (ch === '=') {
      pendingOrder = 2;
      i++;
      continue;
    }

    if (ch === '#') {
      pendingOrder = 3;
      i++;
      continue;
    }

    if (ch === '-' || ch === '/' || ch === '\\' || ch === ':') {
      pendingOrder = 1;
      i++;
      continue;
    }

    // Ring closure digits or %nn
    if ((ch >= '0' && ch <= '9') || ch === '%') {
      let ringKey = ch;
      if (ch === '%' && i + 2 < smiles.length) {
        ringKey = smiles.slice(i, i + 3);
        i += 3;
      } else {
        i += 1;
      }

      if (prevAtomIdx !== null) {
        const existing = ringClosures.get(ringKey);
        if (existing) {
          const bondOrder = pendingOrder > 1 ? pendingOrder : existing.order;
          bonds.push({
            source: existing.atomIdx,
            target: prevAtomIdx,
            order: bondOrder,
            aromatic: Boolean(atoms[existing.atomIdx]?.aromatic && atoms[prevAtomIdx]?.aromatic),
          });
          ringClosures.delete(ringKey);
          ringCount++;
        } else {
          ringClosures.set(ringKey, { atomIdx: prevAtomIdx, order: pendingOrder });
        }
      }
      pendingOrder = 1;
      continue;
    }

    // Bracketed atoms like [NH4+], [O-], [nH], [C@@H], [Na+]
    if (ch === '[') {
      const closeIdx = smiles.indexOf(']', i);
      const inside = closeIdx !== -1 ? smiles.slice(i + 1, closeIdx) : 'C';
      const parsedAtom = parseBracketedAtom(inside);

      const idx = atoms.length;
      const fragOffsetX = fragmentIndex * 3.4;
      atoms.push({
        id: idx,
        element: parsedAtom.element,
        x: fragOffsetX + Math.cos(idx * 0.9) * 1.4,
        y: Math.sin(idx * 0.9) * 1.4,
        z: ((idx % 3) - 1) * 0.45,
        aromatic: parsedAtom.aromatic,
        explicitH: parsedAtom.explicitH,
        charge: parsedAtom.charge,
      });

      if (prevAtomIdx !== null) {
        bonds.push({
          source: prevAtomIdx,
          target: idx,
          order: pendingOrder,
          aromatic: Boolean(parsedAtom.aromatic && atoms[prevAtomIdx].aromatic),
        });
      }
      prevAtomIdx = idx;
      pendingOrder = 1;
      i = closeIdx !== -1 ? closeIdx + 1 : i + 1;
      continue;
    }

    // Unbracketed organic subset atoms
    let symbol: ElementSymbol | null = null;
    let isAromatic = false;

    if (smiles.slice(i, i + 2) === 'Cl') {
      symbol = 'Cl';
      i += 2;
    } else if (smiles.slice(i, i + 2) === 'Br') {
      symbol = 'Br';
      i += 2;
    } else if ('CNOSPFIB'.includes(ch)) {
      symbol = ch as ElementSymbol;
      i += 1;
    } else if ('cnospb'.includes(ch)) {
      symbol = ch.toUpperCase() as ElementSymbol;
      isAromatic = true;
      i += 1;
    } else {
      i += 1;
      continue;
    }

    const newIdx = atoms.length;
    const angle = newIdx * 1.047;
    const radius = 1.2 + (newIdx % 5) * 0.35;
    const fragOffsetX = fragmentIndex * 3.4;
    atoms.push({
      id: newIdx,
      element: symbol,
      x: fragOffsetX + Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      z: Math.sin(newIdx * 1.7) * 0.65,
      aromatic: isAromatic,
    });

    if (prevAtomIdx !== null) {
      bonds.push({
        source: prevAtomIdx,
        target: newIdx,
        order: pendingOrder,
        aromatic: Boolean(isAromatic && atoms[prevAtomIdx].aromatic),
      });
    }

    prevAtomIdx = newIdx;
    pendingOrder = 1;
  }

  // Fallback if input was empty or unparseable
  if (atoms.length === 0) {
    return parseSmilesTo3D('c1ccccc1');
  }

  // Run 3D spring-repulsion relaxation so bond lengths and angles look crisp in Three.js
  relax3DCoordinates(atoms, bonds);

  return { atoms, bonds, ringCount };
}

function relax3DCoordinates(atoms: AtomNode[], bonds: BondEdge[]) {
  const n = atoms.length;
  const targetBondLen = 1.38;
  const iterations = 110;

  for (let step = 0; step < iterations; step++) {
    const fx = new Float64Array(n);
    const fy = new Float64Array(n);
    const fz = new Float64Array(n);

    // Non-bonded steric repulsion
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = atoms[j].x - atoms[i].x;
        const dy = atoms[j].y - atoms[i].y;
        const dz = atoms[j].z - atoms[i].z;
        const distSq = dx * dx + dy * dy + dz * dz + 0.04;
        const dist = Math.sqrt(distSq);
        const rep = 0.72 / distSq;
        const ux = (dx / dist) * rep;
        const uy = (dy / dist) * rep;
        const uz = (dz / dist) * rep;
        fx[i] -= ux;
        fy[i] -= uy;
        fz[i] -= uz;
        fx[j] += ux;
        fy[j] += uy;
        fz[j] += uz;
      }
    }

    // Bond spring attraction
    for (const b of bonds) {
      const a = atoms[b.source];
      const c = atoms[b.target];
      const dx = c.x - a.x;
      const dy = c.y - a.y;
      const dz = c.z - a.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-5;
      const ideal = b.order === 3 ? 1.2 : b.order === 2 ? 1.3 : targetBondLen;
      const force = (dist - ideal) * 0.24;
      const ux = (dx / dist) * force;
      const uy = (dy / dist) * force;
      const uz = (dz / dist) * force;
      fx[b.source] += ux;
      fy[b.source] += uy;
      fz[b.source] += uz;
      fx[b.target] -= ux;
      fy[b.target] -= uy;
      fz[b.target] -= uz;
    }

    const damping = 0.18 * (1 - step / (iterations * 1.3));
    for (let i = 0; i < n; i++) {
      atoms[i].x += fx[i] * damping;
      atoms[i].y += fy[i] * damping;
      atoms[i].z += fz[i] * damping;
    }
  }

  // Center molecule at origin (0,0,0)
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (const a of atoms) {
    cx += a.x;
    cy += a.y;
    cz += a.z;
  }
  cx /= n;
  cy /= n;
  cz /= n;
  for (const a of atoms) {
    a.x -= cx;
    a.y -= cy;
    a.z -= cz;
  }
}

/**
 * Tarjan's Bridge-Finding algorithm: returns the set of bond indices that are
 * strictly acyclic (not belonging to any ring), enabling accurate rotatable bond counting.
 */
function findBridgeBondIndices(atomCount: number, bonds: BondEdge[]): Set<number> {
  const adj: Array<Array<{ to: number; bondIdx: number }>> = Array.from(
    { length: atomCount },
    () => []
  );
  bonds.forEach((b, idx) => {
    adj[b.source].push({ to: b.target, bondIdx: idx });
    adj[b.target].push({ to: b.source, bondIdx: idx });
  });

  const disc = new Int32Array(atomCount).fill(-1);
  const low = new Int32Array(atomCount).fill(-1);
  const bridges = new Set<number>();
  let timer = 0;

  const dfs = (u: number, parentBondIdx: number) => {
    disc[u] = low[u] = timer++;
    for (const { to: v, bondIdx } of adj[u]) {
      if (bondIdx === parentBondIdx) continue;
      if (disc[v] === -1) {
        dfs(v, bondIdx);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > disc[u]) {
          bridges.add(bondIdx);
        }
      } else {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  };

  for (let i = 0; i < atomCount; i++) {
    if (disc[i] === -1) {
      dfs(i, -1);
    }
  }
  return bridges;
}

export function computeDescriptors(
  atoms: AtomNode[],
  bonds: BondEdge[],
  ringCount: number
): AdmetDescriptors {
  const bondOrderSum = new Float64Array(atoms.length);
  const degree = new Int32Array(atoms.length);

  for (const b of bonds) {
    const effOrder = b.aromatic ? 1.5 : b.order;
    bondOrderSum[b.source] += effOrder;
    bondOrderSum[b.target] += effOrder;
    degree[b.source] += 1;
    degree[b.target] += 1;
  }

  let mw = 0;
  let implicitHCount = 0;
  let hbd = 0;
  let hba = 0;
  let tpsa = 0;
  let logP = 0.15;

  atoms.forEach((atom, idx) => {
    const el = atom.element;
    mw += ATOMIC_WEIGHTS[el] || 12.011;

    // Bracketed atoms declare explicit H directly; organic subset atoms infer implicit H
    let hCount = 0;
    if (atom.explicitH !== undefined) {
      hCount = atom.explicitH;
    } else if (!METAL_ELEMENTS.has(el)) {
      const maxVal = VALENCE[el] ?? 4;
      hCount = Math.max(0, Math.round(maxVal - bondOrderSum[idx]));
    }

    implicitHCount += hCount;
    mw += hCount * ATOMIC_WEIGHTS.H;

    if (el === 'N' || el === 'O') {
      hba += 1;
      if (hCount > 0) hbd += 1;
    }

    if (el === 'O') {
      tpsa += hCount > 0 ? 20.23 : 17.07;
      logP -= 0.48;
    } else if (el === 'N') {
      tpsa += atom.aromatic ? 12.89 : hCount > 0 ? 26.02 : 3.24;
      logP -= 0.36;
    } else if (el === 'S') {
      tpsa += 25.3;
      logP += 0.25;
    } else if (el === 'C') {
      logP += atom.aromatic ? 0.29 : 0.21;
    } else if (el === 'F') {
      logP += 0.18;
    } else if (el === 'Cl') {
      logP += 0.65;
    } else if (el === 'Br') {
      logP += 0.88;
    } else if (el === 'I') {
      logP += 1.15;
    }
  });

  // Exact acyclic rotatable single bonds via Tarjan's Bridge algorithm
  const bridgeBonds = findBridgeBondIndices(atoms.length, bonds);
  let rotatableBonds = 0;
  bonds.forEach((b, idx) => {
    if (
      bridgeBonds.has(idx) &&
      b.order === 1 &&
      !b.aromatic &&
      degree[b.source] > 1 &&
      degree[b.target] > 1
    ) {
      rotatableBonds++;
    }
  });

  let lipinskiViolations = 0;
  if (mw > 500) lipinskiViolations++;
  if (logP > 5) lipinskiViolations++;
  if (hbd > 5) lipinskiViolations++;
  if (hba > 10) lipinskiViolations++;

  // Heuristic QED score (0.14 - 0.95)
  const mwPenalty = Math.abs(mw - 330) / 500;
  const logPPenalty = Math.abs(logP - 2.4) / 6;
  const tpsaPenalty = Math.abs(tpsa - 68) / 140;
  const qedScore = Math.max(
    0.14,
    Math.min(
      0.95,
      0.92 - mwPenalty * 0.35 - logPPenalty * 0.3 - tpsaPenalty * 0.25 - lipinskiViolations * 0.08
    )
  );

  const bbbPermeable = tpsa < 90 && mw < 450 && logP >= 0.5 && logP <= 4.8;

  return {
    molecularWeight: Number(mw.toFixed(1)),
    logP: Number(logP.toFixed(2)),
    hbd,
    hba,
    tpsa: Number(tpsa.toFixed(1)),
    rotatableBonds,
    ringCount,
    lipinskiViolations,
    qedScore: Number(qedScore.toFixed(2)),
    bbbPermeable,
    implicitHCount,
  };
}

export function generateAlchemicalOracle(
  name: string,
  smiles: string,
  desc: AdmetDescriptors
): OracleReading {
  const blessings: string[] = [];
  const curses: string[] = [];

  if (desc.lipinskiViolations === 0) {
    blessings.push(
      `Zero Lipinski Rule-of-5 transgressions (MW ${desc.molecularWeight} Da, cLogP ${desc.logP}) — primed for passive intestinal absorption.`
    );
  }
  if (desc.bbbPermeable) {
    blessings.push(
      `Optimal polar surface shield (TPSA ${desc.tpsa} Å²) grants passage across the Blood-Brain Barrier sanctum.`
    );
  } else if (desc.tpsa >= 90 && desc.tpsa <= 140) {
    blessings.push(
      `Peripherally restricted TPSA (${desc.tpsa} Å²) minimizes central nervous system off-target drowsiness.`
    );
  }
  if (desc.qedScore >= 0.65) {
    blessings.push(
      `High Quantitative Drug-Likeness resonance (QED ${desc.qedScore}) rivals clinical lead candidates.`
    );
  }
  if (desc.ringCount >= 2 && desc.rotatableBonds <= 6) {
    blessings.push(
      `Conformationally pre-organized ${desc.ringCount}-ring scaffold (${desc.rotatableBonds} rotatable bonds) lowers entropic binding penalty at target pockets.`
    );
  }
  if (blessings.length === 0) {
    blessings.push(
      `Modular scaffold (${desc.hba} H-bond acceptors) offers ample handles for structure-activity optimization.`
    );
  }

  // Structural & ADMET Curses
  if (smiles.includes('OO')) {
    curses.push(
      `Endoperoxide bridge (-O-O-) detected: triggers iron-mediated free-radical cleavage — potent against heme-rich targets, yet demands plasma stability vigilance.`
    );
  }
  if (desc.logP > 4.5) {
    curses.push(
      `Elevated lipophilicity (cLogP ${desc.logP}) risks CYP3A4 metabolic sequestration, hERG channel affinity, and poor aqueous solubility.`
    );
  }
  if (desc.molecularWeight > 500) {
    curses.push(
      `Heavy molecular mass (${desc.molecularWeight} Da > 500 Da) breaches Lipinski's threshold, risking P-gp efflux and low oral bioavailability.`
    );
  }
  if (desc.tpsa > 140) {
    curses.push(
      `Excessive polar surface area (${desc.tpsa} Å²) impedes transcellular membrane permeability without active transport.`
    );
  }
  if (smiles.includes('[N+](=O)[O-]') || smiles.includes('N(=O)=O')) {
    curses.push(
      `Aromatic nitro group alerts for reductive bioactivation and potential Ames mutagenicity.`
    );
  }
  if (smiles.includes('.')) {
    curses.push(
      `Multi-component salt/counterion complex detected: evaluate solid-state dissociation kinetics and hygroscopic stability.`
    );
  }
  if (curses.length === 0) {
    curses.push(
      `Mild Phase-I hepatic oxidation susceptibility on electron-rich carbons; monitor half-life in human liver microsomes.`
    );
  }

  const alchemicalTitle =
    desc.qedScore >= 0.72
      ? 'Elixir of High Therapeutic Concordance'
      : desc.logP > 4.5
      ? 'Tincture of Lipophilic Potency'
      : 'Alchemical Transmutation Specimen';

  const oracleSummary = `The astrolabe weighs ${name} at ${desc.molecularWeight} Da with cLogP ${desc.logP} and TPSA ${desc.tpsa} Å², yielding a QED potency seal of ${desc.qedScore}.`;

  return {
    blessings,
    curses,
    alchemicalTitle,
    oracleSummary,
  };
}

/**
 * Format Hill-system molecular formula including inferred/explicit hydrogens.
 */
export function buildHillFormula(atoms: AtomNode[], implicitHCount: number): string {
  const counts: Record<string, number> = {};
  atoms.forEach((a) => {
    counts[a.element] = (counts[a.element] || 0) + 1;
  });
  if (implicitHCount > 0) {
    counts.H = (counts.H || 0) + implicitHCount;
  }

  const keys = Object.keys(counts);
  const ordered: string[] = [];
  if (counts.C) {
    ordered.push('C');
    if (counts.H) ordered.push('H');
    keys
      .filter((k) => k !== 'C' && k !== 'H')
      .sort()
      .forEach((k) => ordered.push(k));
  } else {
    keys.sort().forEach((k) => ordered.push(k));
  }

  return ordered.map((k) => `${k}${counts[k] > 1 ? counts[k] : ''}`).join('') || 'C6H6';
}

export function buildMoleculeFromSmiles(
  name: string,
  smiles: string,
  therapeuticClass = 'Custom Transmuted Compound',
  lore = 'Forged directly upon the AlchemiKiro Transmutation Altar from raw SMILES notation.'
): MoleculeEntry {
  const { atoms, bonds, ringCount } = parseSmilesTo3D(smiles);
  const descriptors = computeDescriptors(atoms, bonds, ringCount);
  const oracle = generateAlchemicalOracle(name, smiles, descriptors);
  const formula = buildHillFormula(atoms, descriptors.implicitHCount);

  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name || 'Unnamed Transmutation',
    latinSubtitle: 'Specimen Transmutatum',
    formula,
    smiles: smiles.trim(),
    therapeuticClass,
    lore,
    atoms,
    bonds,
    descriptors,
    oracle,
    isCustom: true,
  };
}
