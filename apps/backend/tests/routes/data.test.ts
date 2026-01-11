import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app.js';
import { hbaseClient } from '../../src/hbase/client.js';

const app = createTestApp();

describe('Data Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/data/:tableName/scan', () => {
    it('should scan table with default parameters', async () => {
      const mockResult = {
        rows: [
          { rowKey: 'row1', cells: [{ family: 'cf', qualifier: 'name', value: 'John' }] },
          { rowKey: 'row2', cells: [{ family: 'cf', qualifier: 'name', value: 'Jane' }] }
        ],
        cursor: 'next-cursor',
        hasMore: true,
        scannedCount: 2
      };
      vi.mocked(hbaseClient.scan).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/data/users/scan');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockResult.rows);
      expect(response.body.meta.cursor).toBe('next-cursor');
      expect(response.body.meta.hasMore).toBe(true);
    });

    it('should scan table with custom limit', async () => {
      vi.mocked(hbaseClient.scan).mockResolvedValue({ rows: [], cursor: null, hasMore: false, scannedCount: 0 });

      const response = await request(app)
        .get('/api/data/users/scan?limit=50');

      expect(response.status).toBe(200);
      expect(hbaseClient.scan).toHaveBeenCalledWith(expect.objectContaining({ limit: 50 }));
    });

    it('should scan table with start and stop row', async () => {
      vi.mocked(hbaseClient.scan).mockResolvedValue({ rows: [], cursor: null, hasMore: false, scannedCount: 0 });

      const response = await request(app)
        .get('/api/data/users/scan?startRow=row_100&stopRow=row_200');

      expect(response.status).toBe(200);
      expect(hbaseClient.scan).toHaveBeenCalledWith(expect.objectContaining({
        startRow: 'row_100',
        stopRow: 'row_200'
      }));
    });

    it('should scan table with column filter', async () => {
      vi.mocked(hbaseClient.scan).mockResolvedValue({ rows: [], cursor: null, hasMore: false, scannedCount: 0 });

      const response = await request(app)
        .get('/api/data/users/scan?columns=cf:name,cf:email');

      expect(response.status).toBe(200);
      expect(hbaseClient.scan).toHaveBeenCalledWith(expect.objectContaining({
        columns: ['cf:name', 'cf:email']
      }));
    });

    it('should scan table with cursor for pagination', async () => {
      vi.mocked(hbaseClient.scan).mockResolvedValue({ rows: [], cursor: null, hasMore: false, scannedCount: 0 });

      const response = await request(app)
        .get('/api/data/users/scan?cursor=some-cursor');

      expect(response.status).toBe(200);
      expect(hbaseClient.scan).toHaveBeenCalledWith(expect.objectContaining({
        cursor: 'some-cursor'
      }));
    });

    it('should scan table with reversed option', async () => {
      vi.mocked(hbaseClient.scan).mockResolvedValue({ rows: [], cursor: null, hasMore: false, scannedCount: 0 });

      const response = await request(app)
        .get('/api/data/users/scan?reversed=true');

      expect(response.status).toBe(200);
      expect(hbaseClient.scan).toHaveBeenCalledWith(expect.objectContaining({
        reversed: true
      }));
    });

    it('should scan table in different namespace', async () => {
      vi.mocked(hbaseClient.scan).mockResolvedValue({ rows: [], cursor: null, hasMore: false, scannedCount: 0 });

      const response = await request(app)
        .get('/api/data/orders/scan?namespace=analytics');

      expect(response.status).toBe(200);
      expect(hbaseClient.scan).toHaveBeenCalledWith(expect.objectContaining({
        tableName: 'analytics:orders'
      }));
    });

    it('should return error for invalid limit - too large', async () => {
      const response = await request(app)
        .get('/api/data/users/scan?limit=100000');

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid limit - negative', async () => {
      const response = await request(app)
        .get('/api/data/users/scan?limit=-1');

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/data/:tableName/rows/:rowKey', () => {
    it('should get single row', async () => {
      const mockRow = {
        rowKey: 'user_001',
        cells: [
          { family: 'cf', qualifier: 'name', value: 'John', timestamp: 1234567890 }
        ]
      };
      vi.mocked(hbaseClient.get).mockResolvedValue(mockRow);

      const response = await request(app)
        .get('/api/data/users/rows/user_001');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockRow);
      expect(hbaseClient.get).toHaveBeenCalledWith('default:users', 'user_001');
    });

    it('should handle URL-encoded row key', async () => {
      vi.mocked(hbaseClient.get).mockResolvedValue({ rowKey: 'user/001', cells: [] });

      const response = await request(app)
        .get('/api/data/users/rows/' + encodeURIComponent('user/001'));

      expect(response.status).toBe(200);
      expect(hbaseClient.get).toHaveBeenCalledWith('default:users', 'user/001');
    });

    it('should return 404 for non-existent row', async () => {
      vi.mocked(hbaseClient.get).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/data/users/rows/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('ROW_NOT_FOUND');
    });

    it('should handle HBase error', async () => {
      vi.mocked(hbaseClient.get).mockRejectedValue(new Error('HBase error'));

      const response = await request(app)
        .get('/api/data/users/rows/user_001');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/data/:tableName/rows', () => {
    const validPutData = {
      rowKey: 'user_001',
      cells: [
        { family: 'cf', qualifier: 'name', value: 'John' },
        { family: 'cf', qualifier: 'email', value: 'john@example.com' }
      ]
    };

    it('should put row successfully', async () => {
      vi.mocked(hbaseClient.put).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/data/users/rows')
        .send(validPutData);

      expect(response.status).toBe(201);
      expect(response.body.data.rowKey).toBe('user_001');
      expect(response.body.data.cellCount).toBe(2);
      expect(response.body.data.created).toBe(true);
    });

    it('should put row in different namespace', async () => {
      vi.mocked(hbaseClient.put).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/data/orders/rows?namespace=analytics')
        .send(validPutData);

      expect(response.status).toBe(201);
      expect(hbaseClient.put).toHaveBeenCalledWith('analytics:orders', 'user_001', validPutData.cells);
    });

    it('should return error for empty row key', async () => {
      const response = await request(app)
        .post('/api/data/users/rows')
        .send({ rowKey: '', cells: [{ family: 'cf', qualifier: 'name', value: 'John' }] });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for missing cells', async () => {
      const response = await request(app)
        .post('/api/data/users/rows')
        .send({ rowKey: 'user_001' });

      expect(response.status).toBe(400);
    });

    it('should return error for empty cells array', async () => {
      const response = await request(app)
        .post('/api/data/users/rows')
        .send({ rowKey: 'user_001', cells: [] });

      expect(response.status).toBe(400);
    });

    it('should return error for invalid cell - missing family', async () => {
      const response = await request(app)
        .post('/api/data/users/rows')
        .send({ rowKey: 'user_001', cells: [{ qualifier: 'name', value: 'John' }] });

      expect(response.status).toBe(400);
    });

    it('should return error for invalid cell - missing qualifier', async () => {
      const response = await request(app)
        .post('/api/data/users/rows')
        .send({ rowKey: 'user_001', cells: [{ family: 'cf', value: 'John' }] });

      expect(response.status).toBe(400);
    });
  });

  describe('PUT /api/data/:tableName/rows/:rowKey', () => {
    it('should update row successfully', async () => {
      vi.mocked(hbaseClient.put).mockResolvedValue(undefined);

      const response = await request(app)
        .put('/api/data/users/rows/user_001')
        .send({ cells: [{ family: 'cf', qualifier: 'name', value: 'John Updated' }] });

      expect(response.status).toBe(200);
      expect(response.body.data.rowKey).toBe('user_001');
      expect(response.body.data.updated).toBe(true);
    });

    it('should handle URL-encoded row key', async () => {
      vi.mocked(hbaseClient.put).mockResolvedValue(undefined);

      const response = await request(app)
        .put('/api/data/users/rows/' + encodeURIComponent('user/001'))
        .send({ cells: [{ family: 'cf', qualifier: 'name', value: 'John' }] });

      expect(response.status).toBe(200);
      expect(hbaseClient.put).toHaveBeenCalledWith('default:users', 'user/001', expect.any(Array));
    });

    it('should return error for missing cells', async () => {
      const response = await request(app)
        .put('/api/data/users/rows/user_001')
        .send({});

      expect(response.status).toBe(400);
    });

    it('should return error for empty cells', async () => {
      const response = await request(app)
        .put('/api/data/users/rows/user_001')
        .send({ cells: [] });

      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /api/data/:tableName/rows/:rowKey', () => {
    it('should delete row successfully', async () => {
      vi.mocked(hbaseClient.deleteRow).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/data/users/rows/user_001');

      expect(response.status).toBe(200);
      expect(response.body.data.rowKey).toBe('user_001');
      expect(response.body.data.deleted).toBe(true);
    });

    it('should handle URL-encoded row key', async () => {
      vi.mocked(hbaseClient.deleteRow).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/data/users/rows/' + encodeURIComponent('user/001'));

      expect(response.status).toBe(200);
      expect(hbaseClient.deleteRow).toHaveBeenCalledWith('default:users', 'user/001');
    });

    it('should delete row from different namespace', async () => {
      vi.mocked(hbaseClient.deleteRow).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/data/orders/rows/order_001?namespace=analytics');

      expect(hbaseClient.deleteRow).toHaveBeenCalledWith('analytics:orders', 'order_001');
    });

    it('should handle delete failure', async () => {
      vi.mocked(hbaseClient.deleteRow).mockRejectedValue(new Error('Delete failed'));

      const response = await request(app)
        .delete('/api/data/users/rows/user_001');

      expect(response.status).toBe(500);
    });
  });
});
