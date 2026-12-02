const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Review = require('./src/models/Review');
const Order = require('./src/models/Order');
const Wishlist = require('./src/models/Wishlist');
const { CATEGORY_BASELINES, DEFAULT_BASELINE } = require('./src/utils/constants');

const SEED_UPLOAD_DIR = path.resolve(__dirname, 'uploads/seed');

const CATEGORY_PALETTE = {
  'Kitchen & Dining': ['#1f4732', '#3f8b5f', 'KITCHEN'],
  'Personal Care': ['#25583c', '#62a97e', 'CARE'],
  Fashion: ['#583b2c', '#ae8150', 'FASHION'],
  'Home & Living': ['#1a3b2a', '#2e6f4a', 'HOME'],
  Garden: ['#2d5a27', '#689f38', 'GARDEN'],
  Stationery: ['#6a4632', '#be9b6f', 'PAPER'],
  'Baby & Kids': ['#2c5f63', '#5ca4a9', 'BABY'],
  Cleaning: ['#24554d', '#4ea898', 'CLEAN'],
  'Travel & Outdoor': ['#364935', '#748e63', 'OUTDOOR'],
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateProductSvg(filename, title, category, brand) {
  const [c1, c2, badge] = CATEGORY_PALETTE[category] || ['#1f4732', '#3f8b5f', 'ECO'];
  const shortTitle = title.length > 26 ? `${title.slice(0, 24)}...` : title;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="100%" stop-color="${c2}" />
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#bg)" />
  <circle cx="670" cy="110" r="140" fill="rgba(255,255,255,0.08)" />
  <circle cx="130" cy="490" r="180" fill="rgba(255,255,255,0.06)" />
  <rect x="64" y="64" width="150" height="38" rx="19" fill="rgba(255,255,255,0.18)" />
  <text x="139" y="89" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="1.5">${escapeXml(badge)}</text>
  <g transform="translate(340, 175)" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M60 10 C105 10 120 55 105 95 C90 130 35 130 20 95 C5 60 25 10 60 10 Z" fill="rgba(255,255,255,0.12)" />
    <path d="M60 115 L60 40" />
    <path d="M60 75 L82 55" />
    <path d="M60 90 L38 72" />
  </g>
  <text x="400" y="385" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="34" font-weight="700">${escapeXml(shortTitle)}</text>
  <text x="400" y="428" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="system-ui, sans-serif" font-size="20">${escapeXml(brand)} • ${escapeXml(category)}</text>
  <text x="400" y="535" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-family="system-ui, sans-serif" font-size="15">EcoBuy Verified Sustainable Marketplace</text>
</svg>`;
  fs.writeFileSync(path.join(SEED_UPLOAD_DIR, filename), svg, 'utf8');
  return `/uploads/seed/${filename}`;
}

const PRODUCT_CATALOG = [
  // Kitchen & Dining (5)
  {
    title: 'Organic Beeswax Food Wraps (Set of 4)',
    category: 'Kitchen & Dining',
    brand: 'HiveCraft',
    price: 18.99,
    stock: 65,
    description:
      'Reusable GOTS-certified organic cotton wraps infused with sustainably harvested beeswax, jojoba oil, and tree resin. Replaces single-use plastic cling film for up to a year.',
    tags: ['zero-waste', 'kitchen', 'plastic-free', 'reusable'],
    sustainability: {
      materialScore: 95,
      recycledContentPct: 20,
      packagingScore: 96,
      carbonFootprintKg: 0.5,
      durabilityYears: 2,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['GOTS', 'USDA Organic', 'Plastic Neutral'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Insulated Stainless Steel Water Bottle 750ml',
    category: 'Kitchen & Dining',
    brand: 'PureFlask',
    price: 29.5,
    stock: 90,
    description:
      'Double-wall vacuum insulated bottle crafted from 90% post-consumer recycled food-grade 18/8 stainless steel with a bamboo cap. Keeps drinks cold 24h or hot 12h.',
    tags: ['bottle', 'stainless-steel', 'reusable', 'bpa-free'],
    sustainability: {
      materialScore: 90,
      recycledContentPct: 90,
      packagingScore: 92,
      carbonFootprintKg: 1.4,
      durabilityYears: 12,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['B Corp', 'Plastic Neutral', '1% for the Planet'],
      originCountry: 'Sweden',
    },
  },
  {
    title: 'FSC Bamboo Cutting Board & Utensil Set',
    category: 'Kitchen & Dining',
    brand: 'RootTable',
    price: 34.0,
    stock: 42,
    description:
      'Naturally antimicrobial Moso bamboo chopping board paired with 4 hand-finished bamboo cooking spoons. Finished with food-safe organic flaxseed oil.',
    tags: ['bamboo', 'utensils', 'fsc', 'plastic-free'],
    sustainability: {
      materialScore: 92,
      recycledContentPct: 10,
      packagingScore: 90,
      carbonFootprintKg: 1.2,
      durabilityYears: 7,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['FSC', 'Fair Trade'],
      originCountry: 'Vietnam',
    },
  },
  {
    title: 'Countertop Charcoal Compost Bin 5L',
    category: 'Kitchen & Dining',
    brand: 'TerraLoop',
    price: 39.99,
    stock: 30,
    description:
      'Powder-coated recycled steel kitchen compost caddy with dual activated carbon filters to trap odors while collecting daily food scraps.',
    tags: ['compost', 'kitchen', 'recycled-steel', 'zero-waste'],
    sustainability: {
      materialScore: 84,
      recycledContentPct: 75,
      packagingScore: 82,
      carbonFootprintKg: 2.3,
      durabilityYears: 10,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['Cradle to Cradle'],
      originCountry: 'Canada',
    },
  },
  {
    title: 'Silicone Stretch Lids (6-Pack)',
    category: 'Kitchen & Dining',
    brand: 'FlexBowl',
    price: 14.5,
    stock: 110,
    description:
      'Platinum-grade reusable silicone bowl covers that stretch over bowls, mugs, and cut produce to eliminate disposable foil and plastic wrap.',
    tags: ['silicone', 'reusable', 'food-storage'],
    sustainability: {
      materialScore: 62,
      recycledContentPct: 15,
      packagingScore: 68,
      carbonFootprintKg: 2.9,
      durabilityYears: 5,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: [],
      originCountry: 'South Korea',
    },
  },

  // Personal Care (5)
  {
    title: 'Moso Bamboo Toothbrush (4-Pack)',
    category: 'Personal Care',
    brand: 'VerdantSmile',
    price: 11.99,
    stock: 150,
    description:
      'Ergonomic compostable Moso bamboo handles with castor-bean bio-based soft bristles. Packaged in 100% recycled kraft cardboard.',
    tags: ['bamboo', 'toothbrush', 'plastic-free', 'oral-care'],
    sustainability: {
      materialScore: 94,
      recycledContentPct: 25,
      packagingScore: 98,
      carbonFootprintKg: 0.25,
      durabilityYears: 1,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['FSC', 'B Corp', 'Plastic Neutral'],
      originCountry: 'India',
    },
  },
  {
    title: 'Zero-Waste Shea & Rosemary Shampoo Bar',
    category: 'Personal Care',
    brand: 'BotaniBar',
    price: 15.0,
    stock: 80,
    description:
      'Concentrated cold-processed shampoo bar replacing up to 3 plastic bottles. Formulated with organic shea butter, rosemary oil, and oat protein.',
    tags: ['shampoo-bar', 'plastic-free', 'vegan', 'organic'],
    sustainability: {
      materialScore: 96,
      recycledContentPct: 15,
      packagingScore: 99,
      carbonFootprintKg: 0.3,
      durabilityYears: 0.5,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['USDA Organic', 'Fair Trade', 'Plastic Neutral'],
      originCountry: 'UK',
    },
  },
  {
    title: 'Reusable Safety Razor + 10 Blades',
    category: 'Personal Care',
    brand: 'SteelEdge Eco',
    price: 36.0,
    stock: 55,
    description:
      'Precision-balanced chrome-plated brass safety razor built to last a lifetime. Eliminates billions of disposable plastic cartridge razors.',
    tags: ['razor', 'zero-waste', 'plastic-free', 'reusable'],
    sustainability: {
      materialScore: 88,
      recycledContentPct: 60,
      packagingScore: 92,
      carbonFootprintKg: 0.9,
      durabilityYears: 20,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['B Corp'],
      originCountry: 'Germany',
    },
  },
  {
    title: 'Washable Organic Cotton Makeup Rounds (16-Pack)',
    category: 'Personal Care',
    brand: 'PureWeave',
    price: 16.5,
    stock: 95,
    description:
      'Ultra-soft dual-sided organic cotton bamboo velour rounds with a laundry mesh bag. Replace thousands of single-use cotton pads.',
    tags: ['cotton', 'reusable', 'skincare', 'gots'],
    sustainability: {
      materialScore: 92,
      recycledContentPct: 20,
      packagingScore: 90,
      carbonFootprintKg: 0.45,
      durabilityYears: 4,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['GOTS', 'OEKO-TEX'],
      originCountry: 'Portugal',
    },
  },
  {
    title: 'Natural Mineral Deodorant Refill Stick',
    category: 'Personal Care',
    brand: 'BreezePure',
    price: 13.99,
    stock: 70,
    description:
      'Aluminum-free botanical deodorant in a compostable paperboard push-up tube. Contains magnesium, coconut oil, and eucalyptus.',
    tags: ['deodorant', 'compostable', 'personal-care'],
    sustainability: {
      materialScore: 82,
      recycledContentPct: 30,
      packagingScore: 86,
      carbonFootprintKg: 0.7,
      durabilityYears: 0.5,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['EU Ecolabel'],
      originCountry: 'Netherlands',
    },
  },

  // Fashion (5)
  {
    title: 'Heavyweight Organic Cotton Market Tote',
    category: 'Fashion',
    brand: 'LoomKind',
    price: 24.0,
    stock: 120,
    description:
      '12oz GOTS-certified organic canvas tote with reinforced gusset and interior pocket. Fair-trade sewn to replace hundreds of disposable shopping bags.',
    tags: ['tote', 'organic-cotton', 'gots', 'fair-trade'],
    sustainability: {
      materialScore: 94,
      recycledContentPct: 30,
      packagingScore: 95,
      carbonFootprintKg: 1.6,
      durabilityYears: 8,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['GOTS', 'Fair Trade', 'B Corp'],
      originCountry: 'India',
    },
  },
  {
    title: 'Recycled Ocean-Plastic Running Sneakers',
    category: 'Fashion',
    brand: 'TideStride',
    price: 118.0,
    stock: 38,
    description:
      'Breathable knit upper spun from 85% recovered ocean-bound marine nylon, paired with natural sugarcane EVA cushioning and recycled rubber outsole.',
    tags: ['sneakers', 'recycled', 'ocean-plastic', 'footwear'],
    sustainability: {
      materialScore: 86,
      recycledContentPct: 85,
      packagingScore: 90,
      carbonFootprintKg: 4.8,
      durabilityYears: 4,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: true,
      isPlasticFree: false,
      certifications: ['B Corp', 'OEKO-TEX', '1% for the Planet'],
      originCountry: 'Portugal',
    },
  },
  {
    title: 'Hemp & Organic Cotton Everyday Tee',
    category: 'Fashion',
    brand: 'LoomKind',
    price: 38.0,
    stock: 75,
    description:
      'Breathable 55% hemp / 45% organic cotton jersey T-shirt dyed with low-impact plant pigments. Uses 70% less water than conventional cotton.',
    tags: ['hemp', 't-shirt', 'apparel', 'fair-trade'],
    sustainability: {
      materialScore: 90,
      recycledContentPct: 20,
      packagingScore: 90,
      carbonFootprintKg: 2.4,
      durabilityYears: 5,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['GOTS', 'Fair Trade'],
      originCountry: 'Portugal',
    },
  },
  {
    title: 'Upcycled Cork & Linen Crossbody Bag',
    category: 'Fashion',
    brand: 'TerraCarry',
    price: 64.0,
    stock: 28,
    description:
      'Water-resistant vegan leather crafted from sustainably harvested Portuguese oak cork bark and natural linen lining with antique brass hardware.',
    tags: ['cork', 'vegan-leather', 'bag', 'plastic-free'],
    sustainability: {
      materialScore: 92,
      recycledContentPct: 40,
      packagingScore: 88,
      carbonFootprintKg: 2.1,
      durabilityYears: 9,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['FSC', 'Fair Trade'],
      originCountry: 'Portugal',
    },
  },
  {
    title: 'Recycled Wool Crew Socks (3-Pack)',
    category: 'Fashion',
    brand: 'NordicLoop',
    price: 28.0,
    stock: 60,
    description:
      'Warm, moisture-wicking socks knitted from 70% reclaimed post-consumer wool fibers blended with nylon for heel durability.',
    tags: ['wool', 'socks', 'recycled'],
    sustainability: {
      materialScore: 70,
      recycledContentPct: 70,
      packagingScore: 80,
      carbonFootprintKg: 5.5,
      durabilityYears: 3,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: false,
      certifications: ['OEKO-TEX'],
      originCountry: 'Italy',
    },
  },

  // Home & Living (5)
  {
    title: '100% Organic Flax Linen Duvet Cover',
    category: 'Home & Living',
    brand: 'MeadowNest',
    price: 149.0,
    stock: 24,
    description:
      'Stonewashed European flax linen bedding featuring corozo nut buttons and zero synthetic dyes. Naturally thermoregulating and softens with every wash.',
    tags: ['linen', 'bedding', 'organic', 'plastic-free'],
    sustainability: {
      materialScore: 94,
      recycledContentPct: 15,
      packagingScore: 95,
      carbonFootprintKg: 3.1,
      durabilityYears: 12,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['GOTS', 'OEKO-TEX', 'EU Ecolabel'],
      originCountry: 'Lithuania',
    },
  },
  {
    title: 'Soy & Cedarwood Refillable Glass Candle',
    category: 'Home & Living',
    brand: 'HearthGlow',
    price: 26.0,
    stock: 58,
    description:
      'Hand-poured 100% non-GMO soy wax candle with lead-free cotton wick inside a recycled amber apothecary jar.',
    tags: ['candle', 'soy', 'recycled-glass', 'home'],
    sustainability: {
      materialScore: 84,
      recycledContentPct: 65,
      packagingScore: 88,
      carbonFootprintKg: 1.9,
      durabilityYears: 2,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['B Corp'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Recycled Glass Tumbler Set (Set of 4)',
    category: 'Home & Living',
    brand: 'ClearCycle',
    price: 32.0,
    stock: 45,
    description:
      'Artisanal drinking glasses blown from 100% recycled post-consumer glass bottles with a subtle seafoam tint.',
    tags: ['glassware', 'recycled', 'artisan'],
    sustainability: {
      materialScore: 88,
      recycledContentPct: 100,
      packagingScore: 85,
      carbonFootprintKg: 2.5,
      durabilityYears: 10,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['Fair Trade', 'Cradle to Cradle'],
      originCountry: 'Mexico',
    },
  },
  {
    title: 'Wool Dryer Balls (6-Pack)',
    category: 'Home & Living',
    brand: 'MeadowNest',
    price: 19.5,
    stock: 85,
    description:
      'Hand-felted New Zealand wool balls that cut tumble-drying time by 30% and eliminate disposable chemical dryer sheets.',
    tags: ['laundry', 'wool', 'reusable', 'plastic-free'],
    sustainability: {
      materialScore: 90,
      recycledContentPct: 0,
      packagingScore: 94,
      carbonFootprintKg: 1.4,
      durabilityYears: 5,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['Fair Trade'],
      originCountry: 'New Zealand',
    },
  },
  {
    title: 'Conventional-Blend Throw Blanket',
    category: 'Home & Living',
    brand: 'CozyBasics',
    price: 29.0,
    stock: 40,
    description:
      'Soft woven living-room throw made from a blend of recycled polyester and virgin acrylic fibers.',
    tags: ['blanket', 'home', 'throw'],
    sustainability: {
      materialScore: 42,
      recycledContentPct: 35,
      packagingScore: 45,
      carbonFootprintKg: 9.8,
      durabilityYears: 3,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: false,
      certifications: [],
      originCountry: 'China',
    },
  },

  // Garden (5)
  {
    title: 'Cedar Raised Herb Planter Box',
    category: 'Garden',
    brand: 'SproutCraft',
    price: 78.0,
    stock: 20,
    description:
      'Rot-resistant FSC-certified Western Red Cedar planter with breathable coconut coir liner for balcony or patio kitchen gardens.',
    tags: ['planter', 'cedar', 'fsc', 'gardening'],
    sustainability: {
      materialScore: 93,
      recycledContentPct: 15,
      packagingScore: 90,
      carbonFootprintKg: 1.8,
      durabilityYears: 10,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['FSC', '1% for the Planet'],
      originCountry: 'Canada',
    },
  },
  {
    title: 'Heirloom Organic Pollinator Seed Vault (20 Packs)',
    category: 'Garden',
    brand: 'WildBloom',
    price: 24.99,
    stock: 75,
    description:
      'Non-GMO USDA Organic heirloom wildflower, herb, and vegetable seed collection in plantable seed-paper envelopes.',
    tags: ['seeds', 'organic', 'pollinator', 'biodegradable'],
    sustainability: {
      materialScore: 98,
      recycledContentPct: 40,
      packagingScore: 98,
      carbonFootprintKg: 0.3,
      durabilityYears: 2,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['USDA Organic', 'Rainforest Alliance', 'B Corp'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Biodegradable Coco Coir Seed Pots (50-Pack)',
    category: 'Garden',
    brand: 'SproutCraft',
    price: 16.99,
    stock: 90,
    description:
      'Zero-plastic nursery pots pressed from upcycled coconut husk fibers. Plant directly into soil with zero root shock.',
    tags: ['seed-pots', 'coco-coir', 'plastic-free', 'compostable'],
    sustainability: {
      materialScore: 95,
      recycledContentPct: 90,
      packagingScore: 92,
      carbonFootprintKg: 0.6,
      durabilityYears: 1,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['Fair Trade', 'Plastic Neutral'],
      originCountry: 'Sri Lanka',
    },
  },
  {
    title: '50-Gallon Recycled Rain Barrel Diverter Kit',
    category: 'Garden',
    brand: 'AquaHarvest',
    price: 112.0,
    stock: 18,
    description:
      'Heavy-duty rainwater collection barrel molded from 100% recycled food-grade HDPE drums with brass spigot and mosquito mesh.',
    tags: ['rain-barrel', 'water-saving', 'recycled'],
    sustainability: {
      materialScore: 76,
      recycledContentPct: 100,
      packagingScore: 75,
      carbonFootprintKg: 3.5,
      durabilityYears: 15,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: false,
      certifications: ['Energy Star'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Forged Steel & Ash Wood Hand Trowel',
    category: 'Garden',
    brand: 'RootTable',
    price: 27.5,
    stock: 44,
    description:
      'Heirloom-quality boron steel garden trowel fitted with an FSC ash hardwood handle and leather hanging loop.',
    tags: ['tools', 'steel', 'fsc', 'durable'],
    sustainability: {
      materialScore: 86,
      recycledContentPct: 50,
      packagingScore: 88,
      carbonFootprintKg: 2.0,
      durabilityYears: 25,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['FSC'],
      originCountry: 'UK',
    },
  },

  // Stationery (5)
  {
    title: '100% Recycled Stone Paper Hardcover Notebook',
    category: 'Stationery',
    brand: 'LeafNote',
    price: 16.0,
    stock: 100,
    description:
      'Waterproof, tree-free notebook milled from upcycled mineral calcium carbonate dust and soy ink rulings. Smooth fountain-pen friendly pages.',
    tags: ['notebook', 'tree-free', 'recycled', 'stationery'],
    sustainability: {
      materialScore: 90,
      recycledContentPct: 85,
      packagingScore: 94,
      carbonFootprintKg: 0.4,
      durabilityYears: 3,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['Cradle to Cradle', 'B Corp'],
      originCountry: 'Taiwan',
    },
  },
  {
    title: 'Plantable Wildflower Graphite Pencils (10-Pack)',
    category: 'Stationery',
    brand: 'LeafNote',
    price: 12.5,
    stock: 130,
    description:
      'FSC cedar pencils capped with a biodegradable seed capsule. When too short to write, plant the stub to grow basil, thyme, or daisies.',
    tags: ['pencils', 'plantable', 'fsc', 'plastic-free'],
    sustainability: {
      materialScore: 95,
      recycledContentPct: 30,
      packagingScore: 96,
      carbonFootprintKg: 0.25,
      durabilityYears: 1,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['FSC', 'EU Ecolabel'],
      originCountry: 'Denmark',
    },
  },
  {
    title: 'Refillable Recycled Aluminum Fountain Pen',
    category: 'Stationery',
    brand: 'InkCycle',
    price: 34.0,
    stock: 48,
    description:
      'Anodized 100% recycled aircraft aluminum fountain pen with stainless nib and refillable ink converter—zero plastic cartridges required.',
    tags: ['pen', 'refillable', 'recycled-aluminum', 'plastic-free'],
    sustainability: {
      materialScore: 88,
      recycledContentPct: 95,
      packagingScore: 90,
      carbonFootprintKg: 0.6,
      durabilityYears: 20,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['Cradle to Cradle'],
      originCountry: 'Germany',
    },
  },
  {
    title: 'Recycled Kraft Sticky Notes & Tape Kit',
    category: 'Stationery',
    brand: 'LeafNote',
    price: 11.0,
    stock: 85,
    description:
      '100% post-consumer recycled kraft sticky pads paired with water-activated paper packing tape and natural rubber adhesive.',
    tags: ['paper-tape', 'recycled-paper', 'office'],
    sustainability: {
      materialScore: 86,
      recycledContentPct: 100,
      packagingScore: 92,
      carbonFootprintKg: 0.5,
      durabilityYears: 1,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['FSC'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Bamboo Desk Organizer & Phone Dock',
    category: 'Stationery',
    brand: 'RootTable',
    price: 29.0,
    stock: 36,
    description:
      'Modular solid bamboo desk caddy with cable-management slots and zero-VOC plant finish.',
    tags: ['desk', 'bamboo', 'organizer'],
    sustainability: {
      materialScore: 84,
      recycledContentPct: 0,
      packagingScore: 84,
      carbonFootprintKg: 1.1,
      durabilityYears: 10,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['FSC'],
      originCountry: 'Vietnam',
    },
  },

  // Baby & Kids (5)
  {
    title: 'FSC Beechwood Rainbow Stacking Blocks',
    category: 'Baby & Kids',
    brand: 'LittleSprout',
    price: 32.0,
    stock: 50,
    description:
      'Hand-sanded European beechwood rainbow arches colored with non-toxic water-based food-grade stains. Built for generational heirloom play.',
    tags: ['wooden-toys', 'fsc', 'plastic-free', 'kids'],
    sustainability: {
      materialScore: 95,
      recycledContentPct: 0,
      packagingScore: 94,
      carbonFootprintKg: 1.1,
      durabilityYears: 15,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['FSC', 'OEKO-TEX', 'B Corp'],
      originCountry: 'Germany',
    },
  },
  {
    title: 'Organic Muslin Swaddle Blankets (3-Pack)',
    category: 'Baby & Kids',
    brand: 'LittleSprout',
    price: 36.0,
    stock: 64,
    description:
      'Breathable GOTS-certified organic cotton muslin swaddles gentle on newborn skin, free from chlorine bleach and optical brighteners.',
    tags: ['baby', 'organic-cotton', 'gots', 'swaddle'],
    sustainability: {
      materialScore: 94,
      recycledContentPct: 10,
      packagingScore: 92,
      carbonFootprintKg: 1.3,
      durabilityYears: 5,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['GOTS', 'Fair Trade', 'OEKO-TEX'],
      originCountry: 'India',
    },
  },
  {
    title: 'Washable Cloth Diaper Starter Bundle (6-Pack)',
    category: 'Baby & Kids',
    brand: 'CloudCloth',
    price: 89.0,
    stock: 25,
    description:
      'Adjustable one-size organic bamboo-cotton pocket diapers with waterproof recycled-TPU outer shells. Saves ~4,000 disposable diapers per child.',
    tags: ['cloth-diaper', 'reusable', 'bamboo', 'baby'],
    sustainability: {
      materialScore: 84,
      recycledContentPct: 50,
      packagingScore: 88,
      carbonFootprintKg: 1.8,
      durabilityYears: 5,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: true,
      isPlasticFree: false,
      certifications: ['OEKO-TEX', 'B Corp'],
      originCountry: 'Canada',
    },
  },
  {
    title: 'Natural Hevea Rubber Teething Ring',
    category: 'Baby & Kids',
    brand: 'LittleSprout',
    price: 14.99,
    stock: 72,
    description:
      'Single-piece molded natural tree rubber teether with zero PVC, BPA, or phthalates. Soft textured surface soothes sore gums.',
    tags: ['teether', 'natural-rubber', 'plastic-free', 'baby'],
    sustainability: {
      materialScore: 94,
      recycledContentPct: 0,
      packagingScore: 90,
      carbonFootprintKg: 0.7,
      durabilityYears: 3,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['Rainforest Alliance', 'Plastic Neutral'],
      originCountry: 'Malaysia',
    },
  },
  {
    title: 'Recycled Milk-Jug Kids Dinnerware Set',
    category: 'Baby & Kids',
    brand: 'PlayGreen',
    price: 22.0,
    stock: 55,
    description:
      'Dishwasher-safe divided plate, bowl, and cup molded in the USA from 100% recycled #2 HDPE dairy jugs.',
    tags: ['kids-dinnerware', 'recycled-plastic', 'bpa-free'],
    sustainability: {
      materialScore: 72,
      recycledContentPct: 100,
      packagingScore: 82,
      carbonFootprintKg: 2.1,
      durabilityYears: 7,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: false,
      certifications: ['B Corp'],
      originCountry: 'USA',
    },
  },

  // Cleaning (5)
  {
    title: 'Compostable Swedish Dishcloths (6-Pack)',
    category: 'Cleaning',
    brand: 'SudsEarth',
    price: 14.0,
    stock: 140,
    description:
      'Cellulose and cotton sponge cloths that absorb 20x their weight and replace up to 17 rolls of paper towels each. Home-compostable at end of life.',
    tags: ['dishcloth', 'compostable', 'plastic-free', 'cleaning'],
    sustainability: {
      materialScore: 96,
      recycledContentPct: 30,
      packagingScore: 96,
      carbonFootprintKg: 0.3,
      durabilityYears: 1,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['FSC', 'EU Ecolabel', 'Plastic Neutral'],
      originCountry: 'Sweden',
    },
  },
  {
    title: 'Refillable Glass All-Purpose Cleaner + 4 Tablets',
    category: 'Cleaning',
    brand: 'SudsEarth',
    price: 22.0,
    stock: 85,
    description:
      'Shatter-resistant recycled glass spray bottle with 4 effervescent plant-based cleaning refill tablets. Eliminates shipping water weight.',
    tags: ['refillable', 'cleaner', 'zero-waste', 'concentrate'],
    sustainability: {
      materialScore: 90,
      recycledContentPct: 75,
      packagingScore: 95,
      carbonFootprintKg: 0.45,
      durabilityYears: 8,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['B Corp', 'Plastic Neutral'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Coconut & Beechwood Dish Brush Set',
    category: 'Cleaning',
    brand: 'SudsEarth',
    price: 17.5,
    stock: 92,
    description:
      'Replaceable-head FSC beechwood dish brush with natural Tampico & coconut bristles. Zero microplastic shedding down the drain.',
    tags: ['dish-brush', 'plastic-free', 'compostable', 'kitchen'],
    sustainability: {
      materialScore: 95,
      recycledContentPct: 20,
      packagingScore: 95,
      carbonFootprintKg: 0.4,
      durabilityYears: 3,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['FSC', 'Plastic Neutral'],
      originCountry: 'Germany',
    },
  },
  {
    title: 'Zero-Plastic Laundry Detergent Sheets (60 Loads)',
    category: 'Cleaning',
    brand: 'CleanLeaf',
    price: 18.0,
    stock: 110,
    description:
      'Dissolvable concentrated laundry strips in a slim recyclable cardboard sleeve. Hypoallergenic, septic-safe, and 94% lower transport emissions.',
    tags: ['laundry', 'detergent-sheets', 'plastic-free'],
    sustainability: {
      materialScore: 88,
      recycledContentPct: 40,
      packagingScore: 98,
      carbonFootprintKg: 0.35,
      durabilityYears: 0.5,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['EU Ecolabel', 'B Corp'],
      originCountry: 'Canada',
    },
  },
  {
    title: 'Microfiber-Free Cotton Mop Head Refill',
    category: 'Cleaning',
    brand: 'CleanLeaf',
    price: 15.99,
    stock: 50,
    description:
      'Heavyweight looped organic cotton mop refill that cleans hardwood and tile without releasing synthetic microfibers.',
    tags: ['mop', 'cotton', 'microfiber-free'],
    sustainability: {
      materialScore: 82,
      recycledContentPct: 45,
      packagingScore: 85,
      carbonFootprintKg: 1.2,
      durabilityYears: 2,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['OEKO-TEX'],
      originCountry: 'USA',
    },
  },

  // Travel & Outdoor (5)
  {
    title: 'Inflatable Solar Camping Lantern & Power Bank',
    category: 'Travel & Outdoor',
    brand: 'SunTrail',
    price: 38.0,
    stock: 52,
    description:
      'Waterproof collapsible solar LED lantern delivering 24 hours of warm light on a single solar charge, plus USB emergency phone charging.',
    tags: ['solar', 'lantern', 'camping', 'renewable-energy'],
    sustainability: {
      materialScore: 76,
      recycledContentPct: 65,
      packagingScore: 88,
      carbonFootprintKg: 2.2,
      durabilityYears: 7,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: true,
      isPlasticFree: false,
      certifications: ['B Corp', '1% for the Planet'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Titanium Camping Utensil & Straw Travel Kit',
    category: 'Travel & Outdoor',
    brand: 'SunTrail',
    price: 24.5,
    stock: 76,
    description:
      'Ultralight grade-1 titanium spork, knife, chopsticks, and wide straw in an organic canvas roll. Indestructible lifetime travel companion.',
    tags: ['titanium', 'cutlery', 'travel', 'plastic-free'],
    sustainability: {
      materialScore: 90,
      recycledContentPct: 50,
      packagingScore: 92,
      carbonFootprintKg: 1.9,
      durabilityYears: 30,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['1% for the Planet'],
      originCountry: 'Japan',
    },
  },
  {
    title: 'Recycled Ripstop 28L Daypack',
    category: 'Travel & Outdoor',
    brand: 'TerraCarry',
    price: 94.0,
    stock: 30,
    description:
      'Weather-resistant hiking and commuter backpack sewn from 100% recycled post-consumer ripstop nylon with PFC-free DWR finish.',
    tags: ['backpack', 'recycled-nylon', 'travel', 'fair-trade'],
    sustainability: {
      materialScore: 85,
      recycledContentPct: 100,
      packagingScore: 88,
      carbonFootprintKg: 3.4,
      durabilityYears: 10,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: true,
      isPlasticFree: false,
      certifications: ['Fair Trade', 'B Corp', '1% for the Planet'],
      originCountry: 'Vietnam',
    },
  },
  {
    title: 'Natural Cork & Rubber Travel Yoga Mat',
    category: 'Travel & Outdoor',
    brand: 'EarthPose',
    price: 58.0,
    stock: 42,
    description:
      'Foldable 1.5mm antimicrobial Portuguese cork mat backed with sustainably tapped natural tree rubber. Zero PVC or synthetic foams.',
    tags: ['yoga-mat', 'cork', 'natural-rubber', 'plastic-free'],
    sustainability: {
      materialScore: 94,
      recycledContentPct: 25,
      packagingScore: 90,
      carbonFootprintKg: 2.3,
      durabilityYears: 6,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['FSC', 'Rainforest Alliance'],
      originCountry: 'Portugal',
    },
  },
  {
    title: 'Collapsible Silicone Travel Coffee Cup 12oz',
    category: 'Travel & Outdoor',
    brand: 'PureFlask',
    price: 19.0,
    stock: 68,
    description:
      'Pocket-sized collapsible coffee cup with leakproof lid. Saves over 300 disposable paper/plastic-lined cups per year.',
    tags: ['coffee-cup', 'collapsible', 'travel', 'reusable'],
    sustainability: {
      materialScore: 68,
      recycledContentPct: 20,
      packagingScore: 76,
      carbonFootprintKg: 4.0,
      durabilityYears: 5,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: true,
      certifications: ['B Corp'],
      originCountry: 'UK',
    },
  },
];

// Additional products (5 more -> 45 total, including a couple of lower-grade C/D options for rich filtering & greener alternatives)
PRODUCT_CATALOG.push(
  {
    title: 'Bamboo Fiber Travel Mug with PP Lid',
    category: 'Kitchen & Dining',
    brand: 'QuickSip',
    price: 12.0,
    stock: 60,
    description:
      'Lightweight everyday mug made from compressed bamboo husk powder with a polypropylene screw lid and silicone grip band.',
    tags: ['mug', 'bamboo', 'travel'],
    sustainability: {
      materialScore: 55,
      recycledContentPct: 25,
      packagingScore: 58,
      carbonFootprintKg: 4.1,
      durabilityYears: 2,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: false,
      certifications: [],
      originCountry: 'China',
    },
  },
  {
    title: 'Budget Recycled Plastic Garden Edging Roll',
    category: 'Garden',
    brand: 'YardBasic',
    price: 21.0,
    stock: 40,
    description:
      'Flexible lawn border strip molded from mixed post-industrial recycled plastic.',
    tags: ['edging', 'garden', 'recycled'],
    sustainability: {
      materialScore: 46,
      recycledContentPct: 60,
      packagingScore: 40,
      carbonFootprintKg: 6.4,
      durabilityYears: 4,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: false,
      certifications: [],
      originCountry: 'USA',
    },
  },
  {
    title: 'Cold-Pressed Castile Liquid Soap 500ml',
    category: 'Personal Care',
    brand: 'BotaniBar',
    price: 16.0,
    stock: 65,
    description:
      'Organic olive and coconut oil liquid castile soap bottled in 100% PCR recycled aluminum.',
    tags: ['castile-soap', 'organic', 'aluminum'],
    sustainability: {
      materialScore: 86,
      recycledContentPct: 90,
      packagingScore: 88,
      carbonFootprintKg: 0.85,
      durabilityYears: 1,
      isReusable: false,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['USDA Organic', 'Fair Trade'],
      originCountry: 'USA',
    },
  },
  {
    title: 'Linen & Beeswax Bread Bag',
    category: 'Kitchen & Dining',
    brand: 'HiveCraft',
    price: 21.0,
    stock: 52,
    description:
      'Breathable unbleached flax linen loaf bag lined with organic beeswax to keep sourdough fresh without plastic bags.',
    tags: ['bread-bag', 'linen', 'beeswax', 'plastic-free'],
    sustainability: {
      materialScore: 95,
      recycledContentPct: 10,
      packagingScore: 95,
      carbonFootprintKg: 0.65,
      durabilityYears: 3,
      isReusable: true,
      isBiodegradable: true,
      isFairTrade: true,
      isPlasticFree: true,
      certifications: ['GOTS', 'Plastic Neutral'],
      originCountry: 'Poland',
    },
  },
  {
    title: 'Standard Recycled Binder (Poly Cover)',
    category: 'Stationery',
    brand: 'OfficeBasic',
    price: 8.5,
    stock: 90,
    description:
      '3-ring office binder with recycled chipboard core and conventional polypropylene sleeve cover.',
    tags: ['binder', 'office', 'stationery'],
    sustainability: {
      materialScore: 40,
      recycledContentPct: 45,
      packagingScore: 48,
      carbonFootprintKg: 2.6,
      durabilityYears: 2,
      isReusable: true,
      isBiodegradable: false,
      isFairTrade: false,
      isPlasticFree: false,
      certifications: [],
      originCountry: '',
    },
  }
);

async function seed() {
  try {
    await connectDB();
    console.log('[Seed] Connected to MongoDB');

    // Prepare local SVG upload directory
    fs.mkdirSync(SEED_UPLOAD_DIR, { recursive: true });
    for (const file of fs.readdirSync(SEED_UPLOAD_DIR)) {
      fs.unlinkSync(path.join(SEED_UPLOAD_DIR, file));
    }

    // Clear collections
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      Wishlist.deleteMany({}),
    ]);
    console.log('[Seed] Cleared existing data');

    const [adminHash, sellerHash, customerHash] = await Promise.all([
      bcrypt.hash('Admin@123', 10),
      bcrypt.hash('Seller@123', 10),
      bcrypt.hash('Customer@123', 10),
    ]);

    const admin = await User.create({
      name: 'Aria Green',
      email: 'admin@ecobuy.com',
      passwordHash: adminHash,
      role: 'admin',
      shopName: 'EcoBuy HQ',
      isApproved: true,
    });

    const sellers = await User.create([
      {
        name: 'Maya Lin',
        email: 'seller1@ecobuy.com',
        passwordHash: sellerHash,
        role: 'seller',
        shopName: 'Verdant Home & Kitchen',
        isApproved: true,
      },
      {
        name: 'Liam Thorne',
        email: 'seller2@ecobuy.com',
        passwordHash: sellerHash,
        role: 'seller',
        shopName: 'TerraWear & Outdoor',
        isApproved: true,
      },
      {
        name: 'Elena Costa',
        email: 'seller3@ecobuy.com',
        passwordHash: sellerHash,
        role: 'seller',
        shopName: 'BotaniCare Collective',
        isApproved: true,
      },
    ]);

    const customers = await User.create([
      { name: 'Noah Patel', email: 'customer1@ecobuy.com', passwordHash: customerHash, role: 'customer', isApproved: true },
      { name: 'Sofia Alvarez', email: 'customer2@ecobuy.com', passwordHash: customerHash, role: 'customer', isApproved: true },
      { name: 'Ethan Brooks', email: 'customer3@ecobuy.com', passwordHash: customerHash, role: 'customer', isApproved: true },
      { name: 'Priya Nair', email: 'customer4@ecobuy.com', passwordHash: customerHash, role: 'customer', isApproved: true },
      { name: 'Lucas Meyer', email: 'customer5@ecobuy.com', passwordHash: customerHash, role: 'customer', isApproved: true },
    ]);

    const createdProducts = [];
    for (let i = 0; i < PRODUCT_CATALOG.length; i += 1) {
      const item = PRODUCT_CATALOG[i];
      const seller = sellers[i % sellers.length];
      const imgFile = `product-${i + 1}.svg`;
      const imgUrl = generateProductSvg(imgFile, item.title, item.category, item.brand);
      const product = await Product.create({
        ...item,
        seller: seller._id,
        images: [imgUrl],
        status: 'approved',
      });
      createdProducts.push(product);
    }

    // Add 2 pending products for Admin approval queue demo
    await Product.create({
      seller: sellers[0]._id,
      title: 'Hemp Fiber Mesh Produce Bags (8-Pack)',
      category: 'Kitchen & Dining',
      brand: 'HiveCraft',
      price: 16.99,
      stock: 45,
      description:
        'Breathable organic hemp drawstring bags for plastic-free grocery produce shopping and cold storage.',
      tags: ['produce-bags', 'hemp', 'plastic-free'],
      images: [
        generateProductSvg(
          'product-pending-1.svg',
          'Hemp Fiber Mesh Produce Bags',
          'Kitchen & Dining',
          'HiveCraft'
        ),
      ],
      sustainability: {
        materialScore: 95,
        recycledContentPct: 10,
        packagingScore: 96,
        carbonFootprintKg: 0.4,
        durabilityYears: 5,
        isReusable: true,
        isBiodegradable: true,
        isFairTrade: true,
        isPlasticFree: true,
        certifications: ['GOTS', 'Fair Trade'],
        originCountry: 'India',
      },
      status: 'pending',
    });

    // Seed Reviews
    const reviewComments = [
      'Super durable and completely plastic-free packaging. Zero regrets switching!',
      'Love the transparent sustainability breakdown—performs even better than conventional versions.',
      'Great quality craftsmanship and arrived quickly in compostable wrapping.',
      'Thoughtfully designed and feels built to last for years.',
      'Solid eco-friendly upgrade for our daily routine.',
    ];

    for (let i = 0; i < 30; i += 1) {
      const product = createdProducts[i % createdProducts.length];
      const customer = customers[i % customers.length];
      const rating = (i % 5 === 4) ? 4 : 5;
      try {
        await Review.create({
          product: product._id,
          user: customer._id,
          rating,
          comment: reviewComments[i % reviewComments.length],
        });
      } catch {
        // Skip duplicate user-product review pair
      }
    }

    // Wait briefly for post-save rating aggregation hooks to finish
    await new Promise((r) => setTimeout(r, 300));

    // Seed Orders
    const orderSeeds = [
      { customer: customers[0], items: [createdProducts[0], createdProducts[5], createdProducts[10]], status: 'delivered' },
      { customer: customers[0], items: [createdProducts[1], createdProducts[30]], status: 'shipped' },
      { customer: customers[1], items: [createdProducts[6], createdProducts[15]], status: 'delivered' },
      { customer: customers[2], items: [createdProducts[11], createdProducts[35]], status: 'placed' },
    ];

    for (const o of orderSeeds) {
      let total = 0;
      let totalCo2 = 0;
      let totalPlastic = 0;
      const items = o.items.map((prod, idx) => {
        const qty = idx === 0 ? 2 : 1;
        const baseline = CATEGORY_BASELINES[prod.category] || DEFAULT_BASELINE;
        const unitCo2Saved = Math.max(0, baseline.conventionalCarbonKg - prod.sustainability.carbonFootprintKg);
        const unitPlastic = prod.sustainability.isPlasticFree
          ? baseline.conventionalPlasticG
          : Math.round(baseline.conventionalPlasticG * (prod.sustainability.recycledContentPct / 100));
        total += prod.price * qty;
        totalCo2 += unitCo2Saved * qty;
        totalPlastic += unitPlastic * qty;
        return {
          product: prod._id,
          seller: prod.seller,
          title: prod.title,
          price: prod.price,
          qty,
          ecoScore: prod.ecoScore,
          co2SavedKg: Number((unitCo2Saved * qty).toFixed(2)),
          plasticAvoidedG: Math.round(unitPlastic * qty),
        };
      });

      await Order.create({
        user: o.customer._id,
        items,
        total: Number(total.toFixed(2)),
        shippingAddress: {
          fullName: o.customer.name,
          street: '420 Evergreen Terrace',
          city: 'Portland',
          state: 'OR',
          postalCode: '97205',
          country: 'USA',
        },
        status: o.status,
        co2SavedKg: Number(totalCo2.toFixed(2)),
        plasticAvoidedG: Math.round(totalPlastic),
      });
    }

    // Seed Wishlists
    await Wishlist.create({
      user: customers[0]._id,
      products: [createdProducts[1]._id, createdProducts[11]._id, createdProducts[15]._id],
    });
    await Wishlist.create({
      user: customers[1]._id,
      products: [createdProducts[0]._id, createdProducts[20]._id],
    });

    console.log(
      `[Seed] Done! Created 1 admin (${admin.email}), ${sellers.length} sellers, ${customers.length} customers, ${createdProducts.length + 1} products, and ${orderSeeds.length} orders.`
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();

