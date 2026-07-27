// Express application initialization
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const {FRONTEND_URL, NODE_ENV, PORT} = require('./config');
const errorHandler = require('./middleware/errorMiddleware');
const router = require('./routes');
const {authLimiter} = require('./middleware/rateLimiterMiddleware');
const connectDB = require('./connections/database');
const logger = require('./utils/logger');

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS configuration
const allowedOrigins = FRONTEND_URL === '*' ? '*' : FRONTEND_URL.split(',');
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  }),
);

// Body parsers
app.use(express.json({limit: '10mb'}));
app.use(express.urlencoded({extended: true}));

// Request logging
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));

// Apply rate limiter to auth endpoints
app.use('/api/v1/auth', authLimiter);

// API Routes
app.use('/api', router); // Since routes/index.js mounts /v1 on v1Router, this routes /api/v1/...

// Health check endpoint at root
app.get('/', (req, res) => {
  res.status(200).json({success: true, message: 'LMS Platform Backend is running.'});
});

// Catch 404 and forward to error handler
app.use((req, res, next) => {
  res.status(404).json({success: false, message: 'API Route not found'});
});

// Centralized error handler (must be last)
app.use(errorHandler);

// Start server after DB connection
const startServer = async () => {
  // Connect to database
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`Server running in ${NODE_ENV} mode on port ${PORT}`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled Rejection: ${err && err.message ? err.message : err}`);
    server.close(() => process.exit(1));
  });
};

startServer();

module.exports = app;
