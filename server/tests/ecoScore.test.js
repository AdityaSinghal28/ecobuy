const { computeEcoScore, gradeFromScore } = require('../utils/ecoScore');

describe('EcoScore Rating Engine', () => {
  test('computes A+ (100) for an ideal sustainable product', () => {
    const result = computeEcoScore(
      {
        materialScore: 100,
        recycledContentPct: 100,
        packagingScore: 100,
        carbonFootprintKg: 0,
        durabilityYears: 12,
        isReusable: true,
        isBiodegradable: true,
        isFairTrade: true,
        isPlasticFree: true,
        certifications: ['FSC', 'GOTS', 'Fair Trade'],
        originCountry: 'Portugal',
      },
      'Home & Living'
    );

    expect(result.ecoScore).toBe(100);
    expect(result.ecoGrade).toBe('A+');
    expect(result.breakdown).toHaveLength(6);
    expect(result.recognizedCerts).toEqual(['FSC', 'GOTS', 'Fair Trade']);
  });

  test('computes D (0) for worst-case product', () => {
    const result = computeEcoScore(
      {
        materialScore: 0,
        recycledContentPct: 0,
        packagingScore: 0,
        carbonFootprintKg: 50,
        durabilityYears: 0,
        isReusable: false,
        isBiodegradable: false,
        isFairTrade: false,
        isPlasticFree: false,
        certifications: [],
        originCountry: '',
      },
      'Personal Care'
    );

    expect(result.ecoScore).toBe(0);
    expect(result.ecoGrade).toBe('D');
  });

  test('maps exact grade boundaries correctly', () => {
    expect(gradeFromScore(100)).toBe('A+');
    expect(gradeFromScore(90)).toBe('A+');
    expect(gradeFromScore(89)).toBe('A');
    expect(gradeFromScore(80)).toBe('A');
    expect(gradeFromScore(79)).toBe('B');
    expect(gradeFromScore(65)).toBe('B');
    expect(gradeFromScore(64)).toBe('C');
    expect(gradeFromScore(50)).toBe('C');
    expect(gradeFromScore(49)).toBe('D');
    expect(gradeFromScore(0)).toBe('D');
  });

  test('normalizes carbon footprint relative to category baseline', () => {
    const baseData = {
      materialScore: 70,
      recycledContentPct: 50,
      packagingScore: 70,
      carbonFootprintKg: 2.5,
      durabilityYears: 3,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['FSC'],
      originCountry: 'Germany',
    };

    const personalCare = computeEcoScore(baseData, 'Personal Care'); // baseline 2.5kg -> 0 carbon pts
    const fashion = computeEcoScore(baseData, 'Fashion'); // baseline 15kg -> high carbon pts

    expect(fashion.ecoScore).toBeGreaterThan(personalCare.ecoScore);
    const pcCarbon = personalCare.breakdown.find((b) => b.key === 'carbon');
    const fCarbon = fashion.breakdown.find((b) => b.key === 'carbon');
    expect(pcCarbon.score).toBe(0);
    expect(fCarbon.score).toBeGreaterThan(80);
  });

  test('deduplicates and caps certifications at 10 weighted points', () => {
    const result = computeEcoScore({
      materialScore: 50,
      packagingScore: 50,
      carbonFootprintKg: 4,
      certifications: ['fsc', 'FSC', '  Fsc ', 'MadeUpCert', 'GOTS', 'B Corp', 'USDA Organic'],
    });

    expect(result.recognizedCerts).toEqual(['FSC', 'GOTS', 'B Corp', 'USDA Organic']);
    const certFactor = result.breakdown.find((b) => b.key === 'certifications');
    expect(certFactor.score).toBe(100);
    expect(certFactor.weightedPoints).toBe(10);
  });

  test('handles missing, null, negative, and out-of-range inputs safely', () => {
    const emptyResult = computeEcoScore();
    expect(emptyResult.ecoScore).toBeGreaterThanOrEqual(0);
    expect(emptyResult.ecoScore).toBeLessThanOrEqual(100);
    expect(['A+', 'A', 'B', 'C', 'D']).toContain(emptyResult.ecoGrade);

    const weirdResult = computeEcoScore({
      materialScore: 999,
      recycledContentPct: -50,
      packagingScore: Number.NaN,
      carbonFootprintKg: -10,
      durabilityYears: -5,
      certifications: [null, 123, ''],
      originCountry: 'A',
    });

    expect(weirdResult.ecoScore).toBeGreaterThanOrEqual(0);
    expect(weirdResult.ecoScore).toBeLessThanOrEqual(100);
    const ethical = weirdResult.breakdown.find((b) => b.key === 'ethical');
    expect(ethical.score).toBe(0); // 'A' is < 2 chars
  });
});

