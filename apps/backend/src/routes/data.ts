import { Router } from 'express';
import { z } from 'zod';
import { hbaseClient } from '../hbase/client.js';
import { AppError } from '../middleware/errorHandler.js';

export const dataRouter = Router();

const scanSchema = z.object({
  startRow: z.string().optional(),
  stopRow: z.string().optional(),
  limit: z.number().int().positive().max(10000).default(100),
  cursor: z.string().optional(),
  columns: z.array(z.string()).optional(),
  reversed: z.boolean().optional()
});

const putSchema = z.object({
  rowKey: z.string().min(1),
  cells: z.array(z.object({
    family: z.string().min(1),
    qualifier: z.string().min(1),
    value: z.string()
  })).min(1)
});

// Scan table
dataRouter.get('/:tableName/scan', async (req, res, next) => {
  try {
    const { tableName } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${tableName}` : `${namespace}:${tableName}`;
    
    const params = scanSchema.parse({
      startRow: req.query.startRow,
      stopRow: req.query.stopRow,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      cursor: req.query.cursor,
      columns: req.query.columns ? (req.query.columns as string).split(',') : undefined,
      reversed: req.query.reversed === 'true'
    });
    
    const result = await hbaseClient.scan({
      tableName: fullName,
      ...params
    });
    
    res.json({
      data: result.rows,
      meta: {
        cursor: result.cursor,
        hasMore: result.hasMore,
        scannedCount: result.scannedCount
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid scan parameters', { errors: error.errors }));
    }
    next(error);
  }
});

// Get single row
dataRouter.get('/:tableName/rows/:rowKey', async (req, res, next) => {
  try {
    const { tableName, rowKey } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${tableName}` : `${namespace}:${tableName}`;
    
    const row = await hbaseClient.get(fullName, decodeURIComponent(rowKey));
    
    if (!row) {
      return next(new AppError(404, 'ROW_NOT_FOUND', `Row '${rowKey}' not found`));
    }
    
    res.json({
      data: row
    });
  } catch (error) {
    next(error);
  }
});

// Put row
dataRouter.post('/:tableName/rows', async (req, res, next) => {
  try {
    const { tableName } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${tableName}` : `${namespace}:${tableName}`;
    
    const { rowKey, cells } = putSchema.parse(req.body);
    await hbaseClient.put(fullName, rowKey, cells);
    
    res.status(201).json({
      data: { rowKey, cellCount: cells.length, created: true }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid put data', { errors: error.errors }));
    }
    next(error);
  }
});

// Update row (same as put)
dataRouter.put('/:tableName/rows/:rowKey', async (req, res, next) => {
  try {
    const { tableName, rowKey } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${tableName}` : `${namespace}:${tableName}`;
    
    const { cells } = z.object({
      cells: z.array(z.object({
        family: z.string().min(1),
        qualifier: z.string().min(1),
        value: z.string()
      })).min(1)
    }).parse(req.body);
    
    await hbaseClient.put(fullName, decodeURIComponent(rowKey), cells);
    
    res.json({
      data: { rowKey, cellCount: cells.length, updated: true }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid update data', { errors: error.errors }));
    }
    next(error);
  }
});

// Delete row
dataRouter.delete('/:tableName/rows/:rowKey', async (req, res, next) => {
  try {
    const { tableName, rowKey } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${tableName}` : `${namespace}:${tableName}`;
    
    await hbaseClient.deleteRow(fullName, decodeURIComponent(rowKey));
    
    res.json({
      data: { rowKey, deleted: true }
    });
  } catch (error) {
    next(error);
  }
});
