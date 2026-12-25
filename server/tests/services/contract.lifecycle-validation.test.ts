import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  contractRenewalQuerySchema,
  contractRenewalRespondSchema,
  contractRenewalSchema,
  contractSchema,
  contractStatusSchema,
  contractTerminationQuerySchema,
  contractTerminationReviewSchema,
  contractTerminationSchema,
} from '../../src/validations/resource.validation';
import { contractService } from '../../src/services/contract.service';

const mocks = vi.hoisted(() => {
  const tx = {
    room: { updateMany: vi.fn(), findUnique: vi.fn() },
    post: { updateMany: vi.fn() },
    contract: { findFirst: vi.fn(), create: vi.fn(), updateMany: vi.fn(), findUniqueOrThrow: vi.fn() },
    rentalRequest: { updateMany: vi.fn() },
    roomOccupancyDeclaration: { updateMany: vi.fn() },
  };
  return {
    tx,
    transaction: vi.fn(),
    roomFindFirst: vi.fn(),
    contractFindFirst: vi.fn(),
    contractFindUnique: vi.fn(),
    contractFindMany: vi.fn(),
    userFindUnique: vi.fn(),
    userFindMany: vi.fn(),
    rentalRequestFindFirst: vi.fn(),
    occupancyFindMany: vi.fn(),
    assertKycApproved: vi.fn(),
    loadKycState: vi.fn(),
    notifyCreate: vi.fn(),
    auditRecord: vi.fn(),
    cancelOpenDemand: vi.fn(),
    notifyCancelledDemand: vi.fn(),
    reopenLatestRentOutPost: vi.fn(),
    checkAndNotifyExpiringContracts: vi.fn(),
  };
});

vi.mock('../../src/config/db', () => ({
  default: {
    $transaction: mocks.transaction,
    room: { findFirst: mocks.roomFindFirst },
    contract: {
      findFirst: mocks.contractFindFirst,
      findUnique: mocks.contractFindUnique,
      findMany: mocks.contractFindMany,
    },
    user: { findUnique: mocks.userFindUnique, findMany: mocks.userFindMany },
    rentalRequest: { findFirst: mocks.rentalRequestFindFirst },
    roomOccupancyDeclaration: { findMany: mocks.occupancyFindMany },
  },
}));

vi.mock('../../src/services/kycGate.service', () => ({
  assertKycApproved: mocks.assertKycApproved,
  loadKycState: mocks.loadKycState,
  TENANT_KYC_REQUIRED: 'TENANT_KYC_REQUIRED',
}));

vi.mock('../../src/services/notification.service', () => ({
  notificationService: { createNotification: mocks.notifyCreate },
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

vi.mock('../../src/services/contractLifecycle.service', () => ({
  contractLifecycleService: {
    checkAndNotifyExpiringContracts: mocks.checkAndNotifyExpiringContracts,
  },
}));

const ROOM_ID = '11111111-1111-4111-8111-111111111111';
const TENANT_ID = '22222222-2222-4222-8222-222222222222';

const isoDaysFromNow = (days: number) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.transaction.mockImplementation(async (cb: (tx: unknown) => unknown) => cb(mocks.tx));
  mocks.notifyCreate.mockResolvedValue({});
  mocks.auditRecord.mockResolvedValue(undefined);
  mocks.cancelOpenDemand.mockResolvedValue({ rentalRequests: [], appointments: [] });
  mocks.notifyCancelledDemand.mockResolvedValue(undefined);
  mocks.reopenLatestRentOutPost.mockResolvedValue(undefined);
  mocks.checkAndNotifyExpiringContracts.mockResolvedValue(undefined);
  mocks.loadKycState.mockResolvedValue({ status: 'APPROVED' });
  mocks.assertKycApproved.mockReturnValue(undefined);
  mocks.tx.post.updateMany.mockResolvedValue({ count: 0 });
  mocks.tx.roomOccupancyDeclaration.updateMany.mockResolvedValue({ count: 0 });
  mocks.tx.contract.updateMany.mockResolvedValue({ count: 1 });
});

describe('Contract Zod schemas (resource.validation.ts)', () => {
  it('accepts valid contractSchema payload', () => {
    const parsed = contractSchema.safeParse({
      roomId: ROOM_ID,
      tenantId: TENANT_ID,
      startDate: isoDaysFromNow(1),
      endDate: isoDaysFromNow(365),
      depositPaid: 5000000,
      monthlyRent: 5000000,
      terms: 'Điều khoản hợp lệ',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects endDate <= startDate', () => {
    const sameDay = isoDaysFromNow(5);
    const parsed = contractSchema.safeParse({
      roomId: ROOM_ID,
      tenantId: TENANT_ID,
      startDate: sameDay,
      endDate: sameDay,
      depositPaid: 5000000,
      monthlyRent: 5000000,
    });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues.some((i) => i.path.join('.') === 'endDate')).toBe(true);
  });

  it('rejects contract duration longer than 5 years', () => {
    const parsed = contractSchema.safeParse({
      roomId: ROOM_ID,
      tenantId: TENANT_ID,
      startDate: isoDaysFromNow(1),
      endDate: isoDaysFromNow(365 * 5 + 2),
      depositPaid: 5000000,
      monthlyRent: 5000000,
    });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues.some((i) => i.message.includes('5 năm'))).toBe(true);
  });

  it('rejects negative depositPaid and monthlyRent', () => {
    const parsed = contractSchema.safeParse({
      roomId: ROOM_ID,
      tenantId: TENANT_ID,
      startDate: isoDaysFromNow(1),
      endDate: isoDaysFromNow(30),
      depositPaid: -1,
      monthlyRent: -500000,
    });
    expect(parsed.success).toBe(false);
    const fields = parsed.error?.issues.map((i) => i.path.join('.')) ?? [];
    expect(fields).toContain('depositPaid');
    expect(fields).toContain('monthlyRent');
  });

  it('contractStatusSchema allows 4 statuses and rejects INVALID and SUSPENDED', () => {
    expect(contractStatusSchema.safeParse({ status: 'PENDING' }).success).toBe(true);
    expect(contractStatusSchema.safeParse({ status: 'ACTIVE' }).success).toBe(true);
    expect(contractStatusSchema.safeParse({ status: 'EXPIRED' }).success).toBe(true);
    expect(contractStatusSchema.safeParse({ status: 'TERMINATED' }).success).toBe(true);
    expect(contractStatusSchema.safeParse({ status: 'INVALID' }).success).toBe(false);
    // [NOTE]: Prisma enum ContractStatus có SUSPENDED nhưng Zod contractStatusSchema chưa cho phép.
    expect(contractStatusSchema.safeParse({ status: 'SUSPENDED' }).success).toBe(false);
  });

  it('validates contractTerminationSchema details >= 20 chars and effectiveDate not in past', () => {
    expect(
      contractTerminationSchema.safeParse({
        reason: 'MUTUAL_AGREEMENT',
        details: 'Quá ngắn',
      }).success,
    ).toBe(false);

    expect(
      contractTerminationSchema.safeParse({
        reason: 'MUTUAL_AGREEMENT',
        details: 'Chi tiết chấm dứt hợp đồng dài hơn hai mươi ký tự.',
        requestedEffectiveDate: isoDaysFromNow(-2),
      }).success,
    ).toBe(false);

    expect(
      contractTerminationSchema.safeParse({
        reason: 'LANDLORD_VIOLATION',
        details: 'Chi tiết chấm dứt hợp đồng dài hơn hai mươi ký tự.',
        requestedEffectiveDate: isoDaysFromNow(0),
      }).success,
    ).toBe(true);
  });

  it('validates contractTerminationReviewSchema and query/renewal schemas', () => {
    expect(
      contractTerminationReviewSchema.safeParse({ status: 'APPROVED', reviewNote: 'ngắn' }).success,
    ).toBe(false);
    expect(
      contractTerminationReviewSchema.safeParse({
        status: 'REJECTED',
        reviewNote: 'Bằng chứng chưa đủ thuyết phục để duyệt.',
      }).success,
    ).toBe(true);
    expect(contractTerminationQuerySchema.safeParse({ status: 'CANCELLED' }).success).toBe(true);
    expect(contractTerminationQuerySchema.safeParse({ status: 'UNKNOWN' }).success).toBe(false);
    expect(contractRenewalQuerySchema.safeParse({ status: 'DECLINED' }).success).toBe(true);
    expect(contractRenewalQuerySchema.safeParse({ status: 'REJECTED' }).success).toBe(false);
    expect(contractRenewalRespondSchema.safeParse({ status: 'APPROVED' }).success).toBe(true);
    expect(contractRenewalRespondSchema.safeParse({ status: 'CANCELLED' }).success).toBe(false);
    expect(contractRenewalSchema.safeParse({ proposedEndDate: null, proposedMonthlyRent: 4500000 }).success).toBe(true);
  });
});

describe('contractService.createContract (DB-less)', () => {
  const baseRoom = {
    id: ROOM_ID,
    roomNumber: 'P-TEST',
    status: 'AVAILABLE',
    priceMonthly: 5000000,
    depositAmount: 5000000,
    property: { landlordId: 'landlord-1' },
  };

  it('creates a PENDING contract and claims room as RENTED immediately', async () => {
    mocks.roomFindFirst.mockResolvedValue(baseRoom);
    mocks.contractFindFirst.mockResolvedValue(null);
    mocks.rentalRequestFindFirst.mockResolvedValue(null);
    mocks.userFindUnique.mockResolvedValue({ id: TENANT_ID, role: 'TENANT', isActive: true });
    mocks.tx.contract.findFirst.mockResolvedValue(null);
    mocks.tx.room.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.contract.create.mockResolvedValue({
      id: 'contract-new',
      status: 'PENDING',
      room: { roomNumber: 'P-TEST' },
    });

    const result = await contractService.createContract('landlord-1', {
      roomId: ROOM_ID,
      tenantId: TENANT_ID,
      startDate: new Date('2026-12-25'),
      endDate: new Date('2027-12-25'),
      depositPaid: 5000000,
      monthlyRent: 5000000,
    });

    expect(result.status).toBe('PENDING');
    expect(mocks.tx.room.updateMany).toHaveBeenCalledWith({
      where: { id: ROOM_ID, status: 'AVAILABLE' },
      data: { status: 'RENTED' },
    });
    expect(mocks.tx.post.updateMany).toHaveBeenCalled();
    expect(mocks.auditRecord).toHaveBeenCalledWith(expect.objectContaining({ action: 'CONTRACT_CREATED' }));
  });

  it('rejects self-renting by landlord (400)', async () => {
    mocks.roomFindFirst.mockResolvedValue(baseRoom);
    await expect(
      contractService.createContract('landlord-1', {
        roomId: ROOM_ID,
        tenantId: 'landlord-1',
        startDate: new Date(),
        depositPaid: 0,
        monthlyRent: 5000000,
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects creating contract for another landlord room (403)', async () => {
    mocks.roomFindFirst.mockResolvedValue(baseRoom);
    await expect(
      contractService.createContract('landlord-other', {
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        startDate: new Date(),
        depositPaid: 0,
        monthlyRent: 5000000,
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('rejects missing room (404)', async () => {
    mocks.roomFindFirst.mockResolvedValue(null);
    await expect(
      contractService.createContract('landlord-1', {
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        startDate: new Date(),
        depositPaid: 0,
        monthlyRent: 5000000,
      }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('rejects when room already has PENDING/ACTIVE contract (400 ROOM_ALREADY_RENTED)', async () => {
    mocks.roomFindFirst.mockResolvedValue(baseRoom);
    mocks.contractFindFirst.mockResolvedValue({ id: 'existing-c' });

    await expect(
      contractService.createContract('landlord-1', {
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        startDate: new Date(),
        depositPaid: 5000000,
        monthlyRent: 5000000,
      }),
    ).rejects.toMatchObject({ statusCode: 400, code: 'ROOM_ALREADY_RENTED' });
  });

  it('returns 409 when a concurrent transaction creates a contract first', async () => {
    mocks.roomFindFirst.mockResolvedValue(baseRoom);
    mocks.contractFindFirst.mockResolvedValue(null);
    mocks.rentalRequestFindFirst.mockResolvedValue(null);
    mocks.userFindUnique.mockResolvedValue({ id: TENANT_ID, role: 'TENANT', isActive: true });
    mocks.tx.contract.findFirst.mockResolvedValue({ id: 'race-c' });

    await expect(
      contractService.createContract('landlord-1', {
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        startDate: new Date(),
        depositPaid: 5000000,
        monthlyRent: 5000000,
      }),
    ).rejects.toMatchObject({ statusCode: 409, code: 'ROOM_ALREADY_RENTED' });
  });
});

describe('contractService.signContract extra branches', () => {
  it('returns 404 when contract does not exist', async () => {
    mocks.contractFindUnique.mockResolvedValue(null);
    await expect(contractService.signContract(TENANT_ID, 'missing-id')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('returns 409 when tenant signs a second time', async () => {
    mocks.contractFindUnique.mockResolvedValue({
      id: 'c-1',
      tenantId: TENANT_ID,
      status: 'ACTIVE',
      tenantSignedAt: new Date(),
    });
    await expect(contractService.signContract(TENANT_ID, 'c-1')).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('returns 400 when contract status cannot be signed', async () => {
    mocks.contractFindUnique.mockResolvedValue({
      id: 'c-1',
      tenantId: TENANT_ID,
      status: 'TERMINATED',
      tenantSignedAt: null,
    });
    await expect(contractService.signContract(TENANT_ID, 'c-1')).rejects.toMatchObject({
      statusCode: 400,
    });
  });
});

describe('contractService.updateStatus & getMyContracts (DB-less)', () => {
  const baseContract = {
    id: 'c-1',
    roomId: ROOM_ID,
    tenantId: TENANT_ID,
    status: 'ACTIVE' as const,
    endDate: new Date('2020-01-01T00:00:00.000Z'),
    tenantSignedAt: new Date('2019-01-01T00:00:00.000Z'),
    room: { id: ROOM_ID, roomNumber: '101', property: { landlordId: 'landlord-1' } },
  };

  it('transitions ACTIVE -> EXPIRED when past endDate and releases room to AVAILABLE', async () => {
    mocks.contractFindUnique.mockResolvedValue(baseContract);
    mocks.tx.contract.findFirst.mockResolvedValue(null);
    mocks.tx.room.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.contract.findUniqueOrThrow.mockResolvedValue({ ...baseContract, status: 'EXPIRED' });

    const res = await contractService.updateStatus('landlord-1', 'c-1', 'EXPIRED');
    expect(res.status).toBe('EXPIRED');
    expect(mocks.tx.room.updateMany).toHaveBeenCalledWith({
      where: { id: ROOM_ID, status: 'RENTED' },
      data: { status: 'AVAILABLE' },
    });
    expect(mocks.reopenLatestRentOutPost).toHaveBeenCalled();
  });

  it('blocks direct ACTIVE -> TERMINATED with 400 TERMINATION_REQUIRES_ADMIN', async () => {
    mocks.contractFindUnique.mockResolvedValue(baseContract);
    await expect(
      contractService.updateStatus('landlord-1', 'c-1', 'TERMINATED'),
    ).rejects.toMatchObject({ statusCode: 400, code: 'TERMINATION_REQUIRES_ADMIN' });
  });

  it('blocks EXPIRED before endDate and for indefinite contracts (400)', async () => {
    mocks.contractFindUnique.mockResolvedValue({
      ...baseContract,
      endDate: new Date(Date.now() + 30 * 86400_000),
    });
    await expect(
      contractService.updateStatus('landlord-1', 'c-1', 'EXPIRED'),
    ).rejects.toMatchObject({ statusCode: 400 });

    mocks.contractFindUnique.mockResolvedValue({ ...baseContract, endDate: null });
    await expect(
      contractService.updateStatus('landlord-1', 'c-1', 'EXPIRED'),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects activating PENDING contract without tenant signature (400 TENANT_SIGNATURE_REQUIRED)', async () => {
    mocks.contractFindUnique.mockResolvedValue({
      ...baseContract,
      status: 'PENDING',
      tenantSignedAt: null,
    });
    await expect(
      contractService.updateStatus('landlord-1', 'c-1', 'ACTIVE'),
    ).rejects.toMatchObject({ statusCode: 400, code: 'TENANT_SIGNATURE_REQUIRED' });
  });

  it('rejects status update by another landlord (403) and invalid transition from TERMINATED (400)', async () => {
    mocks.contractFindUnique.mockResolvedValue(baseContract);
    await expect(
      contractService.updateStatus('landlord-other', 'c-1', 'EXPIRED'),
    ).rejects.toMatchObject({ statusCode: 403 });

    mocks.contractFindUnique.mockResolvedValue({ ...baseContract, status: 'TERMINATED' });
    await expect(
      contractService.updateStatus('landlord-1', 'c-1', 'ACTIVE'),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('scopes getMyContracts strictly to landlordId (prevents IDOR)', async () => {
    mocks.contractFindMany.mockResolvedValue([]);
    await contractService.getMyContracts('landlord-other', 'LANDLORD');

    expect(mocks.contractFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { room: { property: { landlordId: 'landlord-other' } } },
      }),
    );
  });

  it('derives isExpired=true for overdue ACTIVE contracts and rejects unknown role (403)', async () => {
    mocks.contractFindMany.mockResolvedValue([
      {
        id: 'c-old',
        tenantId: TENANT_ID,
        originalTenantId: null,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2025-01-01'),
        status: 'ACTIVE',
        room: { occupancyDeclarations: [] },
        tenant: { id: TENANT_ID, fullName: 'Tenant', isActive: true },
      },
    ]);
    const list = await contractService.getMyContracts('admin-1', 'ADMIN');
    expect(list[0].isExpired).toBe(true);

    await expect(contractService.getMyContracts('u-1', 'GUEST')).rejects.toMatchObject({
      statusCode: 403,
    });
  });
});
