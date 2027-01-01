import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import type { AuthRequest } from '../../src/middlewares/auth.middleware';

const mocks = vi.hoisted(() => ({
  loadChatAttachment: vi.fn(),
  loadReportAttachment: vi.fn(),
  loadContractTerminationAttachment: vi.fn(),
  loadAuthorizedEvidence: vi.fn(),
}));

vi.mock('../../src/services/chatAttachment.service', () => ({
  loadChatAttachment: mocks.loadChatAttachment,
}));

vi.mock('../../src/services/reportAttachment.service', () => ({
  loadReportAttachment: mocks.loadReportAttachment,
}));

vi.mock('../../src/services/contractTerminationAttachment.service', () => ({
  loadContractTerminationAttachment:
    mocks.loadContractTerminationAttachment,
}));

vi.mock('../../src/services/maintenanceEvidence.service', () => ({
  loadAuthorizedEvidence: mocks.loadAuthorizedEvidence,
}));

import { chatAttachmentController } from '../../src/controllers/chatAttachment.controller';
import { reportAttachmentController } from '../../src/controllers/reportAttachment.controller';
import { contractTerminationAttachmentController } from '../../src/controllers/contractTerminationAttachment.controller';
import { maintenanceImageController } from '../../src/controllers/maintenanceImage.controller';

const testBuffer = Buffer.from('test-image-content');

const createRequest = (
  params: Record<string, string> = {},
  query: Record<string, unknown> = {},
) =>
  ({
    params,
    query,
  }) as unknown as AuthRequest;

const createResponse = () => {
  const res = {
    setHeader: vi.fn(),
    status: vi.fn(),
    send: vi.fn(),
  };

  res.status.mockReturnValue(res);

  return res as unknown as Response & {
    setHeader: ReturnType<typeof vi.fn>;
    status: ReturnType<typeof vi.fn>;
    send: ReturnType<typeof vi.fn>;
  };
};

const createNext = () => vi.fn() as unknown as NextFunction;

const expectImageResponse = (
  res: ReturnType<typeof createResponse>,
) => {
  expect(res.setHeader).toHaveBeenCalledWith(
    'Content-Type',
    'image/png',
  );
  expect(res.setHeader).toHaveBeenCalledWith(
    'Content-Length',
    String(testBuffer.byteLength),
  );
  expect(res.setHeader).toHaveBeenCalledWith(
    'Cache-Control',
    'private, max-age=600, no-transform',
  );
  expect(res.setHeader).toHaveBeenCalledWith(
    'Cross-Origin-Resource-Policy',
    'cross-origin',
  );
  expect(res.setHeader).toHaveBeenCalledWith(
    'Referrer-Policy',
    'no-referrer',
  );
  expect(res.setHeader).toHaveBeenCalledWith(
    'X-Content-Type-Options',
    'nosniff',
  );
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.send).toHaveBeenCalledWith(testBuffer);
};

describe('Protected attachment controllers', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.loadChatAttachment.mockResolvedValue({
      buffer: testBuffer,
      contentType: 'image/png',
    });

    mocks.loadReportAttachment.mockResolvedValue({
      buffer: testBuffer,
      contentType: 'image/png',
    });

    mocks.loadContractTerminationAttachment.mockResolvedValue({
      buffer: testBuffer,
      contentType: 'image/png',
    });

    mocks.loadAuthorizedEvidence.mockResolvedValue({
      buffer: testBuffer,
      contentType: 'image/png',
    });
  });

  describe('Chat attachment controller', () => {
    it('forwards attachment ID and string token to service', async () => {
      const req = createRequest(
        { id: 'chat-attachment-01' },
        { token: 'valid-token' },
      );
      const res = createResponse();
      const next = createNext();

      await chatAttachmentController.get(req, res, next);

      expect(mocks.loadChatAttachment).toHaveBeenCalledWith(
        'chat-attachment-01',
        'valid-token',
      );
      expectImageResponse(res);
      expect(next).not.toHaveBeenCalled();
    });

    it('passes undefined when token is not a string', async () => {
      const req = createRequest(
        { id: 'chat-attachment-02' },
        { token: ['invalid-token'] },
      );
      const res = createResponse();

      await chatAttachmentController.get(req, res, createNext());

      expect(mocks.loadChatAttachment).toHaveBeenCalledWith(
        'chat-attachment-02',
        undefined,
      );
    });

    it('forwards service errors to next', async () => {
      const error = new Error('Chat attachment error');
      mocks.loadChatAttachment.mockRejectedValueOnce(error);

      const req = createRequest({ id: 'chat-attachment-03' });
      const res = createResponse();
      const next = createNext();

      await chatAttachmentController.get(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
      expect(res.send).not.toHaveBeenCalled();
    });
  });

  describe('Report attachment controller', () => {
    it('forwards attachment ID and token to service', async () => {
      const req = createRequest(
        { id: 'report-attachment-01' },
        { token: 'report-token' },
      );
      const res = createResponse();
      const next = createNext();

      await reportAttachmentController.get(req, res, next);

      expect(mocks.loadReportAttachment).toHaveBeenCalledWith(
        'report-attachment-01',
        'report-token',
      );
      expectImageResponse(res);
      expect(next).not.toHaveBeenCalled();
    });

    it('passes undefined when token is not a string', async () => {
      const req = createRequest(
        { id: 'report-attachment-02' },
        { token: 123 },
      );

      await reportAttachmentController.get(
        req,
        createResponse(),
        createNext(),
      );

      expect(mocks.loadReportAttachment).toHaveBeenCalledWith(
        'report-attachment-02',
        undefined,
      );
    });

    it('forwards service errors to next', async () => {
      const error = new Error('Report attachment error');
      mocks.loadReportAttachment.mockRejectedValueOnce(error);

      const next = createNext();

      await reportAttachmentController.get(
        createRequest({ id: 'report-attachment-03' }),
        createResponse(),
        next,
      );

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('Contract termination attachment controller', () => {
    it('forwards attachment ID and token to service', async () => {
      const req = createRequest(
        { id: 'termination-attachment-01' },
        { token: 'termination-token' },
      );
      const res = createResponse();
      const next = createNext();

      await contractTerminationAttachmentController.get(req, res, next);

      expect(
        mocks.loadContractTerminationAttachment,
      ).toHaveBeenCalledWith(
        'termination-attachment-01',
        'termination-token',
      );

      expectImageResponse(res);
      expect(next).not.toHaveBeenCalled();
    });

    it('passes undefined when token is not a string', async () => {
      const req = createRequest(
        { id: 'termination-attachment-02' },
        { token: null },
      );

      await contractTerminationAttachmentController.get(
        req,
        createResponse(),
        createNext(),
      );

      expect(
        mocks.loadContractTerminationAttachment,
      ).toHaveBeenCalledWith(
        'termination-attachment-02',
        undefined,
      );
    });

    it('forwards service errors to next', async () => {
      const error = new Error('Termination attachment error');
      mocks.loadContractTerminationAttachment.mockRejectedValueOnce(error);

      const next = createNext();

      await contractTerminationAttachmentController.get(
        createRequest({ id: 'termination-attachment-03' }),
        createResponse(),
        next,
      );

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('Maintenance image controller', () => {
    it.each(['issue', 'task'])(
      'accepts valid evidence kind: %s',
      async (kind) => {
        const req = createRequest(
          { kind, id: 'maintenance-image-01' },
          { token: 'maintenance-token' },
        );
        const res = createResponse();
        const next = createNext();

        await maintenanceImageController.get(req, res, next);

        expect(mocks.loadAuthorizedEvidence).toHaveBeenCalledWith(
          kind,
          'maintenance-image-01',
          'maintenance-token',
        );

        expectImageResponse(res);
        expect(next).not.toHaveBeenCalled();
      },
    );

    it('passes undefined when token is not a string', async () => {
      const req = createRequest(
        { kind: 'issue', id: 'maintenance-image-02' },
        { token: ['invalid-token'] },
      );

      await maintenanceImageController.get(
        req,
        createResponse(),
        createNext(),
      );

      expect(mocks.loadAuthorizedEvidence).toHaveBeenCalledWith(
        'issue',
        'maintenance-image-02',
        undefined,
      );
    });

    it('rejects invalid evidence kind and does not call service', async () => {
      const req = createRequest({
        kind: 'invalid',
        id: 'maintenance-image-03',
      });
      const res = createResponse();
      const next = createNext();

      await maintenanceImageController.get(req, res, next);

      expect(mocks.loadAuthorizedEvidence).not.toHaveBeenCalled();
      expect(next).toHaveBeenCalledOnce();

      const error = vi.mocked(next).mock.calls[0][0] as unknown as {
        statusCode: number;
        code: string;
      };

      expect(error.statusCode).toBe(404);
      expect(error.code).toBe('EVIDENCE_NOT_FOUND');
    });

    it('forwards service errors to next', async () => {
      const error = new Error('Maintenance evidence error');
      mocks.loadAuthorizedEvidence.mockRejectedValueOnce(error);

      const next = createNext();

      await maintenanceImageController.get(
        createRequest({
          kind: 'issue',
          id: 'maintenance-image-04',
        }),
        createResponse(),
        next,
      );

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
