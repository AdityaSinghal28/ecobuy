export const CATEGORIES = [
  'Kitchen & Dining',
  'Personal Care',
  'Fashion',
  'Home & Living',
  'Garden',
  'Stationery',
  'Baby & Kids',
  'Cleaning',
  'Travel & Outdoor',
];

export const RECOGNIZED_CERTIFICATIONS = [
  'FSC',
  'GOTS',
  'Fair Trade',
  'USDA Organic',
  'Cradle to Cradle',
  'B Corp',
  'OEKO-TEX',
  'Energy Star',
  'Rainforest Alliance',
  'Plastic Neutral',
  'EU Ecolabel',
  '1% for the Planet',
];

export const CATEGORY_BASELINES = {
  'Kitchen & Dining': { conventionalCarbonKg: 6.0, conventionalPlasticG: 180 },
  'Personal Care': { conventionalCarbonKg: 2.5, conventionalPlasticG: 95 },
  Fashion: { conventionalCarbonKg: 15.0, conventionalPlasticG: 120 },
  'Home & Living': { conventionalCarbonKg: 12.0, conventionalPlasticG: 240 },
  Garden: { conventionalCarbonKg: 8.0, conventionalPlasticG: 200 },
  Stationery: { conventionalCarbonKg: 3.0, conventionalPlasticG: 80 },
  'Baby & Kids': { conventionalCarbonKg: 7.0, conventionalPlasticG: 160 },
  Cleaning: { conventionalCarbonKg: 3.5, conventionalPlasticG: 140 },
  'Travel & Outdoor': { conventionalCarbonKg: 14.0, conventionalPlasticG: 220 },
};

const DEFAULT_BASELINE = { conventionalCarbonKg: 8.0, conventionalPlasticG: 150 };

function clamp(v, min = 0, max = 100) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.min(Math.max(n, min), max);
}

export function gradeFromScore(score) {
  const s = clamp(score, 0, 100);
  if (s >= 90) return 'A+';
  if (s >= 80) return 'A';
  if (s >= 65) return 'B';
  if (s >= 50) return 'C';
  return 'D';
}

export function computeEcoScoreClient(sustainability = {}, category = '') {
  const baseline = CATEGORY_BASELINES[category] || DEFAULT_BASELINE;
  const materialScore = clamp(sustainability.materialScore ?? 0);
  const recycledPct = clamp(sustainability.recycledContentPct ?? 0);
  const isBiodegradable = Boolean(sustainability.isBiodegradable);
  const isPlasticFree = Boolean(sustainability.isPlasticFree);

  const materialsSub = clamp(
    materialScore * 0.4 + recycledPct * 0.3 + (isBiodegradable ? 15 : 0) + (isPlasticFree ? 15 : 0)
  );
  const carbonKg = Math.max(0, Number(sustainability.carbonFootprintKg ?? baseline.conventionalCarbonKg));
  const carbonSub = clamp((1 - (Number.isFinite(carbonKg) ? carbonKg : baseline.conventionalCarbonKg) / baseline.conventionalCarbonKg) * 100);
  const packagingSub = clamp(sustainability.packagingScore ?? 0);

  const years = Math.max(0, Number(sustainability.durabilityYears ?? 0));
  const durabilitySub = clamp(
    Math.min((Number.isFinite(years) ? years : 0) / 10, 1) * 60 + (sustainability.isReusable ? 40 : 0)
  );

  const lookup = new Set(RECOGNIZED_CERTIFICATIONS.map((c) => c.toLowerCase()));
  const uniqueCerts = new Set(
    (sustainability.certifications || [])
      .map((c) => String(c || '').trim().toLowerCase())
      .filter((c) => lookup.has(c))
  );
  const certsSub = clamp(uniqueCerts.size * 35);

  const hasOrigin = typeof sustainability.originCountry === 'string' && sustainability.originCountry.trim().length >= 2;
  const ethicalSub = clamp((sustainability.isFairTrade ? 60 : 0) + (hasOrigin ? 40 : 0));

  const ecoScore = Math.round(
    clamp(
      materialsSub * 0.3 +
        carbonSub * 0.25 +
        packagingSub * 0.15 +
        durabilitySub * 0.15 +
        certsSub * 0.1 +
        ethicalSub * 0.05
    )
  );

  return {
    ecoScore,
    ecoGrade: gradeFromScore(ecoScore),
  };
}

export function calculateProductImpact(product, qty = 1) {
  const baseline = CATEGORY_BASELINES[product?.category] || DEFAULT_BASELINE;
  const footprint = Number(product?.sustainability?.carbonFootprintKg ?? baseline.conventionalCarbonKg);
  const unitCo2Saved = Math.max(0, baseline.conventionalCarbonKg - footprint);
  const recycledPct = Number(product?.sustainability?.recycledContentPct ?? 0);
  const unitPlastic = product?.sustainability?.isPlasticFree
    ? baseline.conventionalPlasticG
    : Math.round(baseline.conventionalPlasticG * (recycledPct / 100));

  return {
    co2SavedKg: Number((unitCo2Saved * qty).toFixed(2)),
    plasticAvoidedG: Math.round(unitPlastic * qty),
  };
}

