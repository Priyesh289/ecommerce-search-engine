const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// 1. Store Product in Catalog
router.post('/product', productController.createProduct);

// 2. Update Metadata for the Product
router.put('/product/meta-data', productController.updateMetadata);

// 3. Search Products
router.get('/search/product', productController.searchProducts);



// Additional routes
//getAll Dat
router.get('/products', productController.getAllProducts);

//get Data By ProductId
router.get('/product/:id', productController.getProductById);

module.exports = router;