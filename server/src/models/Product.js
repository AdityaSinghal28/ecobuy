const crypto = require('crypto');
const mongoose = require('mongoose');
const { CATEGORIES, PRODUCT_STATUSES, ECO_GRADES } = require('../utils/constants');
const { computeEcoScore } = require('../../utils/ecoScore');

function slugify(text) {
  return String(text || 'product')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const sustainabilitySchema = new mongoose.Schema(
  {
    materialScore: { type: Number, min: 0, max: 100, required: true, default: 50 },
    recycledContentPct: { type: Number, min: 0, max: 100, default: 0 },
    packagingScore: { type: Number, min: 0, max: 100, required: true, default: 50 },
    carbonFootprintKg: { type: Number, min: 0, required: true, default: 2.0 },
    durabilityYears: { type: Number, min: 0, default: 1 },
    isReusable: { type: Boolean, default: false },
    isBiodegradable: { type: Boolean, default: false },
    isFairTrade: { type: Boolean, default: false },
    isPlasticFree: { type: Boolean, default: false },
    certifications: { type: [String], default: [] },
    originCountry: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      minlength: 3,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: 10,
      maxlength: 3000,
    },
    images: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: [true, 'Category is required'],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    brand: {
      type: String,
      trim: true,
      default: 'EcoBuy Partner',
    },
    sustainability: {
      type: sustainabilitySchema,
      required: true,
      default: () => ({}),
    },
    ecoScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
      index: true,
    },
    ecoGrade: {
      type: String,
      enum: ECO_GRADES,
      default: 'D',
    },
    ecoScoreOverridden: {
      type: Boolean,
      default: false,
    },
    ratingAvg: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    ratingCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: PRODUCT_STATUSES,
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

productSchema.index({
  title: 'text',
  description: 'text',
  brand: 'text',
  tags: 'text',
  category: 'text',
});

productSchema.pre('save', async function preSave(next) {
  if (!this.slug || (this.isNew && !this.slug)) {
    const base = slugify(this.title) || 'eco-product';
    const existing = await mongoose.models.Product.findOne({ slug: base }).select('_id').lean();
    if (existing && String(existing._id) !== String(this._id)) {
      const suffix = crypto.randomBytes(3).toString('hex');
      this.slug = `${base}-${suffix}`;
    } else {
      this.slug = base;
    }
  }

  if (
    !this._skipEcoRecompute &&
    (this.isNew || this.isModified('sustainability') || this.isModified('category'))
  ) {
    const { ecoScore, ecoGrade } = computeEcoScore(
      this.sustainability ? this.sustainability.toObject?.() || this.sustainability : {},
      this.category
    );
    this.ecoScore = ecoScore;
    this.ecoGrade = ecoGrade;
    this.ecoScoreOverridden = false;
  }

  next();
});

module.exports = mongoose.model('Product', productSchema);

