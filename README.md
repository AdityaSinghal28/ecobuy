# EcoBuy – Sustainable E-commerce Platform

EcoBuy is a full-stack sustainable marketplace where every product carries a transparent, audited **EcoScore (0–100)** and **EcoGrade (A+ to D)** across materials, carbon footprint, packaging, durability, verified certifications, and ethical sourcing.

---

## Features

- **Transparent Sustainability Rating Engine (`computeEcoScore`)**:
  - Automatically computes a 0–100 score and A+–D grade on product creation and update via Mongoose pre-save hooks.
  - Interactive **Recharts** Bar & Radar breakdown ("Why this EcoScore?") with plain-language explanations on every product page.
- **Role-Based Marketplace (Customer, Seller, Admin)**:
  - **Customer**: Browse, debounced search, multi-facet filtering, product comparison (up to 3 side-by-side), wishlist, cart with live eco-impact preview, simulated checkout, order history, product reviews, and personal CO2 & plastic savings dashboard.
  - **Seller**: Register a shop, create/edit/delete products with live EcoScore preview, upload product images (JPG/PNG/WEBP ≤ 2 MB), view sales charts, and update order fulfillment status.
  - **Admin**: Approve pending seller shops and product submissions, override product EcoScores, manage users, and inspect platform-wide sustainability metrics.
- **Modern UX & Security**:
  - Earth-tone Tailwind UI with dark-mode toggle, responsive mobile drawers, loading skeletons, empty/error states, and accessible keyboard navigation.
  - JWT authentication (httpOnly cookies + Bearer header), bcrypt password hashing, Zod validation, `helmet`, `cors`, `express-rate-limit`, and `express-mongo-sanitize`.

---

## Architecture

```text
ecobuy/
├── client/                 # React 18 + Vite + Tailwind + Recharts SPA
│   └── src/
│       ├── api/            # Axios client with auth interceptor
│       ├── components/     # Navbar, ProductCard, EcoBadge, EcoScoreChart, FilterSidebar...
│       ├── context/        # AuthContext, CartContext, ThemeContext, ToastContext
│       ├── pages/          # Shop, ProductDetail, Cart, Checkout, Dashboards, Compare...
│       └── utils/          # Client EcoScore mirror & impact helpers
├── server/                 # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/         # Environment & MongoDB connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, roles, Zod validation, Multer upload, error handler
│   │   ├── models/         # User, Product, Review, Order, Wishlist
│   │   ├── routes/         # /api/* Express routers
│   │   └── utils/          # Constants & response helpers
│   ├── utils/
│   │   └── ecoScore.js     # Pure, unit-tested EcoScore rating engine
│   ├── tests/              # Jest + Supertest unit & integration tests
│   ├── uploads/            # Local uploaded & seeded product images
│   └── seed.js             # Database reset + realistic seed script
├── .env.example            # Environment variable template
└── package.json            # Root monorepo scripts
```

---

## EcoScore Formula

`computeEcoScore(sustainability, category)` in [`server/utils/ecoScore.js`](server/utils/ecoScore.js) computes a weighted 0–100 score:

| Factor | Weight | How It Is Scored |
| --- | :---: | --- |
| **Materials** | **30%** | `materialScore * 0.40 + recycledContentPct * 0.30 + (isBiodegradable ? 15 : 0) + (isPlasticFree ? 15 : 0)` |
| **Carbon Footprint** | **25%** | Normalized against the category's conventional carbon baseline: `clamp((1 - carbonFootprintKg / conventionalCarbonKg) * 100, 0, 100)` |
| **Packaging** | **15%** | `packagingScore` (0–100) for minimal, recyclable, or compostable packaging |
| **Durability & Reusability** | **15%** | `min(durabilityYears / 10, 1) * 60 + (isReusable ? 40 : 0)` |
| **Certifications** | **10%** | +35 sub-score points per unique recognized certification (`FSC`, `GOTS`, `Fair Trade`, `USDA Organic`, `B Corp`, `Cradle to Cradle`, `OEKO-TEX`, `Energy Star`, `Rainforest Alliance`, `Plastic Neutral`, `EU Ecolabel`, `1% for the Planet`), capped at 100 |
| **Ethical Sourcing** | **5%** | `(isFairTrade ? 60 : 0) + (originCountry ? 40 : 0)` |

### Letter Grades

- **A+**: 90–100
- **A**: 80–89
- **B**: 65–79
- **C**: 50–64
- **D**: 0–49

---

## Setup Steps

### Prerequisites

- **Node.js** v18+ (tested on Node v26)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** connection URI

### Installation & Running

1. **Install dependencies** across root, server, and client:
   ```bash
   cd ecobuy
   npm run install:all
   ```
2. **Configure environment variables**:
   ```bash
   cp .env.example server/.env
   ```
   Update `MONGO_URI` in `server/.env` if using MongoDB Atlas (default uses `mongodb://127.0.0.1:27017/ecobuy`).
3. **Seed the database** (creates admin, sellers, customers, 50+ products, reviews, and orders):
   ```bash
   npm run seed
   ```
4. **Start both backend and frontend** in development mode:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5001/api`

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | `5001` | Express API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/ecobuy` | MongoDB local or Atlas connection URI |
| `JWT_SECRET` | — | Secret key used to sign JWTs |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |
| `COOKIE_NAME` | `ecobuy_token` | Name of the httpOnly auth cookie |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin for the React client |
| `VITE_API_URL` | `/api` | Frontend API base URL |

---

## Root Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Runs Express API (`nodemon`) and Vite React app concurrently |
| `npm run seed` | Wipes and seeds MongoDB with sample users, products, reviews, and orders |
| `npm test` | Runs Jest + Supertest backend unit and integration tests |
| `npm run build` | Builds production React bundle in `client/dist` |
| `npm run lint` | Runs ESLint across `server/src` and `client/src` |
| `npm run format` | Formats codebase with Prettier |

---

## API Reference (`/api` prefix)

| Method & Endpoint | Access | Description |
| --- | --- | --- |
| `GET /api/health` | Public | API & database health check |
| `POST /api/auth/register` | Public | Register customer or seller account |
| `POST /api/auth/login` | Public | Authenticate user and set cookie + token |
| `GET /api/auth/me` | Auth | Get current authenticated user |
| `POST /api/auth/logout` | Public | Clear authentication cookie |
| `GET /api/products` | Public | List approved products with search, filters, sort & pagination |
| `GET /api/products/meta/impact` | Public | Platform-wide CO2, plastic, and category stats |
| `GET /api/products/:slug` | Public | Product details, 6-pillar breakdown, and greener alternatives |
| `POST /api/products` | Seller / Admin | Create product (auto-computes EcoScore; seller items start `pending`) |
| `PUT /api/products/:id` | Owner / Admin | Update product and recompute EcoScore |
| `DELETE /api/products/:id` | Owner / Admin | Delete product |
| `GET /api/products/:id/reviews` | Public | List product reviews |
| `POST /api/products/:id/reviews` | Auth | Create or update product review |
| `GET /api/wishlist` | Auth | Get user wishlist |
| `POST /api/wishlist` | Auth | Add product to wishlist |
| `DELETE /api/wishlist/:productId` | Auth | Remove product from wishlist |
| `POST /api/orders` | Auth | Place order, validate & decrement stock, compute eco savings |
| `GET /api/orders/mine` | Auth | Get customer orders and personal impact summary |
| `GET /api/orders/:id` | Owner / Seller / Admin | Get single order details |
| `PATCH /api/orders/:id/status` | Seller / Admin | Update order status (`placed`, `shipped`, `delivered`, `cancelled`) |
| `GET /api/seller/products` | Seller / Admin | List seller's own products |
| `GET /api/seller/orders` | Seller / Admin | List orders containing seller's items |
| `GET /api/seller/stats` | Seller / Admin | Seller revenue, units sold, and sales series |
| `GET /api/admin/stats` | Admin | Platform KPIs, grade distribution, pending queues |
| `GET /api/admin/users` | Admin | List all users |
| `GET /api/admin/products` | Admin | List all products across all statuses |
| `PATCH /api/admin/products/:id/approve` | Admin | Approve or reject product |
| `PATCH /api/admin/users/:id` | Admin | Approve seller or update user role |
| `PATCH /api/admin/products/:id/override-score` | Admin | Override product EcoScore (0–100) |
| `POST /api/upload` | Seller / Admin | Upload product image (JPG/PNG/WEBP, max 2 MB) |

---

## Default Credentials (Seeded)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@ecobuy.com` | `Admin@123` |
| **Seller 1** | `seller1@ecobuy.com` | `Seller@123` |
| **Seller 2** | `seller2@ecobuy.com` | `Seller@123` |
| **Seller 3** | `seller3@ecobuy.com` | `Seller@123` |
| **Customer 1–5** | `customer1@ecobuy.com` .. `customer5@ecobuy.com` | `Customer@123` |

---

## Screenshots

- **Home & Impact Counters**: Hero banner with live platform CO2 saved, plastic avoided, category cards, and top-rated Grade A+ products.
- **Shop & Multi-Facet Filter Sidebar**: Debounced search, EcoGrade chips, EcoScore slider, certification checkboxes, and pagination.
- **Product Detail & "Why this EcoScore?"**: Interactive Recharts Bar & Radar chart, plain-language factor breakdown, reviews, and greener alternatives.
- **Dashboards & Compare**: Personal CO2 dashboard for customers, live EcoScore preview builder for sellers, moderation console for admins, and 3-product side-by-side comparison table.

