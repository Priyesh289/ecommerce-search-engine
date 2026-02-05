const Product = require('../models/Product');

// Product data templates
const BRANDS = {
  phones: ['iPhone', 'Samsung', 'OnePlus', 'Realme', 'Xiaomi', 'Vivo', 'Oppo', 'Motorola'],
  accessories: ['Generic', 'Portronics', 'Boat', 'JBL', 'Sony']
};

const PHONE_MODELS = {
  'iPhone': ['13', '14', '15', '16', '17'],
  'Samsung': ['S21', 'S22', 'S23', 'S24', 'A54', 'M34'],
  'OnePlus': ['9', '10', '11', '12', 'Nord'],
  'Realme': ['9', '10', '11', '12', 'Narzo 50'],
  'Xiaomi': ['11', '12', '13', '14', 'Redmi Note 12'],
  'Vivo': ['V27', 'V29', 'Y27', 'Y56'],
  'Oppo': ['A78', 'F23', 'Reno 10'],
  'Motorola': ['G84', 'Edge 40']
};

const COLORS = ['Black', 'White', 'Blue', 'Red', 'Green', 'Purple', 'Gold', 'Silver', 'Gray'];
const STORAGE = ['64GB', '128GB', '256GB', '512GB', '1TB'];
const RAM = ['4GB', '6GB', '8GB', '12GB', '16GB'];

const ACCESSORIES = [
  'Cover', 'Case', 'Screen Guard', 'Tempered Glass', 
  'Charger', 'Fast Charger', 'Wireless Charger',
  'Cable', 'USB Cable', 'Type-C Cable',
  'Earphones', 'Headphones', 'Wireless Earbuds',
  'Power Bank', 'Car Charger', 'Phone Holder'
];

class DataGenerator {
  /**
   * Generate all products (phones + accessories)
   */
  async generateAllProducts() {
    console.log('Starting product generation...');

    const products = [];
    let productId = 1;

    // Generate phones (600 products)
    for (const brand of BRANDS.phones) {
      const models = PHONE_MODELS[brand];
      
      for (const model of models) {
        for (const color of COLORS) {
          for (const storage of STORAGE.slice(0, 3)) { // Limit storage variants
            const product = this.generatePhone(productId++, brand, model, color, storage);
            products.push(product);
          }
        }
      }
    }

    // Generate accessories (500 products)
    for (const brand of BRANDS.phones) {
      for (const accessory of ACCESSORIES) {
        for (let i = 0; i < 4; i++) { // 4 variants each
          const product = this.generateAccessory(productId++, brand, accessory);
          products.push(product);
        }
      }
    }

    console.log(`Generated ${products.length} products`);
    return products;
  }

  /**
   * Generate a phone product
   */
  generatePhone(id, brand, model, color, storage) {
    const basePrice = this.getBasePrice(brand);
    const storageMultiplier = this.getStorageMultiplier(storage);
    
    const mrp = Math.round(basePrice * storageMultiplier);
    const price = Math.round(mrp * (0.7 + Math.random() * 0.2)); // 70-90% of MRP

    return {
      productId: id,
      title: `${brand} ${model}`,
      description: `${brand} ${model} ${color} color with ${storage} storage. High performance smartphone with advanced features.`,
      price,
      mrp,
      currency: 'Rupee',
      rating: parseFloat((3.5 + Math.random() * 1.5).toFixed(1)), // 3.5 to 5.0
      stock: Math.floor(Math.random() * 150),
      unitsSold: Math.floor(Math.random() * 5000),
      returnRate: parseFloat((Math.random() * 10).toFixed(1)), // 0-10%
      customerComplaints: Math.floor(Math.random() * 20),
      metadata: {
        brand,
        model,
        color,
        storage,
        ram: RAM[Math.floor(Math.random() * RAM.length)],
        screenSize: this.getScreenSize(),
        displayType: ['AMOLED', 'LCD', 'OLED'][Math.floor(Math.random() * 3)],
        brightness: `${300 + Math.floor(Math.random() * 700)} nits`,
        category: 'smartphone'
      }
    };
  }
  /**
   * Generate an accessory product
   */
  generateAccessory(id, brand, accessory) {
    const basePrice = this.getAccessoryPrice(accessory);
    const mrp = Math.round(basePrice * (1 + Math.random() * 0.5));
    const price = Math.round(mrp * (0.6 + Math.random() * 0.3));

    return {
      productId: id,
      title: `${brand} ${accessory}`,
      description: `High quality ${accessory} for ${brand} phones. Durable and reliable accessory.`,
      price,
      mrp,
      currency: 'Rupee',
      rating: parseFloat((3.0 + Math.random() * 2).toFixed(1)),
      stock: Math.floor(Math.random() * 500),
      unitsSold: Math.floor(Math.random() * 10000),
      returnRate: parseFloat((Math.random() * 15).toFixed(1)),
      customerComplaints: Math.floor(Math.random() * 30),
      metadata: {
        brand,
        compatibleWith: brand,
        category: 'accessory',
        type: accessory.toLowerCase().replace(' ', '_')
      }
    };
  }

  /**
   * Get base price for phone brand
   */
  getBasePrice(brand) {
    const prices = {
      'iPhone': 60000,
      'Samsung': 40000,
      'OnePlus': 35000,
      'Realme': 20000,
      'Xiaomi': 18000,
      'Vivo': 22000,
      'Oppo': 24000,
      'Motorola': 18000
    };
    return prices[brand] || 20000;
  }

  /**
   * Get storage multiplier
   */
  getStorageMultiplier(storage) {
    const multipliers = {
      '64GB': 1.0,
      '128GB': 1.15,
      '256GB': 1.35,
      '512GB': 1.6,
      '1TB': 2.0
    };
    return multipliers[storage] || 1.0;
  }

  /**
   * Get random screen size
   */
  getScreenSize() {
    const sizes = ['5.5', '6.0', '6.1', '6.3', '6.5', '6.7'];
    return `${sizes[Math.floor(Math.random() * sizes.length)]} inches`;
  }

  /**
   * Get base price for accessories
   */
  getAccessoryPrice(accessory) {
    if (accessory.includes('Charger')) return 800;
    if (accessory.includes('Cable')) return 300;
    if (accessory.includes('Earphones') || accessory.includes('Headphones')) return 1500;
    if (accessory.includes('Power Bank')) return 1200;
    if (accessory.includes('Cover') || accessory.includes('Case')) return 400;
    if (accessory.includes('Glass') || accessory.includes('Guard')) return 250;
    return 500;
  }

  /**
   * Save products to database
   */
  async saveToDatabase(products) {
    try {
      // Clear existing products (optional)
      // await Product.deleteMany({});

      // Insert in batches to avoid memory issues
      const batchSize = 100;
      for (let i = 0; i < products.length; i += batchSize) {
        const batch = products.slice(i, i + batchSize);
        await Product.insertMany(batch, { ordered: false });
        console.log(`Saved batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(products.length / batchSize)}`);
      }

      console.log(`Successfully saved ${products.length} products to database`);
    } catch (error) {
      console.error('Error saving products:', error.message);
      throw error;
    }
  }

  /**
   * Initialize database with products if empty
   */
  async initializeDatabase() {
    try {
      const count = await Product.countDocuments();

      if (count > 0) {
        console.log(`Database already has ${count} products. Skipping generation.`);
        return count;
      }

      console.log('Database is empty. Generating products...');
      const products = await this.generateAllProducts();
      await this.saveToDatabase(products);
      
      return products.length;
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }
}

module.exports = new DataGenerator();