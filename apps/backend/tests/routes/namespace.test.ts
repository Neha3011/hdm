import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app.js';
import { hbaseClient } from '../../src/hbase/client.js';

const app = createTestApp();

describe('Namespace Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/namespaces', () => {
    it('should list all namespaces', async () => {
      const mockNamespaces = [
        { name: 'default', tableCount: 5 },
        { name: 'analytics', tableCount: 3 }
      ];
      vi.mocked(hbaseClient.listNamespaces).mockResolvedValue(mockNamespaces);

      const response = await request(app)
        .get('/api/namespaces');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockNamespaces);
      expect(response.body.data).toHaveLength(2);
    });

    it('should return empty array when no namespaces', async () => {
      vi.mocked(hbaseClient.listNamespaces).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/namespaces');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });

    it('should handle error', async () => {
      vi.mocked(hbaseClient.listNamespaces).mockRejectedValue(new Error('HBase error'));

      const response = await request(app)
        .get('/api/namespaces');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/namespaces', () => {
    it('should create namespace successfully', async () => {
      vi.mocked(hbaseClient.createNamespace).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/namespaces')
        .send({ name: 'test_namespace' });

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe('test_namespace');
      expect(hbaseClient.createNamespace).toHaveBeenCalledWith('test_namespace', undefined);
    });

    it('should create namespace with properties', async () => {
      vi.mocked(hbaseClient.createNamespace).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/namespaces')
        .send({ name: 'test_namespace', properties: { owner: 'admin' } });

      expect(response.status).toBe(201);
      expect(hbaseClient.createNamespace).toHaveBeenCalledWith('test_namespace', { owner: 'admin' });
    });

    it('should return error for empty name', async () => {
      const response = await request(app)
        .post('/api/namespaces')
        .send({ name: '' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid name - starts with number', async () => {
      const response = await request(app)
        .post('/api/namespaces')
        .send({ name: '123namespace' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid name - special characters', async () => {
      const response = await request(app)
        .post('/api/namespaces')
        .send({ name: 'test-namespace' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle HBase error', async () => {
      vi.mocked(hbaseClient.createNamespace).mockRejectedValue(new Error('Namespace exists'));

      const response = await request(app)
        .post('/api/namespaces')
        .send({ name: 'existing_namespace' });

      expect(response.status).toBe(500);
    });
  });

  describe('DELETE /api/namespaces/:name', () => {
    it('should delete namespace successfully', async () => {
      vi.mocked(hbaseClient.dropNamespace).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/namespaces/test_namespace');

      expect(response.status).toBe(200);
      expect(response.body.data.deleted).toBe(true);
      expect(hbaseClient.dropNamespace).toHaveBeenCalledWith('test_namespace');
    });

    it('should handle delete failure - namespace not found', async () => {
      vi.mocked(hbaseClient.dropNamespace).mockRejectedValue(new Error('Namespace not found'));

      const response = await request(app)
        .delete('/api/namespaces/nonexistent');

      expect(response.status).toBe(500);
    });

    it('should handle delete failure - namespace not empty', async () => {
      vi.mocked(hbaseClient.dropNamespace).mockRejectedValue(new Error('Namespace not empty'));

      const response = await request(app)
        .delete('/api/namespaces/non_empty_ns');

      expect(response.status).toBe(500);
    });
  });
});
