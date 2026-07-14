const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const { authenticate } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const challengeRoutes = require('./routes/challenge');
const resultRoutes = require('./routes/result');
const authRoutes = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/challenge', authenticate(['user', 'admin']), challengeRoutes);
app.use('/api/result', resultRoutes); // card/:cardId and history are public; evaluate is validated in-route

app.get('/', (req, res) => {
  res.json({ message: 'Proven API is running' });
});

// Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('\nMongoDB connection closed');
  process.exit(0);
});

// Verify required env vars on startup
const requiredEnv = ['MONGO_URI', 'JWT_SECRET'];
if (process.env.LLM_PROVIDER !== 'ollama') {
  requiredEnv.push('OPENROUTER_API_KEY');
}
const missing = requiredEnv.filter(key => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

// Connect MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => console.error('MongoDB connection error:', err));
