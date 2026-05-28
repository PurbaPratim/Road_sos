import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import servicesRouter from './routes/services';
import sosRouter from './routes/sos';
import { errorHandler, notFound } from './middleware/errorHandler';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

// Security
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Routes
app.use('/api/services', servicesRouter);
app.use('/api/sos', sosRouter);

// Error handling
app.use(notFound);
app.use(errorHandler);

// MongoDB connection
async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      console.log('MongoDB connected');
    } catch (e) {
      console.warn('MongoDB connection failed — running without DB:', (e as Error).message);
    }
  } else {
    console.warn('No MONGODB_URI set — running without database');
  }

  app.listen(PORT, () => {
    console.log(`RoadSoS API running on port ${PORT}`);
  });
}

start();
