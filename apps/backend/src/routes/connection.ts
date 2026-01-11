import { Router } from 'express';
import { z } from 'zod';
import { hbaseClient } from '../hbase/client.js';
import { AppError } from '../middleware/errorHandler.js';
import type { HBaseConnectionConfig } from '@hdm/shared';

export const connectionRouter = Router();

const connectionSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  host: z.string().min(1),
  port: z.number().int().positive(),
  protocol: z.enum(['thrift', 'rest']).default('thrift'),
  zookeeperQuorum: z.string().optional(),
  zookeeperPort: z.number().int().positive().optional()
});

// Test connection
connectionRouter.post('/test', async (req, res, next) => {
  try {
    const config = connectionSchema.parse(req.body) as HBaseConnectionConfig;
    const result = await hbaseClient.testConnection(config);
    
    res.json({
      data: result
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid connection configuration', { errors: error.errors }));
    }
    next(error);
  }
});

// Connect
connectionRouter.post('/connect', async (req, res, next) => {
  try {
    const config = connectionSchema.parse(req.body) as HBaseConnectionConfig;
    await hbaseClient.connect(config);
    
    res.json({
      data: { connected: true }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid connection configuration', { errors: error.errors }));
    }
    next(error);
  }
});

// Disconnect
connectionRouter.post('/disconnect', async (_req, res, next) => {
  try {
    await hbaseClient.disconnect();
    
    res.json({
      data: { connected: false }
    });
  } catch (error) {
    next(error);
  }
});

// Get connection status
connectionRouter.get('/status', (_req, res) => {
  res.json({
    data: {
      connected: hbaseClient.isConnected()
    }
  });
});
