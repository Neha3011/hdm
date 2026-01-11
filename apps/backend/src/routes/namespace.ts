import { Router } from 'express';
import { z } from 'zod';
import { hbaseClient } from '../hbase/client.js';
import { AppError } from '../middleware/errorHandler.js';

export const namespaceRouter = Router();

const createNamespaceSchema = z.object({
  name: z.string().min(1).regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, 'Invalid namespace name'),
  properties: z.record(z.string()).optional()
});

// List all namespaces
namespaceRouter.get('/', async (_req, res, next) => {
  try {
    const namespaces = await hbaseClient.listNamespaces();
    
    res.json({
      data: namespaces
    });
  } catch (error) {
    next(error);
  }
});

// Create namespace
namespaceRouter.post('/', async (req, res, next) => {
  try {
    const { name, properties } = createNamespaceSchema.parse(req.body);
    await hbaseClient.createNamespace(name, properties);
    
    res.status(201).json({
      data: { name, properties: properties || {} }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid namespace data', { errors: error.errors }));
    }
    next(error);
  }
});

// Drop namespace
namespaceRouter.delete('/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    await hbaseClient.dropNamespace(name);
    
    res.json({
      data: { deleted: true }
    });
  } catch (error) {
    next(error);
  }
});
