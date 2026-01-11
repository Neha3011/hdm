import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app.js';
import { hbaseClient } from '../../src/hbase/client.js';

const app = createTestApp();

describe('Snapshot Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/snapshots', () => {
    it('should list all snapshots', async () => {
      const mockSnapshots = [
        { name: 'snapshot_20240101', table: 'users', createdAt: '2024-01-01T00:00:00Z' },
        { name: 'snapshot_20240102', table: 'orders', createdAt: '2024-01-02T00:00:00Z' }
      ];
      vi.mocked(hbaseClient.listSnapshots).mockResolvedValue(mockSnapshots);

      const response = await request(app)
        .get('/api/snapshots');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockSnapshots);
      expect(response.body.data).toHaveLength(2);
    });

    it('should return empty array when no snapshots', async () => {
      vi.mocked(hbaseClient.listSnapshots).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/snapshots');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });

    it('should handle error', async () => {
      vi.mocked(hbaseClient.listSnapshots).mockRejectedValue(new Error('HBase error'));

      const response = await request(app)
        .get('/api/snapshots');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/snapshots', () => {
    it('should create snapshot successfully', async () => {
      vi.mocked(hbaseClient.createSnapshot).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/snapshots')
        .send({ name: 'my_snapshot', table: 'users' });

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe('my_snapshot');
      expect(response.body.data.table).toBe('users');
      expect(response.body.data.created).toBe(true);
    });

    it('should return error for empty name', async () => {
      const response = await request(app)
        .post('/api/snapshots')
        .send({ name: '', table: 'users' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return error for invalid name - special chars', async () => {
      const response = await request(app)
        .post('/api/snapshots')
        .send({ name: 'snap@shot', table: 'users' });

      expect(response.status).toBe(400);
    });

    it('should return error for missing table', async () => {
      const response = await request(app)
        .post('/api/snapshots')
        .send({ name: 'my_snapshot' });

      expect(response.status).toBe(400);
    });

    it('should return error for empty table', async () => {
      const response = await request(app)
        .post('/api/snapshots')
        .send({ name: 'my_snapshot', table: '' });

      expect(response.status).toBe(400);
    });

    it('should handle HBase error - table not found', async () => {
      vi.mocked(hbaseClient.createSnapshot).mockRejectedValue(new Error('Table not found'));

      const response = await request(app)
        .post('/api/snapshots')
        .send({ name: 'my_snapshot', table: 'nonexistent' });

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/snapshots/:name/restore', () => {
    it('should restore snapshot successfully', async () => {
      vi.mocked(hbaseClient.restoreSnapshot).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/snapshots/my_snapshot/restore');

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('my_snapshot');
      expect(response.body.data.restored).toBe(true);
    });

    it('should handle restore failure - table enabled', async () => {
      vi.mocked(hbaseClient.restoreSnapshot).mockRejectedValue(new Error('Table must be disabled'));

      const response = await request(app)
        .post('/api/snapshots/my_snapshot/restore');

      expect(response.status).toBe(500);
    });

    it('should handle restore failure - snapshot not found', async () => {
      vi.mocked(hbaseClient.restoreSnapshot).mockRejectedValue(new Error('Snapshot not found'));

      const response = await request(app)
        .post('/api/snapshots/nonexistent/restore');

      expect(response.status).toBe(500);
    });
  });

  describe('POST /api/snapshots/:name/clone', () => {
    it('should clone snapshot successfully', async () => {
      vi.mocked(hbaseClient.cloneSnapshot).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/snapshots/my_snapshot/clone')
        .send({ targetTable: 'users_copy' });

      expect(response.status).toBe(200);
      expect(response.body.data.snapshotName).toBe('my_snapshot');
      expect(response.body.data.targetTable).toBe('users_copy');
      expect(response.body.data.cloned).toBe(true);
    });

    it('should clone snapshot with namespace in target', async () => {
      vi.mocked(hbaseClient.cloneSnapshot).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/snapshots/my_snapshot/clone')
        .send({ targetTable: 'analytics:users_backup' });

      expect(response.status).toBe(200);
      expect(hbaseClient.cloneSnapshot).toHaveBeenCalledWith('my_snapshot', 'analytics:users_backup');
    });

    it('should return error for empty target table', async () => {
      const response = await request(app)
        .post('/api/snapshots/my_snapshot/clone')
        .send({ targetTable: '' });

      expect(response.status).toBe(400);
    });

    it('should return error for missing target table', async () => {
      const response = await request(app)
        .post('/api/snapshots/my_snapshot/clone')
        .send({});

      expect(response.status).toBe(400);
    });

    it('should return error for invalid target table name', async () => {
      const response = await request(app)
        .post('/api/snapshots/my_snapshot/clone')
        .send({ targetTable: 'table-name!' });

      expect(response.status).toBe(400);
    });

    it('should handle clone failure - table exists', async () => {
      vi.mocked(hbaseClient.cloneSnapshot).mockRejectedValue(new Error('Table already exists'));

      const response = await request(app)
        .post('/api/snapshots/my_snapshot/clone')
        .send({ targetTable: 'existing_table' });

      expect(response.status).toBe(500);
    });
  });

  describe('DELETE /api/snapshots/:name', () => {
    it('should delete snapshot successfully', async () => {
      vi.mocked(hbaseClient.deleteSnapshot).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/snapshots/my_snapshot');

      expect(response.status).toBe(200);
      expect(response.body.data.deleted).toBe(true);
    });

    it('should handle delete failure - snapshot not found', async () => {
      vi.mocked(hbaseClient.deleteSnapshot).mockRejectedValue(new Error('Snapshot not found'));

      const response = await request(app)
        .delete('/api/snapshots/nonexistent');

      expect(response.status).toBe(500);
    });
  });
});
