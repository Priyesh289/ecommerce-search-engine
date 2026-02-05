const Product = require('../models/Product');
const stringSimilarity = require('string-similarity');
const Fuse = require('fuse.js');

// Intent detection mapping (Hinglish support)
const INTENT_KEYWORDS = {
  cheap: ['sasta', 'cheap', 'budget', 'affordable', 'kam', 'low price'],
  latest: ['latest', 'new', 'naya', 'recent', 'newest'],
  best: ['best', 'top', 'accha', 'good', 'premium'],
  strong: ['strong', 'durable', 'mazboot', 'quality'],
};

// Ranking weights
const WEIGHTS = {
  textRelevance: 0.30,
  priceScore: 0.20,
  ratingScore: 0.20,
  popularityScore: 0.15,
  availabilityScore: 0.10,
  qualityScore: 0.05
};

class SearchService {
  constructor() {
    this.productsCache = null; // Cache for all products
    this.fuseInstance = null;  // Fuse.js instance
  }

  /**
   * Main search function
   */
  async search(query) {
    const normalizedQuery = this.normalizeQuery(query);
    const intent = this.detectIntent(normalizedQuery);

    // Get candidate products using Fuse.js
    const candidates = await this.getCandidates(normalizedQuery);

    if (candidates.length === 0) {
      return [];
    }

    // Rank products using string-similarity
    const rankedProducts = this.rankProducts(candidates, normalizedQuery, intent);

    // Return top 50 results
    return rankedProducts.slice(0, 50);
  }

  /**
   * Normalize query (handle typos, lowercase, etc.)
   */
  normalizeQuery(query) {
    let normalized = query.toLowerCase().trim();

    // Common typo corrections
    const typoMap = {
      'ifone': 'iphone',
      'samsng': 'samsung',
      'oneplus': 'one plus',
      'realme': 'realmi',
    };

    Object.keys(typoMap).forEach(typo => {
      normalized = normalized.replace(new RegExp(typo, 'gi'), typoMap[typo]);
    });

    return normalized;
  }

  /**
   * Detect user intent from query
   */
  detectIntent(query) {
    const intents = [];

    Object.keys(INTENT_KEYWORDS).forEach(intent => {
      INTENT_KEYWORDS[intent].forEach(keyword => {
        if (query.includes(keyword)) {
          intents.push(intent);
        }
      });
    });

    // Extract price if mentioned
    const priceMatch = query.match(/(\d+)\s*(k|rupees?|rs\.?)?/i);
    if (priceMatch) {
      const price = parseInt(priceMatch[1]);
      const multiplier = priceMatch[2]?.toLowerCase() === 'k' ? 1000 : 1;
      intents.push({ type: 'price', value: price * multiplier });
    }

    return intents;
  }

  /**
   * Initialize Fuse.js instance (called once, cached)
   */
  async initializeFuse() {
    if (!this.productsCache) {
      this.productsCache = await Product.find().lean();
      
      // Configure Fuse.js for fuzzy search
      this.fuseInstance = new Fuse(this.productsCache, {
        keys: [
          { name: 'title', weight: 0.5 },
          { name: 'description', weight: 0.3 },
          { name: 'metadata.brand', weight: 0.1 },
          { name: 'metadata.model', weight: 0.05 },
          { name: 'metadata.color', weight: 0.05 }
        ],
        threshold: 0.4,        // 0 = exact match, 1 = match anything
        includeScore: true,
        ignoreLocation: true,
        minMatchCharLength: 2,
        distance: 100
      });
    }
  }

  /**
   * Get candidate products using Fuse.js (ENHANCED with Fuse.js)
   */
  async getCandidates(query) {
    // Initialize Fuse.js if not already done
    await this.initializeFuse();

    // Use Fuse.js for fuzzy search
    const fuseResults = this.fuseInstance.search(query);

    // Return top 200 candidates for ranking
    return fuseResults.slice(0, 200).map(result => result.item);
  }

  /**
   * Rank products using multi-factor algorithm (USES string-similarity)
   */
  rankProducts(products, query, intents) {
    // Calculate max values for normalization
    const maxPrice = Math.max(...products.map(p => p.price));
    const maxSales = Math.max(...products.map(p => p.unitsSold || 0));

    const scoredProducts = products.map(product => {
      let score = 0;

      // 1. Text Relevance (30%) - USES string-similarity
      score += this.calculateTextRelevance(product, query) * WEIGHTS.textRelevance;

      // 2. Price Score (20%) - adjusted by intent
      score += this.calculatePriceScore(product, maxPrice, intents) * WEIGHTS.priceScore;

      // 3. Rating Score (20%)
      score += (product.rating / 5) * WEIGHTS.ratingScore;

      // 4. Popularity Score (15%)
      const popularity = maxSales > 0 ? (product.unitsSold || 0) / maxSales : 0;
      score += popularity * WEIGHTS.popularityScore;

      // 5. Availability Score (10%)
      const availability = product.stock > 0 ? 1 : 0.3;
      score += availability * WEIGHTS.availabilityScore;

      // 6. Quality Score (5%)
      const quality = this.calculateQualityScore(product);
      score += quality * WEIGHTS.qualityScore;

      // Apply intent boosting
      score = this.applyIntentBoosting(score, product, intents);

      return {
        ...product,
        relevanceScore: parseFloat(score.toFixed(4))
      };
    });

    // Sort by relevance score (descending)
    return scoredProducts.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  /**
   * Calculate text relevance score (USES string-similarity)
   */
  calculateTextRelevance(product, query) {
    const titleSimilarity = stringSimilarity.compareTwoStrings(
      query.toLowerCase(),
      product.title.toLowerCase()
    );

    const descSimilarity = stringSimilarity.compareTwoStrings(
      query.toLowerCase(),
      product.description.toLowerCase()
    );

    // Title matches are more important
    return (titleSimilarity * 0.7) + (descSimilarity * 0.3);
  }

  /**
   * Calculate price score (lower price = higher score for cheap intent)
   */
  calculatePriceScore(product, maxPrice, intents) {
    const isCheapIntent = intents.includes('cheap');
    const priceIntent = intents.find(i => i.type === 'price');

    if (isCheapIntent) {
      return 1 - (product.price / maxPrice);
    } else if (priceIntent) {
      const diff = Math.abs(product.price - priceIntent.value);
      const maxDiff = Math.max(product.price, priceIntent.value);
      return 1 - (diff / maxDiff);
    } else {
      const discount = (product.mrp - product.price) / product.mrp;
      return discount;
    }
  }

  /**
   * Calculate quality score
   */
  calculateQualityScore(product) {
    const returnPenalty = (product.returnRate || 0) / 100;
    const complaintPenalty = Math.min((product.customerComplaints || 0) / 100, 1);

    return 1 - (returnPenalty * 0.6 + complaintPenalty * 0.4);
  }

  /**
   * Apply intent-based boosting
   */
  applyIntentBoosting(score, product, intents) {
    let boostedScore = score;

    if (intents.includes('latest')) {
      const modelMatch = product.title.match(/\d+/);
      if (modelMatch) {
        const modelNumber = parseInt(modelMatch[0]);
        if (modelNumber >= 15) boostedScore *= 1.2;
      }
    }

    if (intents.includes('best')) {
      if (product.rating >= 4.5) boostedScore *= 1.15;
    }

    if (intents.includes('strong')) {
      if ((product.returnRate || 0) < 5) boostedScore *= 1.1;
    }

    return boostedScore;
  }
}

module.exports = new SearchService();
