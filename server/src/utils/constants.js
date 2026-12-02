const CATEGORIES = [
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

const ROLES = ['customer', 'seller', 'admin'];
const ORDER_STATUSES = ['placed', 'shipped', 'delivered', 'cancelled'];
const PRODUCT_STATUSES = ['pending', 'approved', 'rejected'];
const ECO_GRADES = ['A+', 'A', 'B', 'C', 'D'];

const RECOGNIZED_CERTIFICATIONS = [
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

// Conventional product baselines per category (CO2e in kg, plastic waste in grams)
const CATEGORY_BASELINES = {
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

module.exports = {
  CATEGORIES,
  ROLES,
  ORDER_STATUSES,
  PRODUCT_STATUSES,
  ECO_GRADES,
  RECOGNIZED_CERTIFICATIONS,
  CATEGORY_BASELINES,
  DEFAULT_BASELINE,
};

