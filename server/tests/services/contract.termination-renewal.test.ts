import { beforeEach, describe, expect, it, vi } from 'vitest';
import { contractLifecycleService } from '../../src/services/contractLifecycle.service';

const mocks = vi.hoisted(() => {
  const tx = {
    room: { findUnique: vi.fn(), updateMany: vi.fn() },
    post: { updateMany: vi.fn() },
    contract: { update: vi.fn(), updateMany: vi.fn(), findFirst: vi.fn() },
    roomOccupancyDeclaration: { updateMany: vi.fn() },
    contractRenewalRequest: { updateMany: vi.fn(), findUniqueOrThrow: vi.fn() },
    contractTerminationRequest: { updateMany: vi.fn(), update: vi.fn(), findUniqueOrThrow: vi.fn() },
  };
  return {
    tx,
    transaction: vi.fn(),
    contractFindUnique: vi.fn(),
    renewalFindFirst: vi.fn(),
    renewalFindUnique: vi.fn(),
    renewalFindMany: vi.fn(),
    renewalCreate: vi.fn(),
    terminationFindFirst: vi.fn(),
    terminationFindUnique: vi.fn(),
    terminationFindUniqueOrThrow: vi.fn(),
    terminationFindMany: vi.fn(),
    terminationCreate: vi.fn(),
    terminationUpdateMany: vi.fn(),
    userFindMany: vi.fn(),
    uploadPrivateImage: vi.fn(),
    deleteImage: vi.fn(),
    notifyUsers: vi.fn(),
    auditRecord: vi.fn(),
    cancelOpenDemand: vi.fn(),
    notifyCancelledDemand: vi.fn(),
    reopenLatestRentOutPost: vi.fn(),
    updateUserStatus: vi.fn(),
  };
});

vi.mock('../../src/config/db', () => ({
  default: {
    $transaction: mocks.transaction,
    contract: { findUnique: mocks.contractFindUnique },
    contractRenewalRequest: {
      findFirst: mocks.renewalFindFirst,
      findUnique: mocks.renewalFindUnique,
      findMany: mocks.renewalFindMany,
      create: mocks.renewalCreate,
    },
    contractTerminationRequest: {
      findFirst: mocks.terminationFindFirst,
      findUnique: mocks.terminationFindUnique,
      findUniqueOrThrow: mocks.terminationFindUniqueOrThrow,
      findMany: mocks.terminationFindMany,
      create: mocks.terminationCreate,
      updateMany: mocks.terminationUpdateMany,
    },
    user: { findMany: mocks.userFindMany },
  },
}));

vi.mock('../../src/services/storage.service', () => ({
  storageService: {
    uploadPrivateImage: mocks.uploadPrivateImage,
    deleteImage: mocks.deleteImage,
  },
}));

vi.mock('../../src/services/notification.service', () => ({
  notificationService: { notifyUsers: mocks.notifyUsers },
}));

vi.mock('../../src/services/audit.service', () => ({
  auditService: { record: mocks.auditRecord },
}));

vi.mock('../../src/services/roomDemand.service', () => ({
  roomDemandService: {
    cancelOpenDemand: mocks.cancelOpenDemand,
    notifyCancelledDemand: mocks.notifyCancelledDemand,
    reopenLatestRentOutPost: mocks.reopenLatestRentOutPost,
  },
}));

vi.mock('../../src/services/admin.service', () => ({
  adminService: { updateUserStatus: mocks.updateUserStatus },
}));

vi.mock('../../src/services/contractTerminationAttachment.service', () => ({
  mintContractTerminationAttachmentUrl: (id: string) => `https://signed.local/${id}`,
}));

const makeContract = (overrides: Record<string, unknown> = {}) => ({
  id: 'c-1',
  roomId: 'room-1',
  tenantId: 'tenant-1',
  status: 'ACTIVE',
  depositPaid: 5000000,
  endDate: new Date(Date.now() + 60 * 86400_000),
  room: { id: 'room-1', roomNumber: 'T-201', property: { landlordId: 'landlord-1' } },
  tenant: { id: 'tenant-1', fullName: 'Tenant One' },
  ...overrides,
});

const dummyFile = {
  originalname: 'evidence.png',
  mimetype: 'image/png',
  size: 1024,
  buffer: Buffer.from('png'),
} as Express.Multer.File;

beforeEach(() => {
  vi.resetAllMocks();
  mocks.transaction.mockImplementation(async (cb: (tx: unknown) => unknown) => cb(mocks.tx));
  mocks.notifyUsers.mockResolvedValue({});
  mocks.auditRecord.mockResolvedValue(undefined);
  mocks.userFindMany.mockResolvedValue([{ id: 'admin-1' }]);
  mocks.uploadPrivateImage.mockResolvedValue('private/evidence-1');
  mocks.deleteImage.mockResolvedValue(undefined);
  mocks.cancelOpenDemand.mockResolvedValue({ rentalRequests: [], appointments: [] });
  mocks.notifyCancelledDemand.mockResolvedValue(undefined);
  mocks.reopenLatestRentOutPost.mockResolvedValue(undefined);
  mocks.tx.post.updateMany.mockResolvedValue({ count: 0 });
  mocks.tx.roomOccupancyDeclaration.updateMany.mockResolvedValue({ count: 0 });
  mocks.tx.contract.updateMany.mockResolvedValue({ count: 1 });
  mocks.tx.contract.findFirst.mockResolvedValue(null);
});

describe('contractLifecycleService - Renewal requests', () => {
  it('creates a PENDING renewal request when proposedEndDate is after current endDate', async () => {
    const proposedEndDate = new Date(Date.now() + 400 * 86400_000);
    mocks.contractFindUnique.mockResolvedValue(makeContract());
    mocks.renewalFindFirst.mockResolvedValue(null);
    mocks.renewalCreate.mockResolvedValue({
      id: 'ren-1',
      status: 'PENDING',
      proposedEndDate,
    });

    const res = await contractLifecycleService.createRenewalRequest(
      { id: 'tenant-1', role: 'TENANT' },
      'c-1',
      { proposedEndDate, proposedMonthlyRent: 5200000, note: 'Gia hạn 1 năm' },
    );
    expect(res.status).toBe('PENDING');
  });

  it('rejects renewal with proposedEndDate in the past or <= current endDate (400)', async () => {
    mocks.contractFindUnique.mockResolvedValue(makeContract());
    mocks.renewalFindFirst.mockResolvedValue(null);

    await expect(
      contractLifecycleService.createRenewalRequest(
        { id: 'tenant-1', role: 'TENANT' },
        'c-1',
        { proposedEndDate: new Date(Date.now() - 86400_000) },
      ),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects renewal on indefinite contract (400 CONTRACT_INDEFINITE) and duplicate pending (409)', async () => {
    mocks.contractFindUnique.mockResolvedValue(makeContract({ endDate: null }));
    await expect(
      contractLifecycleService.createRenewalRequest({ id: 'tenant-1', role: 'TENANT' }, 'c-1', {}),
    ).rejects.toMatchObject({ statusCode: 400, code: 'CONTRACT_INDEFINITE' });

    mocks.contractFindUnique.mockResolvedValue(makeContract());
    mocks.renewalFindFirst.mockResolvedValue({ id: 'ren-pending' });
    await expect(
      contractLifecycleService.createRenewalRequest({ id: 'tenant-1', role: 'TENANT' }, 'c-1', {}),
    ).rejects.toMatchObject({ statusCode: 409, code: 'RENEWAL_PENDING' });
  });

  it('declines renewal without modifying contract', async () => {
    mocks.renewalFindUnique.mockResolvedValue({
      id: 'ren-1',
      contractId: 'c-1',
      requestedById: 'tenant-1',
      status: 'PENDING',
      proposedEndDate: new Date(Date.now() + 365 * 86400_000),
      contract: makeContract(),
    });
    mocks.tx.contractRenewalRequest.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.contractRenewalRequest.findUniqueOrThrow.mockResolvedValue({
      id: 'ren-1',
      status: 'DECLINED',
    });

    const res = await contractLifecycleService.respondRenewalRequest(
      { id: 'landlord-1', role: 'LANDLORD' },
      'ren-1',
      { status: 'DECLINED', note: 'Không đồng ý' },
    );
    expect(res.status).toBe('DECLINED');
    expect(mocks.tx.contract.update).not.toHaveBeenCalled();
  });

  it('prevents self-response (403) and second response (409 RENEWAL_ALREADY_RESPONDED)', async () => {
    mocks.renewalFindUnique.mockResolvedValue({
      id: 'ren-1',
      contractId: 'c-1',
      requestedById: 'tenant-1',
      status: 'PENDING',
      contract: makeContract(),
    });
    await expect(
      contractLifecycleService.respondRenewalRequest(
        { id: 'tenant-1', role: 'TENANT' },
        'ren-1',
        { status: 'APPROVED' },
      ),
    ).rejects.toMatchObject({ statusCode: 403 });

    mocks.renewalFindUnique.mockResolvedValue({
      id: 'ren-1',
      contractId: 'c-1',
      requestedById: 'tenant-1',
      status: 'APPROVED',
      contract: makeContract(),
    });
    await expect(
      contractLifecycleService.respondRenewalRequest(
        { id: 'landlord-1', role: 'LANDLORD' },
        'ren-1',
        { status: 'DECLINED' },
      ),
    ).rejects.toMatchObject({ statusCode: 409, code: 'RENEWAL_ALREADY_RESPONDED' });
  });

  it('re-claims AVAILABLE room when approving renewal for EXPIRED contract', async () => {
    const proposedEndDate = new Date(Date.now() + 365 * 86400_000);
    mocks.renewalFindUnique.mockResolvedValue({
      id: 'ren-1',
      contractId: 'c-1',
      requestedById: 'tenant-1',
      status: 'PENDING',
      proposedEndDate,
      proposedMonthlyRent: 5500000,
      contract: makeContract({ status: 'EXPIRED' }),
    });
    mocks.tx.contractRenewalRequest.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.room.findUnique.mockResolvedValue({ status: 'AVAILABLE' });
    mocks.tx.room.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.contract.update.mockResolvedValue({ id: 'c-1' });
    mocks.tx.contractRenewalRequest.findUniqueOrThrow.mockResolvedValue({
      id: 'ren-1',
      status: 'APPROVED',
    });

    await contractLifecycleService.respondRenewalRequest(
      { id: 'landlord-1', role: 'LANDLORD' },
      'ren-1',
      { status: 'APPROVED' },
    );

    expect(mocks.tx.room.updateMany).toHaveBeenCalledWith({
      where: { id: 'room-1', status: 'AVAILABLE' },
      data: { status: 'RENTED' },
    });
    expect(mocks.tx.contract.update).toHaveBeenCalledWith({
      where: { id: 'c-1' },
      data: expect.objectContaining({ status: 'ACTIVE', monthlyRent: 5500000, expiryNotified: false }),
    });
  });

  it('filters getRenewalRequests by status and scopes by landlord/tenant', async () => {
    mocks.renewalFindMany.mockResolvedValue([]);
    await contractLifecycleService.getRenewalRequests({ id: 'landlord-1', role: 'LANDLORD' }, 'PENDING');
    expect(mocks.renewalFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: 'PENDING',
          contract: { room: { property: { landlordId: 'landlord-1' } } },
        },
      }),
    );
  });
});

describe('contractLifecycleService - Termination & deposit refund', () => {
  it('rejects termination creation without evidence images (400)', async () => {
    await expect(
      contractLifecycleService.createTerminationRequest(
        { id: 'tenant-1', role: 'TENANT' },
        'c-1',
        { reason: 'MUTUAL_AGREEMENT', details: 'Chi tiết hợp lệ dài hơn hai mươi ký tự.' },
        [],
      ),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('enforces role-specific termination reasons (403 TERMINATION_REASON_FORBIDDEN)', async () => {
    mocks.contractFindUnique.mockResolvedValue(makeContract());
    await expect(
      contractLifecycleService.createTerminationRequest(
        { id: 'landlord-1', role: 'LANDLORD' },
        'c-1',
        { reason: 'LANDLORD_VIOLATION', details: 'Chủ trọ tự báo vi phạm chính mình.' },
        [dummyFile],
      ),
    ).rejects.toMatchObject({ statusCode: 403, code: 'TERMINATION_REASON_FORBIDDEN' });

    await expect(
      contractLifecycleService.createTerminationRequest(
        { id: 'tenant-1', role: 'TENANT' },
        'c-1',
        { reason: 'TENANT_VIOLATION', details: 'Người thuê báo lỗi vi phạm của người thuê.' },
        [dummyFile],
      ),
    ).rejects.toMatchObject({ statusCode: 403, code: 'TERMINATION_REASON_FORBIDDEN' });
  });

  it('creates PENDING termination request with signed attachment URLs', async () => {
    mocks.contractFindUnique.mockResolvedValue(makeContract());
    mocks.terminationFindFirst.mockResolvedValue(null);
    mocks.terminationCreate.mockResolvedValue({
      id: 'term-1',
      status: 'PENDING',
      attachments: [{ id: 'att-1', fileRef: 'private/evidence-1' }],
      contract: makeContract(),
    });

    const res = await contractLifecycleService.createTerminationRequest(
      { id: 'tenant-1', role: 'TENANT' },
      'c-1',
      { reason: 'LANDLORD_VIOLATION', details: 'Chủ trọ vi phạm điều khoản dài hơn 20 ký tự.' },
      [dummyFile],
    );
    expect(res.status).toBe('PENDING');
    expect(res.attachments[0].url).toBe('https://signed.local/att-1');
  });

  it('scopes getTerminationRequests to exclude outsiders', async () => {
    mocks.terminationFindMany.mockResolvedValue([]);
    await contractLifecycleService.getTerminationRequests({ id: 'outsider-1', role: 'TENANT' }, 'PENDING');
    expect(mocks.terminationFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: 'PENDING',
          OR: [{ requestedById: 'outsider-1' }, { contract: { tenantId: 'outsider-1' } }],
        },
      }),
    );
  });

  it('enforces full refund on LANDLORD_VIOLATION and sets refundStatus=PENDING on APPROVED', async () => {
    const baseReq = {
      id: 'term-1',
      contractId: 'c-1',
      status: 'PENDING',
      reason: 'LANDLORD_VIOLATION',
      depositRefundAmount: 5000000,
      attachments: [],
      contract: makeContract(),
    };
    mocks.terminationFindUnique.mockResolvedValue(baseReq);

    await expect(
      contractLifecycleService.reviewTerminationRequest(
        { id: 'admin-1', role: 'ADMIN' },
        'term-1',
        { status: 'APPROVED', reviewNote: 'Duyệt hoàn một nửa cọc', refundAmount: 2500000 },
      ),
    ).rejects.toMatchObject({ statusCode: 400, code: 'DEPOSIT_REFUND_REQUIRED' });

    mocks.tx.contractTerminationRequest.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.contractTerminationRequest.findUniqueOrThrow.mockResolvedValue({
      ...baseReq,
      status: 'APPROVED',
      refundStatus: 'PENDING',
      depositRefundAmount: 5000000,
    });

    const approved = await contractLifecycleService.reviewTerminationRequest(
      { id: 'admin-1', role: 'ADMIN' },
      'term-1',
      { status: 'APPROVED', reviewNote: 'Admin duyệt chấm dứt hợp đồng hoàn đủ cọc.' },
    );
    expect(approved.status).toBe('APPROVED');
    expect(approved.refundStatus).toBe('PENDING');
  });

  it('terminates contract and releases room only after both landlord and tenant sign', async () => {
    const baseReq = {
      id: 'term-1',
      contractId: 'c-1',
      status: 'APPROVED',
      reviewNote: 'Admin duyệt',
      landlordSignedAt: new Date(),
      tenantSignedAt: null,
      attachments: [],
      contract: makeContract(),
    };
    mocks.terminationFindUnique.mockResolvedValue(baseReq);
    mocks.tx.contractTerminationRequest.update.mockResolvedValue({
      ...baseReq,
      tenantSignedAt: new Date(),
    });
    mocks.tx.room.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.contractTerminationRequest.findUniqueOrThrow.mockResolvedValue({
      ...baseReq,
      tenantSignedAt: new Date(),
      contract: makeContract({ status: 'TERMINATED' }),
    });

    const res = await contractLifecycleService.signTerminationAgreement(
      { id: 'tenant-1', role: 'TENANT' },
      'term-1',
    );
    expect(res.contract.status).toBe('TERMINATED');
    expect(mocks.tx.room.updateMany).toHaveBeenCalledWith({
      where: { id: 'room-1', status: 'RENTED' },
      data: { status: 'AVAILABLE' },
    });
  });

  it('[BUG] rejects ADMIN on signTerminationAgreement with 403 even though route allows ADMIN', async () => {
    mocks.terminationFindUnique.mockResolvedValue({
      id: 'term-1',
      status: 'APPROVED',
      reviewNote: 'Admin duyệt',
      attachments: [],
      contract: makeContract(),
    });
    await expect(
      contractLifecycleService.signTerminationAgreement({ id: 'admin-1', role: 'ADMIN' }, 'term-1'),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('allows ADMIN forceTerminateRequest (banTarget NONE) and rejects non-ADMIN / short note', async () => {
    await expect(
      contractLifecycleService.forceTerminateRequest(
        { id: 'landlord-1', role: 'LANDLORD' },
        'term-1',
        { reviewNote: 'Không phải admin' },
      ),
    ).rejects.toMatchObject({ statusCode: 403 });

    await expect(
      contractLifecycleService.forceTerminateRequest(
        { id: 'admin-1', role: 'ADMIN' },
        'term-1',
        { reviewNote: '1234' },
      ),
    ).rejects.toMatchObject({ statusCode: 400 });

    const req = {
      id: 'term-1',
      contractId: 'c-1',
      status: 'PENDING',
      reason: 'MUTUAL_AGREEMENT',
      depositRefundAmount: 5000000,
      refundStatus: 'NOT_REQUIRED',
      reviewedAt: null,
      attachments: [],
      contract: makeContract(),
    };
    mocks.terminationFindUnique.mockResolvedValue(req);
    mocks.tx.contractTerminationRequest.update.mockResolvedValue(req);
    mocks.tx.room.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.contractTerminationRequest.findUniqueOrThrow.mockResolvedValue({
      ...req,
      status: 'APPROVED',
      refundStatus: 'PENDING',
      contract: makeContract({ status: 'TERMINATED' }),
    });
    mocks.terminationFindUniqueOrThrow.mockResolvedValue({
      ...req,
      status: 'APPROVED',
      refundStatus: 'PENDING',
      contract: makeContract({ status: 'TERMINATED' }),
    });

    const res = await contractLifecycleService.forceTerminateRequest(
      { id: 'admin-1', role: 'ADMIN' },
      'term-1',
      { reviewNote: 'Cưỡng chế hủy hợp đồng test', banTarget: 'NONE' },
    );
    expect(res.contract.status).toBe('TERMINATED');
    expect(mocks.updateUserStatus).not.toHaveBeenCalled();
  });

  it('confirms deposit refund PENDING -> PAID for landlord and blocks non-owner', async () => {
    const req = {
      id: 'term-1',
      contractId: 'c-1',
      status: 'APPROVED',
      refundStatus: 'PENDING',
      depositRefundAmount: 5000000,
      attachments: [],
      contract: makeContract(),
    };
    mocks.terminationFindUnique.mockResolvedValue(req);

    await expect(
      contractLifecycleService.confirmDepositRefund('landlord-other', 'term-1'),
    ).rejects.toMatchObject({ statusCode: 403 });

    mocks.terminationUpdateMany.mockResolvedValue({ count: 1 });
    mocks.terminationFindUniqueOrThrow.mockResolvedValue({
      ...req,
      refundStatus: 'PAID',
      refundPaidAt: new Date(),
    });

    const res = await contractLifecycleService.confirmDepositRefund('landlord-1', 'term-1');
    expect(res.refundStatus).toBe('PAID');
  });
});
