import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app.js';
import { hbaseClient } from '../../src/hbase/client.js';

const app = createTestApp();

describe('Cluster Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockClusterInfo = {
    hbaseVersion: '2.4.0',
    clusterVersion: '2.4.0-SNAPSHOT',
    master: {
      host: 'master.example.com',
      port: 16000,
      startTime: '2024-01-01T00:00:00Z',
      isActive: true
    },
    regionServers: [
      {
        host: 'rs1.example.com',
        port: 16020,
        startTime: '2024-01-01T00:00:00Z',
        regionCount: 50,
        requestsPerSecond: 1000
      },
      {
        host: 'rs2.example.com',
        port: 16020,
        startTime: '2024-01-01T00:00:00Z',
        regionCount: 45,
        requestsPerSecond: 950
      }
    ],
    regionCount: 95,
    averageLoad: 47.5,
    tableCount: 10
  };

  describe('GET /api/cluster/status', () => {
    it('should get cluster status', async () => {
      vi.mocked(hbaseClient.getClusterInfo).mockResolvedValue(mockClusterInfo);

      const response = await request(app)
        .get('/api/cluster/status');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockClusterInfo);
      expect(response.body.data.hbaseVersion).toBe('2.4.0');
      expect(response.body.data.regionServers).toHaveLength(2);
    });

    it('should handle cluster info error', async () => {
      vi.mocked(hbaseClient.getClusterInfo).mockRejectedValue(new Error('Not connected'));

      const response = await request(app)
        .get('/api/cluster/status');

      expect(response.status).toBe(500);
    });
  });

  describe('GET /api/cluster/master', () => {
    it('should get master info', async () => {
      vi.mocked(hbaseClient.getClusterInfo).mockResolvedValue(mockClusterInfo);

      const response = await request(app)
        .get('/api/cluster/master');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockClusterInfo.master);
      expect(response.body.data.host).toBe('master.example.com');
      expect(response.body.data.isActive).toBe(true);
    });

    it('should handle error', async () => {
      vi.mocked(hbaseClient.getClusterInfo).mockRejectedValue(new Error('Not connected'));

      const response = await request(app)
        .get('/api/cluster/master');

      expect(response.status).toBe(500);
    });
  });

  describe('GET /api/cluster/region-servers', () => {
    it('should get region servers', async () => {
      vi.mocked(hbaseClient.getClusterInfo).mockResolvedValue(mockClusterInfo);

      const response = await request(app)
        .get('/api/cluster/region-servers');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockClusterInfo.regionServers);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].host).toBe('rs1.example.com');
    });

    it('should return empty array for cluster with no region servers', async () => {
      vi.mocked(hbaseClient.getClusterInfo).mockResolvedValue({
        ...mockClusterInfo,
        regionServers: []
      });

      const response = await request(app)
        .get('/api/cluster/region-servers');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });

    it('should handle error', async () => {
      vi.mocked(hbaseClient.getClusterInfo).mockRejectedValue(new Error('Not connected'));

      const response = await request(app)
        .get('/api/cluster/region-servers');

      expect(response.status).toBe(500);
    });
  });
});
