const Product = require('../models/Product');
const searchService = require('../services/searchService');

// 1. POST /api/v1/product - Store Product in Catalog
exports.createProduct = async (req, res) => {
  try {
    const { title, description, rating, stock, price, mrp, currency, metadata } = req.body;

    // Validation
    if (!title || !description || rating === undefined || stock === undefined || !price || !mrp) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['title', 'description', 'rating', 'stock', 'price', 'mrp']
      });
    }

    // Get the next productId
    const lastProduct = await Product.findOne().sort({ productId: -1 });
    const productId = lastProduct ? lastProduct.productId + 1 : 1;

    // Create product
    const product = await Product.create({
      productId,
      title,
      description,
      rating,
      stock,
      price,
      mrp,
      currency: currency || 'Rupee',
      metadata: metadata || {},
      // Default values for ranking factors
      unitsSold: 0,
      returnRate: 0,
      customerComplaints: 0
    });

    res.status(201).json({ productId: product.productId });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: error.message });
  }
};

// 2. PUT /api/v1/product/meta-data - Update Metadata
exports.updateMetadata = async (req, res) => {
  try {
    const { productId, Metadata } = req.body;

    if (!productId || !Metadata) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['productId', 'Metadata']
      });
    }

    const product = await Product.findOne({ productId });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Update metadata
    product.metadata = { ...product.metadata, ...Metadata };
    await product.save();

    res.json({
      productId: product.productId,
      Metadata: product.metadata
    });
  } catch (error) {
    console.error('Error updating metadata:', error);
    res.status(500).json({ error: error.message });
  }
};

// 3. GET /api/v1/search/product - Search Products
exports.searchProducts = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const startTime = Date.now();

    // Use search service to get ranked results
    const results = await searchService.search(query);

    const latency = Date.now() - startTime;
    console.log(`🔍 Search "${query}" - ${results.length} results - ${latency}ms`);

    // Format response according to assignment specs
    const formattedResults = results.map(product => ({
      productId: product.productId,
      title: product.title,
      description: product.description,
      mrp: product.mrp,
      Sellingprice: product.price,
      Metadata: product.metadata,
      stock: product.stock,
      rating: product.rating,
      relevanceScore: product.relevanceScore // Include for debugging
    }));

    res.json({ 
      data: formattedResults,
      count: formattedResults.length,
      latency: `${latency}ms`,
      query
    });
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ error: error.message });
  }
};

// Additional helper endpoints
exports.getAllProducts = async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const skip = (page - 1) * limit;

    const products = await Product.find()
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ productId: 1 });

    const total = await Product.countDocuments();

    res.json({
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ productId: parseInt(req.params.id) });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: error.message });
  }
};