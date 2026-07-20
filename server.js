const express      = require('express');
const cors         = require('cors');
const dotenv       = require('dotenv');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB    = require('./config/db');
const leaveRoutes  = require('./routes/leaveRoutes');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables from .env
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────

// Enable CORS for all origins (restrict in production via CORS options)
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));

// Parse incoming JSON bodies
app.use(express.json());

// Sanitize user input to prevent NoSQL injection attacks
// Strips keys containing '$' or '.' from req.body, req.query, req.params
app.use(mongoSanitize());

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/leaves', leaveRoutes);

// Health check endpoint
app.get('/', (req, res) => res.json({ message: 'College ERP Leave Management API is running' }));

// 404 handler for unmatched routes
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Centralized Error Handler (must be last) ───────────────────────────────
app.use(errorHandler);

// ── Start Server ───────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`));
