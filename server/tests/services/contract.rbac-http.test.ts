import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  verifyToken: vi.fn(),
  userFindUnique: vi.fn(),
  staffFindFirst: vi.fn(),
  createContract: vi.fn(),
  signContract: vi.fn(),
  getMyContracts: vi.fn(),
  updateStatus: vi.fn(),
  createTerminationRequest: vi.fn(),
  getTerminationRequests: vi.fn(),
  reviewTerminationRequest: vi.fn(),
  confirmDepositRefund: vi.fn(),
  signTerminationAgreement: vi.fn(),
  forceTerminateRequest: vi.fn(),
  createRenewalRequest: vi.fn(),
  getRenewalRequests: vi.fn(),
  respondRenewalRequest: vi.fn(),
}));

vi.mock('../../src/utils/jwt', () => ({
  verifyToken: mocks.verifyToken,
}));

vi.mock('../../src/config/db', () => ({
  default: {
    user: { findUnique: mocks.userFindUnique },
    staffMembership: { findFirst: mocks.staffFindFirst },
  },
}));

vi.mock('../../src/services/contract.service', () => ({
  contractService: {
    createContract: mocks.createContract,
    signContract: mocks.signContract,
    getMyContracts: mocks.getMyContracts,
    updateStatus: mocks.updateStatus,
  },
}));

vi.mock('../../src/services/contractLifecycle.service', () => ({
  contractLifecycleService: {
    createTerminationRequest: mocks.createTerminationRequest,
    getTerminationRequests: mocks.getTerminationRequests,
    reviewTerminationRequest: mocks.reviewTerminationRequest,
    confirmDepositRefund: mocks.confirmDepositRefund,
    signTerminationAgreement: mocks.signTerminationAgreement,
    forceTerminateRequest: mocks.forceTerminateRequest,
    createRenewalRequest: mocks.createRenewalRequest,
    getRenewalRequests: mocks.getRenewalRequests,
    respondRenewalRequest: mocks.respondRenewalRequest,
  },
}));

import contractRouter from '../../src/routes/contract.route';
import { errorHandler } from '../../src/middlewares/error.middleware';

const app = express();
app.use(express.json());
app.use('/api/v1/contracts', contractRouter);
app.use(errorHandler);

const ROOM_ID = '11111111-1111-4111-8111-111111111111';
const TENANT_ID = '22222222-2222-4222-8222-222222222222';
const CONTRACT_ID = '33333333-3333-4333-8333-333333333333';
const REQ_ID = '44444444-4444-4444-8444-444444444444';

const mockUser = (role: string, id: string, staff: { landlordId: string; permissions: string[] } | null = null) => {
  mocks.verifyToken.mockReturnValue({ id, role, av: 1, typ: 'access' });
  mocks.userFindUnique.mockResolvedValue({
    id,
    email: `${id}@rental.local`,
    fullName: id,
    phone: null,
    avatarUrl: null,
    role,
    isActive: true,
    isEmailVerified: true,
    authVersion: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    profile: null,
    kycSubmission: null,
  });
  mocks.staffFindFirst.mockResolvedValue(staff);
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe('Contract routes RBAC, Zod HTTP 400 & staff scope (DB-less)', () => {
  it('blocks TENANT and STAFF without APPOINTMENTS from POST /contracts (403)', async () => {
    mockUser('TENANT', 'tenant-1');
    const tenantRes = await request(app)
      .post('/api/v1/contracts')
      .set('Authorization', 'Bearer token')
      .send({});
    expect(tenantRes.status).toBe(403);

    mockUser('TENANT', 'staff-no-perm', { landlordId: 'landlord-1', permissions: ['INVOICES'] });
    const staffRes = await request(app)
      .post('/api/v1/contracts')
      .set('Authorization', 'Bearer token')
      .send({});
    expect(staffRes.status).toBe(403);
  });

  it('returns 400 (with errors[].field) for invalid contract body instead of SRS 422', async () => {
    mockUser('LANDLORD', 'landlord-1');
    const res = await request(app)
      .post('/api/v1/contracts')
      .set('Authorization', 'Bearer token')
      .send({
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        startDate: '2027-02-01',
        endDate: '2027-01-01',
        depositPaid: -100,
        monthlyRent: 5000000,
      });

    expect(res.status).toBe(400);
    expect(res.body.errors.map((e: { field: string }) => e.field)).toEqual(
      expect.arrayContaining(['endDate', 'depositPaid']),
    );
  });

  it('blocks LANDLORD from PATCH /:id/sign and TENANT from PATCH /:id/status (403)', async () => {
    mockUser('LANDLORD', 'landlord-1');
    const signRes = await request(app)
      .patch(`/api/v1/contracts/${CONTRACT_ID}/sign`)
      .set('Authorization', 'Bearer token');
    expect(signRes.status).toBe(403);

    mockUser('TENANT', 'tenant-1');
    const statusRes = await request(app)
      .patch(`/api/v1/contracts/${CONTRACT_ID}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'EXPIRED' });
    expect(statusRes.status).toBe(403);
  });

  it('blocks SUSPENDED and invalid status values on PATCH /:id/status with 400', async () => {
    mockUser('LANDLORD', 'landlord-1');
    const res = await request(app)
      .patch(`/api/v1/contracts/${CONTRACT_ID}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'SUSPENDED' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('status');
  });

  it('blocks LANDLORD from ADMIN review route (403) and rejects invalid query status (400)', async () => {
    mockUser('LANDLORD', 'landlord-1');
    const reviewRes = await request(app)
      .patch(`/api/v1/contracts/termination-requests/${REQ_ID}/review`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'APPROVED', reviewNote: 'Lý do đủ dài hơn 10 ký tự.' });
    expect(reviewRes.status).toBe(403);

    const queryRes = await request(app)
      .get('/api/v1/contracts/renewal-requests?status=INVALID')
      .set('Authorization', 'Bearer token');
    expect(queryRes.status).toBe(400);
  });

  it('[BUG] confirmDepositRefund passes tenant staff id (not landlordId) when ?scope=landlord is omitted', async () => {
    mockUser('TENANT', 'staff-tenant-1', { landlordId: 'landlord-1', permissions: ['APPOINTMENTS'] });
    mocks.confirmDepositRefund.mockResolvedValue({ id: REQ_ID, refundStatus: 'PAID' });

    await request(app)
      .patch(`/api/v1/contracts/termination-requests/${REQ_ID}/refund-paid`)
      .set('Authorization', 'Bearer token');

    // contract.controller.ts:137-143 dùng lifecycleActor(req).id thay vì resourceOwnerId(req)
    // nên thiếu ?scope=landlord sẽ truyền 'staff-tenant-1' và bị service chặn 403.
    expect(mocks.confirmDepositRefund).toHaveBeenCalledWith('staff-tenant-1', REQ_ID);

    mocks.confirmDepositRefund.mockClear();
    await request(app)
      .patch(`/api/v1/contracts/termination-requests/${REQ_ID}/refund-paid?scope=landlord`)
      .set('Authorization', 'Bearer token');
    expect(mocks.confirmDepositRefund).toHaveBeenCalledWith('landlord-1', REQ_ID);
  });
});
