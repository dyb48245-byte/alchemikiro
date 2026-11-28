export type ElementSymbol =
  | 'C'
  | 'N'
  | 'O'
  | 'S'
  | 'P'
  | 'F'
  | 'Cl'
  | 'Br'
  | 'I'
  | 'H'
  | 'B'
  | 'Si'
  | 'Na'
  | 'K'
  | 'Li'
  | 'Ca'
  | 'Mg'
  | 'Fe'
  | 'Zn';

export interface AtomNode {
  id: number;
  element: ElementSymbol;
  x: number;
  y: number;
  z: number;
  aromatic?: boolean;
  explicitH?: number;
  charge?: number;
}

export interface BondEdge {
  source: number;
  target: number;
  order: 1 | 2 | 3;
  aromatic?: boolean;
}

export interface AdmetDescriptors {
  molecularWeight: number;
  logP: number;
  hbd: number;
  hba: number;
  tpsa: number;
  rotatableBonds: number;
  ringCount: number;
  lipinskiViolations: number;
  qedScore: number; // 0 to 1 Quantitative Estimate of Drug-likeness
  bbbPermeable: boolean;
  implicitHCount: number;
}

export interface OracleReading {
  blessings: string[];
  curses: string[];
  alchemicalTitle: string;
  oracleSummary: string;
}

export interface MoleculeEntry {
  id: string;
  name: string;
  latinSubtitle: string;
  formula: string;
  smiles: string;
  therapeuticClass: string;
  lore: string;
  atoms: AtomNode[];
  bonds: BondEdge[];
  descriptors: AdmetDescriptors;
  oracle: OracleReading;
  isCustom?: boolean;
}

export type GrimoireChapter = 0 | 1 | 2 | 3;
