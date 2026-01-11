import { Router } from 'express';
import { z } from 'zod';
import { hbaseClient } from '../hbase/client.js';
import { AppError } from '../middleware/errorHandler.js';

export const tableRouter = Router();

const columnFamilySchema = z.object({
  name: z.string().min(1),
  maxVersions: z.number().int().positive().optional(),
  minVersions: z.number().int().min(0).optional(),
  ttl: z.number().int().optional(),
  blockSize: z.number().int().positive().optional(),
  compression: z.enum(['NONE', 'GZ', 'LZO', 'LZ4', 'SNAPPY', 'ZSTD']).optional(),
  bloomFilter: z.enum(['NONE', 'ROW', 'ROWCOL']).optional(),
  inMemory: z.boolean().optional(),
  blockCacheEnabled: z.boolean().optional()
});

const createTableSchema = z.object({
  name: z.string().min(1).regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, 'Invalid table name'),
  namespace: z.string().default('default'),
  columnFamilies: z.array(columnFamilySchema).min(1),
  splitKeys: z.array(z.string()).optional()
});

// List all tables
tableRouter.get('/', async (req, res, next) => {
  try {
    const namespace = req.query.namespace as string | undefined;
    const tables = await hbaseClient.listTables(namespace);
    
    res.json({
      data: tables
    });
  } catch (error) {
    next(error);
  }
});

// Get table details
tableRouter.get('/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    const table = await hbaseClient.describeTable(fullName);
    
    res.json({
      data: table
    });
  } catch (error) {
    next(error);
  }
});

// Create table
tableRouter.post('/', async (req, res, next) => {
  try {
    const { name, namespace, columnFamilies } = createTableSchema.parse(req.body);
    await hbaseClient.createTable(name, namespace, columnFamilies);
    
    res.status(201).json({
      data: { name, namespace, created: true }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid table data', { errors: error.errors }));
    }
    next(error);
  }
});

// Enable table
tableRouter.put('/:name/enable', async (req, res, next) => {
  try {
    const { name } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    await hbaseClient.enableTable(fullName);
    
    res.json({
      data: { enabled: true }
    });
  } catch (error) {
    next(error);
  }
});

// Disable table
tableRouter.put('/:name/disable', async (req, res, next) => {
  try {
    const { name } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    await hbaseClient.disableTable(fullName);
    
    res.json({
      data: { disabled: true }
    });
  } catch (error) {
    next(error);
  }
});

// Drop table
tableRouter.delete('/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    await hbaseClient.dropTable(fullName);
    
    res.json({
      data: { deleted: true }
    });
  } catch (error) {
    next(error);
  }
});

// Truncate table
tableRouter.post('/:name/truncate', async (req, res, next) => {
  try {
    const { name } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    await hbaseClient.truncateTable(fullName);
    
    res.json({
      data: { truncated: true }
    });
  } catch (error) {
    next(error);
  }
});

// Compact table
tableRouter.post('/:name/compact', async (req, res, next) => {
  try {
    const { name } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const major = req.query.major === 'true';
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    await hbaseClient.compactTable(fullName, major);
    
    res.json({
      data: { compactionStarted: true, type: major ? 'major' : 'minor' }
    });
  } catch (error) {
    next(error);
  }
});

// Flush table
tableRouter.post('/:name/flush', async (req, res, next) => {
  try {
    const { name } = req.params;
    const namespace = req.query.namespace as string || 'default';
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    await hbaseClient.flushTable(fullName);
    
    res.json({
      data: { flushed: true }
    });
  } catch (error) {
    next(error);
  }
});
