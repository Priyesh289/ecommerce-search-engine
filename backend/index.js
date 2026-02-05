require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./src/config/database');
const productRoutes = require('./src/routes/productRoutes');
const logger = require('./src/middleware/logger');
const notFound = require('./src/middleware/notFound');
const errorHandler = require('./src/middleware/errorHandler');


const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Request logging middleware
app.use(logger);

// Routes
app.use('/api/v1', productRoutes);

// check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'E-commerce search service is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);


// Start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Initialize database with products if empty
    const dataGenerator = require('./src/utils/dataGenerator');
    await dataGenerator.initializeDatabase();

    // Start Express server
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Search API: http://localhost:${PORT}/api/v1/search/product?query=iPhone`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;