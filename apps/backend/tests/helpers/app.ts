import express from 'express';
import cors from 'cors';
import { connectionRouter } from '../../src/routes/connection.js';
import { namespaceRouter } from '../../src/routes/namespace.js';
import { tableRouter } from '../../src/routes/table.js';
import { dataRouter } from '../../src/routes/data.js';
import { snapshotRouter } from '../../src/routes/snapshot.js';
import { clusterRouter } from '../../src/routes/cluster.js';
import { regionRouter } from '../../src/routes/region.js';
import { errorHandler } from '../../src/middleware/errorHandler.js';

export function createTestApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Routes
  app.use('/api/connection', connectionRouter);
  app.use('/api/namespaces', namespaceRouter);
  app.use('/api/tables', tableRouter);
  app.use('/api/data', dataRouter);
  app.use('/api/snapshots', snapshotRouter);
  app.use('/api/cluster', clusterRouter);
  app.use('/api/regions', regionRouter);

  // Error handler
  app.use(errorHandler);

  return app;
}
