import { describe, expect, it, vi } from 'vitest';
import { requireTaskAccess } from '../src/middleware/project-access.js';
import { errorHandler } from '../src/middleware/error.js';
import { TaskModel } from '../src/models/task.js';
import { ProjectModel } from '../src/models/project.js';
import type { Request, Response } from 'express';

vi.mock('../src/models/task.js', () => ({
  TaskModel: {
    findById: vi.fn(),
  },
}));

vi.mock('../src/models/project.js', () => ({
  ProjectModel: {
    exists: vi.fn(),
  },
}));

describe('Middleware Tests', () => {
  describe('requireTaskAccess', () => {
    it('returns 404 if task is not found', async () => {
      const req = {
        params: { taskId: 'non-existent' },
        user: { id: 'user1', role: 'member' },
      } as unknown as Request;
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as unknown as Response;
      const next = vi.fn();

      vi.mocked(TaskModel.findById).mockReturnValue({
        select: vi.fn().mockResolvedValue(null),
      } as any);

      await requireTaskAccess(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false, message: 'Task not found' }),
      );
      expect(next).not.toHaveBeenCalled();
    });

    it('allows access if user has project permissions', async () => {
      const req = {
        params: { taskId: 'task123' },
        user: { id: 'user1', role: 'member' },
      } as unknown as Request;
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as unknown as Response;
      const next = vi.fn();

      vi.mocked(TaskModel.findById).mockReturnValue({
        select: vi.fn().mockResolvedValue({ project: 'project123' }),
      } as any);

      vi.mocked(ProjectModel.exists).mockResolvedValue({ _id: 'project123' } as any);

      await requireTaskAccess(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('errorHandler', () => {
    it('returns 400 for Mongoose CastError', () => {
      const error = { name: 'CastError' } as any;
      const req = {} as any;
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as unknown as Response;
      const next = vi.fn();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false, message: 'Invalid ID format' }),
      );
    });

    it('masks 500 error messages from the client and logs them', () => {
      const error = new Error('Database connection failed');
      const req = {
        log: {
          error: vi.fn(),
        },
      } as any;
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as unknown as Response;
      const next = vi.fn();

      errorHandler(error, req, res, next);

      expect(req.log.error).toHaveBeenCalledWith(error);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false, message: 'Internal Server Error' }),
      );
    });
  });
});
