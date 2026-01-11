import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app.js';
import { hbaseClient } from '../../src/hbase/client.js';

const app = createTestApp();

describe('Region Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/regions/table/:tableName', () => {
    it('should get regions for a table', async () => {
      const mockRegions = [
        {
          regionId: 'region_001',
          startKey: '',
          endKey: 'row_500',
          server: 'rs1.example.com:16020',
          state: 'OPEN',
          storeSize: 1024 * 1024 * 100
        },
        {
          regionId: 'region_002',
          startKey: 'row_500',
          endKey: '',
          server: 'rs2.example.com:16020',
          state: 'OPEN',
          storeSize: 1024 * 1024 * 80
        }
      ];
      vi.mocked(hbaseClient.getRegions).mockResolvedValue(mockRegions);

      const response = await request(app)
        .get('/api/regions/table/users');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockRegions);
      expect(response.body.data).toHaveLength(2);
      expect(hbaseClient.getRegions).toHaveBeenCalledWith('default:users');
    });

    it('should get regions for table in different namespace', async () => {
      vi.mocked(hbaseClient.getRegions).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/regions/table/orders?namespace=analytics');

      expect(response.status).toBe(200);
      expect(hbaseClient.getRegions).toHaveBeenCalledWith('analytics:orders');
    });

    it('should return empty array for table with no regions', async () => {
      vi.mocked(hbaseClient.getRegions).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/regions/table/empty_table');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });

    it('should handle error - table not found', async () => {
      vi.mocked(hbaseClient.getRegions).mockRejectedValue(new Error('Table not found'));

      const response = await request(app)
        .get('/api/regions/table/nonexistent');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/regions/:regionId/split', () => {
    it('should split region without split point', async () => {
      vi.mocked(hbaseClient.splitRegion).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/regions/region_001/split')
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.data.regionId).toBe('region_001');
      expect(response.body.data.split).toBe(true);
      expect(hbaseClient.splitRegion).toHaveBeenCalledWith('region_001', undefined);
    });

    it('should split region with split point', async () => {
      vi.mocked(hbaseClient.splitRegion).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/regions/region_001/split')
        .send({ splitPoint: 'row_250' });

      expect(response.status).toBe(200);
      expect(hbaseClient.splitRegion).toHaveBeenCalledWith('region_001', 'row_250');
    });

    it('should handle split failure - region not found', async () => {
      vi.mocked(hbaseClient.splitRegion).mockRejectedValue(new Error('Region not found'));

      const response = await request(app)
        .post('/api/regions/nonexistent/split')
        .send({});

      expect(response.status).toBe(500);
    });

    it('should handle split failure - region too small', async () => {
      vi.mocked(hbaseClient.splitRegion).mockRejectedValue(new Error('Region too small to split'));

      const response = await request(app)
        .post('/api/regions/small_region/split')
        .send({});

      expect(response.status).toBe(500);
    });

    it('should handle split failure - invalid split point', async () => {
      vi.mocked(hbaseClient.splitRegion).mockRejectedValue(new Error('Split point outside region boundaries'));

      const response = await request(app)
        .post('/api/regions/region_001/split')
        .send({ splitPoint: 'invalid_point' });

      expect(response.status).toBe(500);
    });
  });
});
