import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app.js';
import { hbaseClient } from '../../src/hbase/client.js';

const app = createTestApp();

describe('Table Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/tables', () => {
    it('should list all tables', async () => {
      const mockTables = [
        { name: 'users', namespace: 'default', enabled: true, columnFamilies: ['cf'] },
        { name: 'orders', namespace: 'default', enabled: true, columnFamilies: ['data', 'meta'] }
      ];
      vi.mocked(hbaseClient.listTables).mockResolvedValue(mockTables);

      const response = await request(app)
        .get('/api/tables');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockTables);
    });

    it('should filter tables by namespace', async () => {
      const mockTables = [{ name: 'analytics_data', namespace: 'analytics', enabled: true }];
      vi.mocked(hbaseClient.listTables).mockResolvedValue(mockTables);

      const response = await request(app)
        .get('/api/tables?namespace=analytics');

      expect(response.status).toBe(200);
      expect(hbaseClient.listTables).toHaveBeenCalledWith('analytics');
    });

    it('should return empty array when no tables', async () => {
      vi.mocked(hbaseClient.listTables).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/tables');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });
  });

  describe('GET /api/tables/:name', () => {
    it('should get table details', async () => {
      const mockTable = {
        name: 'users',
        namespace: 'default',
        enabled: true,
        columnFamilies: [{ name: 'cf', maxVersions: 3 }],
        regionCount: 5
      };
      vi.mocked(hbaseClient.describeTable).mockResolvedValue(mockTable);

      const response = await request(app)
        .get('/api/tables/users');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockTable);
      expect(hbaseClient.describeTable).toHaveBeenCalledWith('default:users');
    });

    it('should get table details with custom namespace', async () => {
      const mockTable = { name: 'data', namespace: 'analytics' };
      vi.mocked(hbaseClient.describeTable).mockResolvedValue(mockTable);

      const response = await request(app)
        .get('/api/tables/data?namespace=analytics');

      expect(response.status).toBe(200);
      expect(hbaseClient.describeTable).toHaveBeenCalledWith('analytics:data');
    });

    it('should handle table not found', async () => {
      vi.mocked(hbaseClient.describeTable).mockRejectedValue(new Error('Table not found'));

      const response = await request(app)
        .get('/api/tables/nonexistent');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/tables', () => {
    const validTableData = {
      name: 'new_table',
      namespace: 'default',
      columnFamilies: [{ name: 'cf' }]
    };

    it('should create table successfully', async () => {
      vi.mocked(hbaseClient.createTable).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/tables')
        .send(validTableData);

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe('new_table');
      expect(response.body.data.created).toBe(true);
    });

    it('should create table with multiple column families', async () => {
      vi.mocked(hbaseClient.createTable).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/tables')
        .send({
          name: 'multi_cf_table',
          namespace: 'default',
          columnFamilies: [
            { name: 'cf1', maxVersions: 3 },
            { name: 'cf2', compression: 'SNAPPY' }
          ]
        });

      expect(response.status).toBe(201);
    });

    it('should return error for empty table name', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({ name: '', columnFamilies: [{ name: 'cf' }] });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid table name - special chars', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({ name: 'table-name', columnFamilies: [{ name: 'cf' }] });

      expect(response.status).toBe(400);
    });

    it('should return error for no column families', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({ name: 'new_table', columnFamilies: [] });

      expect(response.status).toBe(400);
    });

    it('should return error for missing column families', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({ name: 'new_table' });

      expect(response.status).toBe(400);
    });

    it('should return error for invalid compression type', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({
          name: 'new_table',
          columnFamilies: [{ name: 'cf', compression: 'INVALID' }]
        });

      expect(response.status).toBe(400);
    });
  });

  describe('PUT /api/tables/:name/enable', () => {
    it('should enable table successfully', async () => {
      vi.mocked(hbaseClient.enableTable).mockResolvedValue(undefined);

      const response = await request(app)
        .put('/api/tables/users/enable');

      expect(response.status).toBe(200);
      expect(response.body.data.enabled).toBe(true);
      expect(hbaseClient.enableTable).toHaveBeenCalledWith('default:users');
    });

    it('should enable table with namespace', async () => {
      vi.mocked(hbaseClient.enableTable).mockResolvedValue(undefined);

      const response = await request(app)
        .put('/api/tables/data/enable?namespace=analytics');

      expect(hbaseClient.enableTable).toHaveBeenCalledWith('analytics:data');
    });

    it('should handle enable failure', async () => {
      vi.mocked(hbaseClient.enableTable).mockRejectedValue(new Error('Table already enabled'));

      const response = await request(app)
        .put('/api/tables/users/enable');

      expect(response.status).toBe(500);
    });
  });

  describe('PUT /api/tables/:name/disable', () => {
    it('should disable table successfully', async () => {
      vi.mocked(hbaseClient.disableTable).mockResolvedValue(undefined);

      const response = await request(app)
        .put('/api/tables/users/disable');

      expect(response.status).toBe(200);
      expect(response.body.data.disabled).toBe(true);
    });

    it('should handle disable failure', async () => {
      vi.mocked(hbaseClient.disableTable).mockRejectedValue(new Error('Table already disabled'));

      const response = await request(app)
        .put('/api/tables/users/disable');

      expect(response.status).toBe(500);
    });
  });

  describe('DELETE /api/tables/:name', () => {
    it('should drop table successfully', async () => {
      vi.mocked(hbaseClient.dropTable).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/tables/users');

      expect(response.status).toBe(200);
      expect(response.body.data.deleted).toBe(true);
    });

    it('should drop table with namespace', async () => {
      vi.mocked(hbaseClient.dropTable).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/tables/data?namespace=analytics');

      expect(hbaseClient.dropTable).toHaveBeenCalledWith('analytics:data');
    });

    it('should handle drop failure - table not disabled', async () => {
      vi.mocked(hbaseClient.dropTable).mockRejectedValue(new Error('Table not disabled'));

      const response = await request(app)
        .delete('/api/tables/users');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/tables/:name/truncate', () => {
    it('should truncate table successfully', async () => {
      vi.mocked(hbaseClient.truncateTable).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/tables/users/truncate');

      expect(response.status).toBe(200);
      expect(response.body.data.truncated).toBe(true);
    });

    it('should handle truncate failure', async () => {
      vi.mocked(hbaseClient.truncateTable).mockRejectedValue(new Error('Truncate failed'));

      const response = await request(app)
        .post('/api/tables/users/truncate');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/tables/:name/compact', () => {
    it('should start minor compaction', async () => {
      vi.mocked(hbaseClient.compactTable).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/tables/users/compact');

      expect(response.status).toBe(200);
      expect(response.body.data.compactionStarted).toBe(true);
      expect(response.body.data.type).toBe('minor');
    });

    it('should start major compaction', async () => {
      vi.mocked(hbaseClient.compactTable).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/tables/users/compact?major=true');

      expect(response.status).toBe(200);
      expect(response.body.data.type).toBe('major');
      expect(hbaseClient.compactTable).toHaveBeenCalledWith('default:users', true);
    });
  });

  describe('POST /api/tables/:name/flush', () => {
    it('should flush table successfully', async () => {
      vi.mocked(hbaseClient.flushTable).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/tables/users/flush');

      expect(response.status).toBe(200);
      expect(response.body.data.flushed).toBe(true);
    });

    it('should handle flush failure', async () => {
      vi.mocked(hbaseClient.flushTable).mockRejectedValue(new Error('Flush failed'));

      const response = await request(app)
        .post('/api/tables/users/flush');

      expect(response.status).toBe(500);
    });
  });
});
