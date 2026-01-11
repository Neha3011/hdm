import { Router } from 'express';
import { z } from 'zod';
import { hbaseClient } from '../hbase/client.js';
import { AppError } from '../middleware/errorHandler.js';

export const snapshotRouter = Router();

const createSnapshotSchema = z.object({
  name: z.string().min(1).regex(/^[a-zA-Z_][a-zA-Z0-9_-]*$/, 'Invalid snapshot name'),
  table: z.string().min(1)
});

const cloneSnapshotSchema = z.object({
  targetTable: z.string().min(1).regex(/^[a-zA-Z_][a-zA-Z0-9_:]*$/, 'Invalid table name')
});

// List all snapshots
snapshotRouter.get('/', async (_req, res, next) => {
  try {
    const snapshots = await hbaseClient.listSnapshots();
    
    res.json({
      data: snapshots
    });
  } catch (error) {
    next(error);
  }
});

// Create snapshot
snapshotRouter.post('/', async (req, res, next) => {
  try {
    const { name, table } = createSnapshotSchema.parse(req.body);
    await hbaseClient.createSnapshot(name, table);
    
    res.status(201).json({
      data: { name, table, created: true }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid snapshot data', { errors: error.errors }));
    }
    next(error);
  }
});

// Restore snapshot
snapshotRouter.post('/:name/restore', async (req, res, next) => {
  try {
    const { name } = req.params;
    await hbaseClient.restoreSnapshot(name);
    
    res.json({
      data: { name, restored: true }
    });
  } catch (error) {
    next(error);
  }
});

// Clone snapshot
snapshotRouter.post('/:name/clone', async (req, res, next) => {
  try {
    const { name } = req.params;
    const { targetTable } = cloneSnapshotSchema.parse(req.body);
    
    await hbaseClient.cloneSnapshot(name, targetTable);
    
    res.json({
      data: { snapshotName: name, targetTable, cloned: true }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid clone data', { errors: error.errors }));
    }
    next(error);
  }
});

// Delete snapshot
snapshotRouter.delete('/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    await hbaseClient.deleteSnapshot(name);
    
    res.json({
      data: { deleted: true }
    });
  } catch (error) {
    next(error);
  }
});
