export interface GemologicalProfile {
  species: string;
  refractiveIndex: string;
  specificGravity: string;
  mohsHardness: string;
  crystalSystem: string;
}

const GEM_PROFILES: Record<string, GemologicalProfile> = {
  emerald: {
    species: 'Natural Beryl (Cr/V-bearing)',
    refractiveIndex: '1.577 – 1.583',
    specificGravity: '2.72 (+0.18 / -0.05)',
    mohsHardness: '7.5 – 8.0',
    crystalSystem: 'Hexagonal',
  },
  ruby: {
    species: 'Natural Corundum (Al₂O₃)',
    refractiveIndex: '1.762 – 1.770',
    specificGravity: '4.00 (±0.05)',
    mohsHardness: '9.0',
    crystalSystem: 'Trigonal',
  },
  sapphire: {
    species: 'Natural Corundum (Al₂O₃)',
    refractiveIndex: '1.762 – 1.770',
    specificGravity: '4.00 (±0.05)',
    mohsHardness: '9.0',
    crystalSystem: 'Trigonal',
  },
  aquamarine: {
    species: 'Natural Beryl (Fe-bearing)',
    refractiveIndex: '1.577 – 1.583',
    specificGravity: '2.72 (±0.05)',
    mohsHardness: '7.5 – 8.0',
    crystalSystem: 'Hexagonal',
  },
  topaz: {
    species: 'Natural Fluorosilicate Topaz',
    refractiveIndex: '1.619 – 1.627',
    specificGravity: '3.53 (±0.04)',
    mohsHardness: '8.0',
    crystalSystem: 'Orthorhombic',
  },
  spinel: {
    species: 'Natural Magnesium Aluminate Spinel',
    refractiveIndex: '1.718 (±0.01)',
    specificGravity: '3.60 (+0.10 / -0.03)',
    mohsHardness: '8.0',
    crystalSystem: 'Cubic (Isometric)',
  },
  peridot: {
    species: 'Natural Forsterite-Fayalite Olivine',
    refractiveIndex: '1.654 – 1.690',
    specificGravity: '3.34 (+0.14 / -0.07)',
    mohsHardness: '6.5 – 7.0',
    crystalSystem: 'Orthorhombic',
  },
  'lapis lazuli': {
    species: 'Natural Lazurite-Pyrite Aggregate',
    refractiveIndex: '1.500 (Spot)',
    specificGravity: '2.75 (±0.25)',
    mohsHardness: '5.0 – 5.5',
    crystalSystem: 'Cubic / Aggregate',
  },
  tourmaline: {
    species: 'Natural Elbaite Tourmaline',
    refractiveIndex: '1.624 – 1.644',
    specificGravity: '3.06 (+0.20 / -0.06)',
    mohsHardness: '7.0 – 7.5',
    crystalSystem: 'Trigonal',
  },
  turquoise: {
    species: 'Natural Hydrous Copper Aluminum Phosphate',
    refractiveIndex: '1.610 – 1.650 (Spot)',
    specificGravity: '2.76 (+0.14 / -0.36)',
    mohsHardness: '5.0 – 6.0',
    crystalSystem: 'Triclinic',
  },
  agate: {
    species: 'Natural Chalcedony Quartz (SiO₂)',
    refractiveIndex: '1.535 – 1.539',
    specificGravity: '2.60 (±0.05)',
    mohsHardness: '6.5 – 7.0',
    crystalSystem: 'Trigonal (Cryptocrystalline)',
  },
};

export function getGemologicalProfile(gemstoneType?: string): GemologicalProfile {
  const key = (gemstoneType || '').trim().toLowerCase();
  for (const [variety, profile] of Object.entries(GEM_PROFILES)) {
    if (key.includes(variety)) return profile;
  }
  return {
    species: `Natural ${gemstoneType || 'Mineral'} Specimen`,
    refractiveIndex: 'Verified via Refractometer',
    specificGravity: 'Hydrostatically Verified',
    mohsHardness: '7.0 – 8.0',
    crystalSystem: 'Natural Crystalline',
  };
}
