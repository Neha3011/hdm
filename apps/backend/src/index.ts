import express from 'express';
import cors from 'cors';
import { logger } from './utils/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { connectionRouter } from './routes/connection.js';
import { clusterRouter } from './routes/cluster.js';
import { namespaceRouter } from './routes/namespace.js';
import { tableRouter } from './routes/table.js';
import { dataRouter } from './routes/data.js';
import { snapshotRouter } from './routes/snapshot.js';
import { regionRouter } from './routes/region.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// Health check
app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/connections', connectionRouter);
app.use('/api/cluster', clusterRouter);
app.use('/api/namespaces', namespaceRouter);
app.use('/api/tables', tableRouter);
app.use('/api/data', dataRouter);
app.use('/api/snapshots', snapshotRouter);
app.use('/api/regions', regionRouter);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((_, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found'
    }
  });
});

app.listen(PORT, () => {
  logger.info(`🚀 HBase Desktop Manager API running on http://localhost:${PORT}`);
});

export default app;
