# E-Commerce Product Search Engine

A smart product search and ranking system for electronics e-commerce platform targeting Tier-2 and Tier-3 cities in India. Built with Node.js, Express, MongoDB, and advanced search algorithms.

## 🎯 Features

### Core Features (Must Have) ✅
- **3 REST APIs**: Store products, update metadata, and search with intelligent ranking
- **MongoDB Integration**: Persistent storage with Mongoose ODM
- **1000+ Products**: Auto-generated electronics catalog (phones, accessories)
- **Smart Ranking Algorithm**: Multi-factor scoring system with weighted ranking
- **Typo Handling**: Automatic correction of common misspellings (e.g., "Ifone" → "iPhone")
- **Hinglish Support**: Understands Indian English queries ("sasta", "accha", "mazboot")
- **Intent Detection**: Recognizes user intent (cheap, latest, best, strong)
- **Fast Performance**: <1000ms search latency with database indexing
- **Error Handling**: Graceful error management across all endpoints

### Bonus Features (Good to Have) ⭐
- **Advanced Fuzzy Search**: Powered by Fuse.js for superior typo tolerance
- **In-Memory Caching**: Optimized performance with cached product data

### Ranking Algorithm

The search engine uses a sophisticated **6-factor weighted scoring system**:

| Factor | Weight | Description |
|--------|--------|-------------|
| **Text Relevance** | 30% | String similarity between query and product title/description |
| **Price Score** | 20% | Intent-aware pricing (cheap intent → lower prices ranked higher) |
| **Rating Score** | 20% | Product ratings (0-5 stars) |
| **Popularity** | 15% | Based on units sold |
| **Availability** | 10% | Stock status (heavy penalty for out-of-stock) |
| **Quality** | 5% | Based on return rate and customer complaints |

**Intent Boosting:**
- `sasta/cheap/budget` → Prioritizes lower-priced products
- `latest/new/naya` → Boosts newer model numbers (e.g., iPhone 16 > iPhone 13)
- `best/top/accha` → Amplifies high-rated products (≥4.5 stars)
- `strong/durable/mazboot` → Rewards products with low return rates

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation OR MongoDB Atlas account)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd ecommerce-search
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the root directory:
```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/ecommerce
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce

# Server Configuration
PORT=8000
NODE_ENV=development
```

For **MongoDB Atlas** (Recommended):
- Visit https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string from "Connect" → "Connect your application"
- Replace `<username>`, `<password>`, and database name

4. **Start the server**
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

**On first run, the server will:**
- ✅ Connect to MongoDB
- ✅ Auto-generate 1000+ products (if database is empty)
- ✅ Create necessary indexes
- ✅ Start listening on http://localhost:8000

Expected output:
```
✅ MongoDB Connected: cluster.mongodb.net
📊 Database: ecommerce
📦 Database is empty. Generating products...
🔄 Starting product generation...
✅ Generated more than 1080 products
💾 Saved batch 1/11
...
✅ Successfully saved more than 1080 products to database
🚀 Server running on http://localhost:3000
```

## 📋 API Documentation

### Base URL
```
http://localhost:8000/api/v1
```

---

### 1. Store Product in Catalog

**Endpoint:** `POST /api/v1/product`

**Description:** Add a new product to the catalog

**Request Body:**
```json
{
  "title": "iPhone 17",
  "description": "6.3-inch 120Hz ProMotion OLED display with 3,000 nits peak brightness, powered by the A19 chip",
  "rating": 4.2,
  "stock": 1000,
  "price": 81999,
  "mrp": 82999,
  "currency": "Rupee"
}
```

**Response:**
```json
{
  "productId": 1081
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/v1/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "iPhone 17",
    "description": "Latest iPhone with A19 chip",
    "rating": 4.2,
    "stock": 1000,
    "price": 81999,
    "mrp": 82999
  }'
```

---

### 2. Update Product Metadata

**Endpoint:** `PUT /api/v1/product/meta-data`

**Description:** Add or update metadata attributes for a product

**Request Body:**
```json
{
  "productId": 1081,
  "Metadata": {
    "ram": "8GB",
    "screensize": "6.3 inches",
    "model": "iPhone 17",
    "storage": "128GB",
    "brightness": "3000 nits",
    "displayType": "OLED"
  }
}
```

**Response:**
```json
{
  "productId": 1081,
  "Metadata": {
    "ram": "8GB",
    "screensize": "6.3 inches",
    "model": "iPhone 17",
    "storage": "128GB",
    "brightness": "3000 nits",
    "displayType": "OLED"
  }
}
```

**cURL Example:**
```bash
curl -X PUT http://localhost:8000/api/v1/product/meta-data \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1081,
    "Metadata": {
      "ram": "8GB",
      "storage": "128GB"
    }
  }'
```

---

### 3. Search Products ⭐ (Main API)

**Endpoint:** `GET /api/v1/search/product?query=<search_query>`

**Description:** Search and rank products based on query with intelligent matching

**Query Parameters:**
- `query` (required): Search term

**Response:**
```json
{
  "data": [
    {
      "productId": 80,
      "title": "iPhone 13",
      "description": "iPhone 13 Black color with 64GB storage. High performance smartphone with advanced features.",
      "mrp": 62999,
      "Sellingprice": 35000,
      "Metadata": {
        "brand": "iPhone",
        "model": "13",
        "color": "Black",
        "storage": "64GB",
        "ram": "4GB"
      },
      "stock": 10,
      "rating": 4.3,
      "relevanceScore": 0.8542
    },
    {
      "productId": 102,
      "title": "iPhone 14",
      "description": "iPhone 14 White color with 128GB storage. High performance smartphone with advanced features.",
      "mrp": 72999,
      "Sellingprice": 52000,
      "Metadata": {
        "brand": "iPhone",
        "model": "14",
        "color": "White",
        "storage": "128GB",
        "ram": "6GB"
      },
      "stock": 45,
      "rating": 4.5,
      "relevanceScore": 0.8234
    }
  ],
  "count": 50,
  "latency": "245ms",
  "query": "sasta iPhone"
}
```

---

### Additional Helper Endpoints

#### Get All Products (with Pagination)
```
GET /api/v1/products?page=1&limit=50
```

#### Get Product by ID
```
GET /api/v1/product/:id
```

#### api Check
```
GET /
```

---

## 🔍 Sample Search Queries

Test the intelligent search and ranking system with these queries:

### Basic Searches
```bash
# Simple product search
http://localhost:8000/api/v1/search/product?query=iPhone

# Brand search
http://localhost:8000/api/v1/search/product?query=Samsung
```

### Hinglish Queries (Indian Context)
```bash
# "Cheap iPhone" in Hinglish
http://localhost:8000/api/v1/search/product?query=sasta%20wala%20iPhone

# "Good phone" in Hinglish
http://localhost:8000/api/v1/search/product?query=accha%20phone
```

### Typo Handling
```bash
# Misspelled "iPhone"
http://localhost:8000/api/v1/search/product?query=Ifone%2016

# Misspelled "Samsung"
http://localhost:8000/api/v1/search/product?query=samsng%20galaxy
```

### Intent-Based Searches
```bash
# Latest models (intent: newest)
http://localhost:8000/api/v1/search/product?query=latest%20iPhone

# Budget phones (intent: cheap)
http://localhost:8000/api/v1/search/product?query=budget%20phone%20under%2020000

# Best rated (intent: quality)
http://localhost:8000/api/v1/search/product?query=best%20Samsung%20phone

# Durable accessories (intent: quality)
http://localhost:8000/api/v1/search/product?query=iPhone%20cover%20strong
```

### Specific Attribute Searches
```bash
# Color preference
http://localhost:8000/api/v1/search/product?query=iPhone%2016%20red%20color

# Storage preference
http://localhost:8000/api/v1/search/product?query=iPhone%2016%20256GB

# Price-based
http://localhost:8000/api/v1/search/product?query=phone%2050k%20rupees
```

### Accessory Searches
```bash
# Phone accessories
http://localhost:8000/api/v1/search/product?query=iPhone%20charger

http://localhost:8000/api/v1/search/product?query=Samsung%20earphones

http://localhost:8000/api/v1/search/product?query=power%20bank
```

---

## 🧠 How the Ranking Algorithm Works

### Step 1: Query Understanding
```javascript
Input: "sasta wala Ifone 16"

1. Normalization: "sasta wala iphone 16"
   - Lowercase
   - Typo correction (Ifone → iPhone)

2. Intent Detection: ["cheap"]
   - "sasta" → cheap intent
   
3. Keyword Extraction: ["iphone", "16"]
```

### Step 2: Candidate Selection (Fuse.js)
```javascript
- Fuzzy search across title, description, brand, model
- Returns top 200 matching products
- Handles typos and partial matches
```

### Step 3: Multi-Factor Scoring
```javascript
For each product:
  score = 0
  
  // 1. Text Relevance (30%)
  titleSimilarity = compareTwoStrings(query, product.title)
  descSimilarity = compareTwoStrings(query, product.description)
  textScore = (titleSimilarity * 0.7) + (descSimilarity * 0.3)
  score += textScore * 0.30
  
  // 2. Price Score (20%)
  if (intent === "cheap"):
    priceScore = 1 - (product.price / maxPrice)  // Lower price = higher score
  else:
    priceScore = (product.mrp - product.price) / product.mrp  // Discount %
  score += priceScore * 0.20
  
  // 3. Rating Score (20%)
  score += (product.rating / 5) * 0.20
  
  // 4. Popularity Score (15%)
  score += (product.unitsSold / maxUnitsSold) * 0.15
  
  // 5. Availability Score (10%)
  availabilityScore = product.stock > 0 ? 1.0 : 0.3
  score += availabilityScore * 0.10
  
  // 6. Quality Score (5%)
  qualityScore = 1 - (returnRate * 0.6 + complaints * 0.4)
  score += qualityScore * 0.05
```

### Step 4: Intent Boosting
```javascript
if (intent === "cheap"):
  // Already handled in price score

if (intent === "latest"):
  if (modelNumber >= 15):
    score *= 1.20  // 20% boost for newer models

if (intent === "best"):
  if (rating >= 4.5):
    score *= 1.15  // 15% boost for high ratings

if (intent === "strong"):
  if (returnRate < 5%):
    score *= 1.10  // 10% boost for quality
```

### Step 5: Final Ranking
```javascript
- Sort products by final score (descending)
- Return top 50 results
```

---

## 📊 Performance Metrics

- **Average Search Latency**: 200-500ms
- **Database Size**: 1000+ products
- **Supported Queries**: Unlimited
- **Typo Tolerance**: High (via Fuse.js + string-similarity)
- **Concurrent Requests**: Handles multiple simultaneous searches

**Performance Optimization Techniques:**
- MongoDB indexes on frequently queried fields (title, price, rating)
- Fuse.js instance caching
- Efficient batch data insertion
- Lean queries (returns plain objects, not Mongoose documents)

---

## 🛠️ Project Structure
```
ecommerce-search/
├── src/
│   ├── index.js                 # Express server & startup logic
│   ├── config/
│   │   └── database.js          # MongoDB connection configuration
│   ├── models/
│   │   └── Product.js           # Mongoose schema with indexes
│   ├── routes/
│   │   └── productRoutes.js     # API route definitions
│   ├── controllers/
│   │   └── productController.js # Request handlers & business logic
│   ├── services/
│   │   └── searchService.js     # ⭐ Core ranking algorithm
│   └── utils/
│       └── dataGenerator.js     # Auto-generate 1000+ products
├── .env                         # Environment variables (not in repo)
├── .env.example                 # Environment template
├── .gitignore                   # Git ignore rules
├── package.json                 # Dependencies & scripts
└── README.md                    # This file
```

---

## 🧪 Testing

### Using Browser
Simply open these URLs:
```
http://localhost:8000/
http://localhost:8000/api/v1/search/product?query=iPhone
http://localhost:8000/api/v1/search/product?query=sasta%20phone
```

### Using Postman

**Import these requests:**

1. **GET Health Check**
   - URL: `http://localhost:8000/health`

2. **GET Search Products**
   - URL: `http://localhost:8000/api/v1/search/product?query=iPhone`

3. **POST Create Product**
   - URL: `http://localhost:8000/api/v1/product`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
```json
   {
     "title": "Test Phone",
     "description": "A test product",
     "rating": 4.5,
     "stock": 100,
     "price": 25000,
     "mrp": 30000
   }
```

4. **PUT Update Metadata**
   - URL: `http://localhost:8000/api/v1/product/meta-data`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
```json
   {
     "productId": 1,
     "Metadata": {
       "ram": "8GB",
       "storage": "128GB"
     }
   }
```

### Using cURL
```bash
# Health check
curl http://localhost:8000/health

# Search
curl "http://localhost:8000/api/v1/search/product?query=iPhone"

# Create product
curl -X POST http://localhost:8000/api/v1/product \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Phone","description":"Test","rating":4.0,"stock":10,"price":20000,"mrp":25000}'

# Update metadata
curl -X PUT http://localhost:8000/api/v1/product/meta-data \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"Metadata":{"ram":"8GB"}}'
```

---

## 📝 Technical Decisions & Rationale

### Why MongoDB?
- **Flexible Schema**: Different product types (phones, accessories) have different attributes
- **Fast Text Search**: Built-in text indexes for quick searches
- **Scalability**: Easy to scale horizontally for large catalogs
- **JSON-like Documents**: Natural fit for JavaScript/Node.js

### Why Multi-Factor Ranking?
- **Mimics Real E-Commerce**: Platforms like Amazon use similar algorithms
- **Balances Multiple Preferences**: Users care about price, quality, availability simultaneously
- **Adaptable to Intent**: Same product ranked differently based on what user wants
- **Tier 2/3 City Focus**: Price-conscious users benefit from intent-aware ranking

### Why Fuse.js + string-similarity?
- **Fuse.js**: Excellent for finding candidates (fuzzy matching, typo tolerance)
- **string-similarity**: Precise scoring for ranking (accurate relevance calculation)
- **Best of Both**: Fast candidate selection + accurate ranking

### Why Auto-Generated Data?
- **Speed**: Scraping real data takes time and may fail
- **Consistency**: Controlled test data ensures reliable testing
- **Completeness**: All necessary attributes (sales, returns) available
- **Assignment Friendly**: PDF explicitly allows synthetic data

---

## 🔮 Future Enhancements

### Implemented ✅
- [x] Smart ranking algorithm
- [x] Typo handling
- [x] Hinglish support
- [x] Intent detection
- [x] Fuzzy search (Fuse.js)
- [x] In-memory caching

### Potential Additions 📋
- [ ] **Web Scraping**: Integrate real product data from Flipkart/Amazon
- [ ] **LLM Integration**: Use Claude/GPT API to enrich product descriptions
- [ ] **Advanced Filters**: Price range sliders, brand checkboxes, rating filters
- [ ] **Autocomplete**: Search suggestions as user types
- [ ] **Pagination**: Large result sets with page navigation
- [ ] **Redis Caching**: Cache popular queries for instant responses
- [ ] **Analytics**: Track popular searches, click-through rates
- [ ] **Unit Tests**: Jest/Mocha test coverage
- [ ] **API Documentation**: Swagger/OpenAPI integration
- [ ] **User Preferences**: Personalized ranking based on history

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to MongoDB"
**Cause:** Invalid connection string or network access restricted

**Solution:**
1. Check `MONGODB_URI` in `.env` file
2. For MongoDB Atlas:
   - Go to "Network Access" → Add your IP address
   - Verify username/password in connection string
   - Ensure database name is correct
3. For local MongoDB:
   - Ensure MongoDB service is running: `mongod`
   - Default URI: `mongodb://localhost:27017/ecommerce`

---

### Issue: "Port 8000 already in use"
**Cause:** Another application is using port 8000

**Solution:**
Change the port in `.env`:
```env
PORT=8001
```

Or kill the process using port 8000:
```bash
# On macOS/Linux
lsof -ti:8000 | xargs kill -9

# On Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

---

### Issue: "Module not found"
**Cause:** Dependencies not installed

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

---

### Issue: Products not generating
**Cause:** Database already has products or connection issues

**Solution:**
1. Check server logs for errors
2. Manually clear database:
```javascript
// In MongoDB shell or Compass
use ecommerce
db.products.drop()
```
3. Restart server - products will regenerate

---

### Issue: Search returns no results
**Cause:** Query too specific or database empty

**Solution:**
1. Check database has products: `GET /api/v1/products`
2. Try broader query: `query=phone` instead of `query=specific model xyz`
3. Check server logs for errors

---

### Issue: Slow search performance (>1000ms)
**Cause:** Database not indexed or too many products

**Solution:**
1. Verify indexes exist (automatically created on startup)
2. Reduce candidate pool in Fuse.js (line 83 in searchService.js):
```javascript
return fuseResults.slice(0, 100).map(result => result.item); // Reduced from 200
```

---

## 📚 Dependencies

### Production Dependencies
- **express** (^4.18.2): Web framework
- **mongoose** (^8.0.0): MongoDB ODM
- **cors** (^2.8.5): Cross-origin resource sharing
- **body-parser** (^1.20.2): Request body parsing
- **dotenv** (^16.3.1): Environment variable management
- **string-similarity** (^4.0.4): Text similarity calculation
- **fuse.js** (^7.0.0): Fuzzy search library

### Development Dependencies
- **nodemon** (^3.0.1): Auto-restart server on file changes

---

## 👨‍💻 Development

### Running in Development Mode
```bash
npm run dev
```
- Auto-reloads on file changes
- Detailed error messages
- Stack traces included in API errors

### Running in Production Mode
```bash
npm start
```
- No auto-reload
- Minimal logging
- Production-optimized

### Code Quality
- **Clean Code**: Modular, well-documented functions
- **Error Handling**: Try-catch blocks on all async operations
- **Logging**: Request/response logging with latency tracking
- **RESTful Design**: Standard HTTP methods and status codes
- **Comments**: Complex logic explained inline

---

## 📄 License

MIT License - Feel free to use for learning and projects

---

## 👤 Author

**Assignment**: E-Commerce Search Engine for Tier 2/3 Cities  
**Technologies**: Node.js, Express, MongoDB, Fuse.js, String-Similarity  
**Focus**: Smart ranking algorithm with intent detection

---

## 🎓 Key Learnings

1. **Multi-Factor Ranking**: Balancing multiple signals for relevance
2. **Intent Detection**: Understanding user needs from natural language
3. **Fuzzy Search**: Handling typos and variations in user input
4. **Database Optimization**: Using indexes for fast queries
5. **Indian Context**: Supporting Hinglish and local shopping behaviors

---

## 🙏 Acknowledgments

- Assignment designed to simulate real-world e-commerce search challenges
- Inspired by search algorithms used by Flipkart, Amazon, and other platforms
- Built with focus on Indian market (Tier 2/3 cities, Hinglish support)

---

**Built with ❤️ for the E-Commerce Search Engine Assignment**

For questions or issues, please check the Troubleshooting section or review the code comments.
