const {
  RECOGNIZED_CERTIFICATIONS,
  CATEGORY_BASELINES,
  DEFAULT_BASELINE,
} = require('../src/utils/constants');

function clamp(value, min = 0, max = 100) {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.min(Math.max(num, min), max);
}

function gradeFromScore(score) {
  const s = clamp(score, 0, 100);
  if (s >= 90) return 'A+';
  if (s >= 80) return 'A';
  if (s >= 65) return 'B';
  if (s >= 50) return 'C';
  return 'D';
}

function getNormalizedCerts(certifications) {
  if (!Array.isArray(certifications)) return [];
  const lookup = new Map(RECOGNIZED_CERTIFICATIONS.map((c) => [c.toLowerCase(), c]));
  const matched = new Set();
  for (const cert of certifications) {
    if (typeof cert !== 'string') continue;
    const normalized = lookup.get(cert.trim().toLowerCase());
    if (normalized) matched.add(normalized);
  }
  return Array.from(matched);
}

/**
 * Pure function computing EcoBuy's 0-100 EcoScore, letter grade, and factor breakdown.
 *
 * Weights (sum = 100%):
 * - Materials (materialScore, recycledContentPct, biodegradable, plastic-free): 30%
 * - Carbon footprint (normalized against category conventional baseline): 25%
 * - Packaging score: 15%
 * - Durability / reusability: 15%
 * - Recognized certifications (capped): 10%
 * - Ethical sourcing (fair trade + origin transparency): 5%
 */
function computeEcoScore(sustainability = {}, categoryArg = null) {
  const s = sustainability && typeof sustainability === 'object' ? sustainability : {};
  const category = categoryArg || s.category;
  const baseline = CATEGORY_BASELINES[category] || DEFAULT_BASELINE;

  // 1. Materials (30%)
  const materialScore = clamp(s.materialScore ?? 0, 0, 100);
  const recycledPct = clamp(s.recycledContentPct ?? 0, 0, 100);
  const isBiodegradable = Boolean(s.isBiodegradable);
  const isPlasticFree = Boolean(s.isPlasticFree);

  const materialsRaw =
    materialScore * 0.4 +
    recycledPct * 0.3 +
    (isBiodegradable ? 15 : 0) +
    (isPlasticFree ? 15 : 0);
  const materialsSubScore = clamp(materialsRaw, 0, 100);
  const materialsWeighted = Number((materialsSubScore * 0.3).toFixed(2));

  // 2. Carbon footprint (25%)
  const carbonKg = Math.max(0, Number(s.carbonFootprintKg ?? baseline.conventionalCarbonKg));
  const safeCarbonKg = Number.isFinite(carbonKg) ? carbonKg : baseline.conventionalCarbonKg;
  const carbonRatio = safeCarbonKg / baseline.conventionalCarbonKg;
  const carbonSubScore = clamp((1 - carbonRatio) * 100, 0, 100);
  const carbonWeighted = Number((carbonSubScore * 0.25).toFixed(2));

  // 3. Packaging (15%)
  const packagingSubScore = clamp(s.packagingScore ?? 0, 0, 100);
  const packagingWeighted = Number((packagingSubScore * 0.15).toFixed(2));

  // 4. Durability / Reusability (15%)
  const durabilityYears = Math.max(0, Number(s.durabilityYears ?? 0));
  const safeYears = Number.isFinite(durabilityYears) ? durabilityYears : 0;
  const isReusable = Boolean(s.isReusable);
  const durabilityPart = Math.min(safeYears / 10, 1) * 60;
  const reusablePart = isReusable ? 40 : 0;
  const durabilitySubScore = clamp(durabilityPart + reusablePart, 0, 100);
  const durabilityWeighted = Number((durabilitySubScore * 0.15).toFixed(2));

  // 5. Certifications (10%)
  const recognizedCerts = getNormalizedCerts(s.certifications);
  const certificationsSubScore = clamp(recognizedCerts.length * 35, 0, 100);
  const certificationsWeighted = Number((certificationsSubScore * 0.1).toFixed(2));

  // 6. Ethical sourcing (5%)
  const isFairTrade = Boolean(s.isFairTrade);
  const hasOrigin = typeof s.originCountry === 'string' && s.originCountry.trim().length >= 2;
  const ethicalSubScore = clamp((isFairTrade ? 60 : 0) + (hasOrigin ? 40 : 0), 0, 100);
  const ethicalWeighted = Number((ethicalSubScore * 0.05).toFixed(2));

  const totalScore = Math.round(
    clamp(
      materialsWeighted +
        carbonWeighted +
        packagingWeighted +
        durabilityWeighted +
        certificationsWeighted +
        ethicalWeighted,
      0,
      100
    )
  );

  const ecoGrade = gradeFromScore(totalScore);

  const breakdown = [
    {
      key: 'materials',
      label: 'Materials',
      weightPct: 30,
      score: Math.round(materialsSubScore),
      weightedPoints: materialsWeighted,
      maxPoints: 30,
      explanation: `Material quality ${Math.round(materialScore)}/100, ${Math.round(recycledPct)}% recycled content${isPlasticFree ? ', plastic-free' : ''}${isBiodegradable ? ', biodegradable' : ''}.`,
    },
    {
      key: 'carbon',
      label: 'Carbon Footprint',
      weightPct: 25,
      score: Math.round(carbonSubScore),
      weightedPoints: carbonWeighted,
      maxPoints: 25,
      explanation: `${safeCarbonKg.toFixed(2)} kg CO2e vs. ${baseline.conventionalCarbonKg.toFixed(1)} kg conventional category baseline.`,
    },
    {
      key: 'packaging',
      label: 'Packaging',
      weightPct: 15,
      score: Math.round(packagingSubScore),
      weightedPoints: packagingWeighted,
      maxPoints: 15,
      explanation: `Packaging sustainability rated ${Math.round(packagingSubScore)}/100 for minimal, recyclable, or compostable wrapping.`,
    },
    {
      key: 'durability',
      label: 'Durability & Reuse',
      weightPct: 15,
      score: Math.round(durabilitySubScore),
      weightedPoints: durabilityWeighted,
      maxPoints: 15,
      explanation: `Expected lifespan of ${safeYears} yr${safeYears === 1 ? '' : 's'}; ${isReusable ? 'designed for repeated reuse' : 'single/limited-use lifecycle'}.`,
    },
    {
      key: 'certifications',
      label: 'Certifications',
      weightPct: 10,
      score: Math.round(certificationsSubScore),
      weightedPoints: certificationsWeighted,
      maxPoints: 10,
      explanation:
        recognizedCerts.length > 0
          ? `Verified eco-labels: ${recognizedCerts.join(', ')}.`
          : 'No third-party recognized sustainability certifications provided.',
    },
    {
      key: 'ethical',
      label: 'Ethical Sourcing',
      weightPct: 5,
      score: Math.round(ethicalSubScore),
      weightedPoints: ethicalWeighted,
      maxPoints: 5,
      explanation: `${isFairTrade ? 'Fair Trade practices verified' : 'Fair Trade not verified'}; ${hasOrigin ? `origin disclosed (${s.originCountry.trim()})` : 'origin country not disclosed'}.`,
    },
  ];

  return {
    ecoScore: totalScore,
    ecoGrade,
    recognizedCerts,
    breakdown,
  };
}

module.exports = {
  computeEcoScore,
  gradeFromScore,
  getNormalizedCerts,
  RECOGNIZED_CERTIFICATIONS,
  CATEGORY_BASELINES,
};

