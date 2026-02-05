const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productId: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    index: true  // For faster searches
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  mrp: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'Rupee'
  },
  rating: {
    type: Number,
    required: true,
    min: 0,
    max: 5
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  // Additional ranking factors
  unitsSold: {
    type: Number,
    default: 0,
    min: 0
  },
  returnRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100  // Percentage
  },
  customerComplaints: {
    type: Number,
    default: 0,
    min: 0
  },
  // Product metadata (flexible object for different product types)
  metadata: {
    brand: String,
    model: String,
    color: String,
    ram: String,
    storage: String,
    screenSize: String,
    brightness: String,
    displayType: String,
    soundOutput: String,
    // Add more as needed
    type: Object
  }
}, {
  timestamps: true  // Adds createdAt and updatedAt
});

// Create text index for search
productSchema.index({ title: 'text', description: 'text' });

// Create compound index for common queries
productSchema.index({ price: 1, rating: -1, stock: -1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;