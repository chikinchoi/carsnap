export type CarBodyType = 'supercar' | 'jdm' | 'mpv' | 'suv' | 'taxi' | 'sedan';

export type RarityTier = 'Common' | 'Uncommon' | 'Rare' | 'Ultra-Rare' | 'Unicorn';

export type CarCategory =
  | 'HK Street Icons'
  | 'JDM Legends'
  | 'Supercars'
  | 'Luxury & Executive'
  | 'Daily & EV';

export interface PaintSwatch {
  name: string;
  hex: string;
}

export interface CarModel {
  id: string;
  brandId: string;
  englishName: string;
  brandEnglish: string;
  cantoneseName: string;
  jyutping: string;
  nicknames: string[];
  category: CarCategory;
  bodyType: CarBodyType;
  brandOrigin: {
    country: string;
    countryZh: string;
    flag: string;
    city: string;
  };
  manufacturedIn: {
    country: string;
    countryZh: string;
    flag: string;
    plant: string;
    note?: string;
  };
  years: string;
  priceHKD: {
    newRange: string;
    usedRange: string;
    taxNote: string;
  };
  rarity: {
    tier: RarityTier;
    tierZh: string;
    score: number; // 1 (ubiquitous) to 100 (unicorn)
    hkSightingSpot: string;
  };
  specs: {
    engine: string;
    power: string;
    zeroToHundred: string;
    drivetrain: string;
    turningRadiusM: number;
  };
  defaultColor: string;
  swatches: PaintSwatch[];
  whyFamous: string;
  story: string;
  hkTrivia: string[];
  tags: string[];
}

export interface BrandModelSummary {
  name: string;
  cantonese?: string;
  type: string;
  highlight: string;
  priceHKD: string;
  priceSortHKD: number; // HKD numeric reference for High -> Low sorting
  bodyType: CarBodyType;
  color: string;
  famous?: boolean;
  carId?: string;
}

export interface CarBrand {
  id: string;
  englishName: string;
  cantoneseName: string;
  jyutping: string;
  nicknames: string[];
  originCountry: string;
  originCountryZh: string;
  originFlag: string;
  headquarters: string;
  foundedYear: number;
  parentGroup: string;
  mainFactories: string[];
  hkReputation: string;
  funFact: string;
  accentColor: string;
  monogram: string;
  allModels: BrandModelSummary[];
}

export interface IdentificationResult {
  identified: boolean;
  confidence: number; // 0 - 100
  brand: string;
  brandCantonese: string;
  model: string;
  modelCantonese: string;
  nicknames: string[];
  generationYear: string;
  priceHKD: string;
  priceDetail: string;
  rarityTier: RarityTier;
  rarityTierZh: string;
  rarityScore: number;
  rarityNote: string;
  brandOrigin: string;
  manufacturedIn: string;
  bodyType: CarBodyType;
  suggestedColor: string;
  turningRadiusM: number;
  summary: string;
  hkFunFact: string;
  matchedCarId?: string;
  source: 'workers-ai' | 'local-demo';
  modelUsed?: string;
}

export interface SpottedEntry {
  id: string;
  timestamp: number;
  thumbnail: string;
  result: IdentificationResult;
}
