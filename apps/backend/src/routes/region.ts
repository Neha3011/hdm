import { Router } from 'express';
import { z } from 'zod';
import { hbaseClient } from '../hbase/client.js';
import { AppError } from '../middleware/errorHandler.js';

export const regionRouter = Router();

const splitRegionSchema = z.object({
  splitPoint: z.string().optional()
});

// Get regions for a table
regionRouter.get('/table/:tableName', async (req, res, next) => {
  try {
    const { tableName } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${tableName}` : `${namespace}:${tableName}`;
    
    const regions = await hbaseClient.getRegions(fullName);
    
    res.json({
      data: regions
    });
  } catch (error) {
    next(error);
  }
});

// Split region
regionRouter.post('/:regionId/split', async (req, res, next) => {
  try {
    const { regionId } = req.params;
    const { splitPoint } = splitRegionSchema.parse(req.body);
    
    await hbaseClient.splitRegion(regionId, splitPoint);
    
    res.json({
      data: { regionId, split: true }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid split data', { errors: error.errors }));
    }
    next(error);
  }
});
