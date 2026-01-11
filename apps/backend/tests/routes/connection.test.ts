import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app.js';
import { hbaseClient } from '../../src/hbase/client.js';

const app = createTestApp();

describe('Connection Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/connection/test', () => {
    const validConfig = {
      name: 'Test Connection',
      host: 'localhost',
      port: 9090,
      protocol: 'thrift'
    };

    it('should test connection successfully', async () => {
      vi.mocked(hbaseClient.testConnection).mockResolvedValue({ success: true, latency: 50 });

      const response = await request(app)
        .post('/api/connection/test')
        .send(validConfig);

      expect(response.status).toBe(200);
      expect(response.body.data.success).toBe(true);
      expect(hbaseClient.testConnection).toHaveBeenCalledWith(expect.objectContaining(validConfig));
    });

    it('should return error for invalid config - missing host', async () => {
      const response = await request(app)
        .post('/api/connection/test')
        .send({ name: 'Test', port: 9090 });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid config - empty name', async () => {
      const response = await request(app)
        .post('/api/connection/test')
        .send({ name: '', host: 'localhost', port: 9090 });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid config - negative port', async () => {
      const response = await request(app)
        .post('/api/connection/test')
        .send({ name: 'Test', host: 'localhost', port: -1 });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid config - wrong protocol', async () => {
      const response = await request(app)
        .post('/api/connection/test')
        .send({ name: 'Test', host: 'localhost', port: 9090, protocol: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle connection failure', async () => {
      vi.mocked(hbaseClient.testConnection).mockRejectedValue(new Error('Connection refused'));

      const response = await request(app)
        .post('/api/connection/test')
        .send(validConfig);

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/connection/connect', () => {
    const validConfig = {
      name: 'Test Connection',
      host: 'localhost',
      port: 9090
    };

    it('should connect successfully', async () => {
      vi.mocked(hbaseClient.connect).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/connection/connect')
        .send(validConfig);

      expect(response.status).toBe(200);
      expect(response.body.data.connected).toBe(true);
    });

    it('should return error for invalid config', async () => {
      const response = await request(app)
        .post('/api/connection/connect')
        .send({ name: 'Test' });

      expect(response.status).toBe(400);
    });

    it('should handle connection failure', async () => {
      vi.mocked(hbaseClient.connect).mockRejectedValue(new Error('Connection refused'));

      const response = await request(app)
        .post('/api/connection/connect')
        .send(validConfig);

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/connection/disconnect', () => {
    it('should disconnect successfully', async () => {
      vi.mocked(hbaseClient.disconnect).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/connection/disconnect');

      expect(response.status).toBe(200);
      expect(response.body.data.connected).toBe(false);
    });

    it('should handle disconnect failure', async () => {
      vi.mocked(hbaseClient.disconnect).mockRejectedValue(new Error('Disconnect failed'));

      const response = await request(app)
        .post('/api/connection/disconnect');

      expect(response.status).toBe(500);
    });
  });

  describe('GET /api/connection/status', () => {
    it('should return connected status', async () => {
      vi.mocked(hbaseClient.isConnected).mockReturnValue(true);

      const response = await request(app)
        .get('/api/connection/status');

      expect(response.status).toBe(200);
      expect(response.body.data.connected).toBe(true);
    });

    it('should return disconnected status', async () => {
      vi.mocked(hbaseClient.isConnected).mockReturnValue(false);

      const response = await request(app)
        .get('/api/connection/status');

      expect(response.status).toBe(200);
      expect(response.body.data.connected).toBe(false);
    });
  });
});
