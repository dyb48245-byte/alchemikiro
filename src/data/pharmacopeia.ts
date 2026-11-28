import { MoleculeEntry } from '../types/alchemy';
import {
  buildHillFormula,
  computeDescriptors,
  generateAlchemicalOracle,
  parseSmilesTo3D,
} from '../utils/smilesEngine';

interface SeedCompound {
  id: string;
  name: string;
  latinSubtitle: string;
  smiles: string;
  therapeuticClass: string;
  lore: string;
}

const SEEDS: SeedCompound[] = [
  {
    id: 'artemisinin',
    name: 'Artemisinin (Qinghaosu)',
    latinSubtitle: 'Essentia Artemisiae Annuae',
    smiles: 'CC1CCC2C(C(=O)OC3C24C1CCC(O3)(OO4)C)C',
    therapeuticClass: 'Sesquiterpene Lactone Antimalarial',
    lore: 'Extracted from sweet wormwood; its sacred endoperoxide bridge detonates upon encountering intra-erythrocytic heme iron.',
  },
  {
    id: 'aspirin',
    name: 'Acetylsalicylic Acid',
    latinSubtitle: 'Elixir Salicis Albae',
    smiles: 'CC(=O)OC1=CC=CC=C1C(=O)O',
    therapeuticClass: 'COX-1/COX-2 Irreversible Inhibitor',
    lore: 'Born from willow bark alchemy; covalently acetylates Ser530 within the cyclooxygenase channel to silence inflammatory prostaglandins.',
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    latinSubtitle: 'Spiritus Coffea Arabica',
    smiles: 'CN1C=NC2=C1C(=O)N(C(=O)N2C)C',
    therapeuticClass: 'Adenosine A1/A2A Receptor Antagonist',
    lore: 'A planar trimethylxanthine key that slips effortlessly past the Blood-Brain Barrier to ward off somnolence.',
  },
  {
    id: 'oseltamivir',
    name: 'Oseltamivir',
    latinSubtitle: 'Clypeus Contra Influenzam',
    smiles: 'CCC(CC)OC1C=C(CC(C1NC(=O)C)N)C(=O)OCC',
    therapeuticClass: 'Viral Neuraminidase Transition-State Mimic',
    lore: 'A cyclohexene carboxylate prodrug sculpted to mimic sialic acid and trap nascent virions at the host cell membrane.',
  },
  {
    id: 'imatinib',
    name: 'Imatinib',
    latinSubtitle: 'Gladius Kinasi BCR-ABL',
    smiles: 'Cc1ccc(NC(=O)c2ccc(CN3CCN(C)CC3)cc2)cc1Nc4nccc(n4)c5cccnc5',
    therapeuticClass: 'Selective BCR-ABL Tyrosine Kinase Inhibitor',
    lore: 'The archetype of rational precision oncology; locks the inactive DFG-out conformation of the oncogenic fusion kinase.',
  },
  {
    id: 'baccatin-core',
    name: 'Taxol Diterpene Core',
    latinSubtitle: 'Arcanum Taxi Brevifoliae',
    smiles: 'CC1=C2C(C(=O)C3(C(CC4C(C3C(C(C2(C)C)(CC1OC(=O)C)O)OC(=O)c5ccccc5)(CO4)OC(=O)C)O)C)O',
    therapeuticClass: 'Microtubule-Stabilizing Taxane Scaffold',
    lore: 'A rigidified polycyclic fortress from Pacific yew bark that freezes mitotic spindle disassembly in rapidly dividing cells.',
  },
];

export const CURATED_PHARMACOPEIA: MoleculeEntry[] = SEEDS.map((seed) => {
  const { atoms, bonds, ringCount } = parseSmilesTo3D(seed.smiles);
  const descriptors = computeDescriptors(atoms, bonds, ringCount);
  const oracle = generateAlchemicalOracle(seed.name, seed.smiles, descriptors);
  const formula = buildHillFormula(atoms, descriptors.implicitHCount);

  return {
    ...seed,
    formula,
    atoms,
    bonds,
    descriptors,
    oracle,
  };
});
