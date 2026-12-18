import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * K0H2-4: Kiểm chứng vòng đời ẩn/hiện tin đăng gắn với Thuê phòng & Hợp đồng:
 * - Có người thuê (duyệt yêu cầu thuê / lập hợp đồng / kích hoạt hợp đồng) -> bài chuyển CLOSED (ẩn)
 * - Chấm dứt / hết hạn hợp đồng -> bài RENT_OUT gần nhất nhảy lại APPROVED (hiện lại)
 * - Kiểm tra các biên: không mở lại FIND_ROOMMATE, không mở lại khi tác giả bị khóa,
 *   không mở lại khi còn hợp đồng khác giữ phòng, và ghi nhận các case lỗi phát hiện.
 */
const mocks = vi.hoisted(() => ({
  txRoomFindUnique: vi.fn(),
  txRoomUpdateMany: vi.fn(),
  txPostFindFirst: vi.fn(),
  txPostUpdateMany: vi.fn(),
  txContractFindFirst: vi.fn(),
  txContractCreate: vi.fn(),
  txContractUpdateMany: vi.fn(),
  txContractFindUniqueOrThrow: vi.fn(),
  txRentalRequestUpdate: vi.fn(),
  txOccupancyUpdateMany: vi.fn(),
  txUserUpdate: vi.fn(),
  txRefreshTokenUpdateMany: vi.fn(),

  roomFindFirst: vi.fn(),
  contractFindFirst: vi.fn(),
  contractFindUnique: vi.fn(),
  contractFindMany: vi.fn(),
  rentalRequestFindFirst: vi.fn(),
  rentalRequestFindUnique: vi.fn(),
  userFindUnique: vi.fn(),
  kycFindUnique: vi.fn(),
  loadKycState: vi.fn(),
  assertKycApproved: vi.fn(),
  cancelOpenDemand: vi.fn(),
  notifyCancelledDemand: vi.fn(),
  createNotification: vi.fn(),
  recordAudit: vi.fn(),
  invalidateUserSockets: vi.fn(),
}));

const txClient = {
  $queryRaw: vi.fn(async () => [{ id: 'user-1', role: 'LANDLORD', is_active: true }]),
  room: {
    findUnique: mocks.txRoomFindUnique,
    updateMany: mocks.txRoomUpdateMany,
  },
  post: {
    findFirst: mocks.txPostFindFirst,
    updateMany: mocks.txPostUpdateMany,
  },
  contract: {
    findFirst: mocks.txContractFindFirst,
    create: mocks.txContractCreate,
    updateMany: mocks.txContractUpdateMany,
    findUniqueOrThrow: mocks.txContractFindUniqueOrThrow,
  },
  rentalRequest: {
    update: mocks.txRentalRequestUpdate,
  },
  roomOccupancyDeclaration: {
    updateMany: mocks.txOccupancyUpdateMany,
  },
  user: {
    update: mocks.txUserUpdate,
  },
  refreshToken: {
    updateMany: mocks.txRefreshTokenUpdateMany,
  },
};

vi.mock('../../src/config/db', () => ({
  default: {
    $transaction: vi.fn(async (cb: (tx: typeof txClient) => unknown) => cb(txClient)),
    $queryRaw: vi.fn(async () => [{ id: 'user-1', role: 'LANDLORD', is_active: true }]),
    room: { findFirst: mocks.roomFindFirst },
    contract: {
      findFirst: mocks.contractFindFirst,
      findUnique: mocks.contractFindUnique,
      findMany: mocks.contractFindMany,
    },
    rentalRequest: {
      findFirst: mocks.rentalRequestFindFirst,
      findUnique: mocks.rentalRequestFindUnique,
    },
    user: { findUnique: mocks.userFindUnique },
    kycSubmission: { findUnique: mocks.kycFindUnique },
  },
}));

vi.mock('../../src/services/kycGate.service', () => ({
  TENANT_KYC_REQUIRED: 'TENANT_KYC_REQUIRED',
  loadKycState: mocks.loadKycState,
  assertKycApproved: mocks.assertKycApproved,
}));

vi.mock('../../src/services/notification.service', () => ({
  notificationService: {
    createNotification: mocks.createNotification,
    notifyAdmins: vi.fn(),
  },
}));

vi.mock('../../src/services/audit.service', () => ({
  auditService: { record: mocks.recordAudit },
}));

vi.mock('../../src/services/roomType.service', () => ({
  roomTypeService: { getAll: vi.fn(), create: vi.fn() },
}));

vi.mock('../../src/services/storage.service', () => ({
  storageService: { deleteImage: vi.fn() },
}));

vi.mock('../../src/socket/sessionInvalidation', () => ({
  invalidateUserSockets: mocks.invalidateUserSockets,
}));

vi.mock('../../src/services/contractLifecycle.service', () => ({
  contractLifecycleService: {},
}));

import { contractService } from '../../src/services/contract.service';
import { rentalRequestService } from '../../src/services/rental-request.service';
import { roomDemandService } from '../../src/services/roomDemand.service';
import { adminService } from '../../src/services/admin.service';

const ROOM_ID = '22222222-2222-4222-8222-222222222222';
const LANDLORD_ID = '44444444-4444-4444-8444-444444444444';
const TENANT_ID = '55555555-5555-4555-8555-555555555555';
const ADMIN_ID = '66666666-6666-4666-8666-666666666666';
const CONTRACT_ID = '77777777-7777-4777-8777-777777777777';
const POST_ID = '33333333-3333-4333-8333-333333333333';

describe('K0H2-4: Vòng đời ẩn/hiện tin đăng theo Thuê phòng, Hợp đồng & Ban tài khoản', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    txClient.$queryRaw.mockResolvedValue([{ id: 'user-1', role: 'LANDLORD', is_active: true }]);
    mocks.createNotification.mockResolvedValue(undefined);
    mocks.recordAudit.mockResolvedValue(undefined);
    mocks.loadKycState.mockResolvedValue({ status: 'APPROVED' });
    mocks.assertKycApproved.mockReturnValue(undefined);
    mocks.txOccupancyUpdateMany.mockResolvedValue({ count: 0 });
    mocks.txRefreshTokenUpdateMany.mockResolvedValue({ count: 0 });
  });

  describe('1. Khi có người thuê -> bài đăng tự chuyển sang CLOSED (ẩn)', () => {
    it('duyệt yêu cầu thuê (rentalRequest APPROVED) -> đóng tin PENDING/APPROVED của phòng sang CLOSED', async () => {
      mocks.rentalRequestFindUnique.mockResolvedValue({
        id: 'req-1',
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        landlordId: LANDLORD_ID,
        status: 'SUBMITTED',
        room: { roomNumber: '101', property: { landlordId: LANDLORD_ID } },
      });
      mocks.txRoomUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txPostUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txRentalRequestUpdate.mockResolvedValue({ id: 'req-1', status: 'APPROVED' });
      const cancelSpy = vi
        .spyOn(roomDemandService, 'cancelOpenDemand')
        .mockResolvedValue({ rentalRequests: [], appointments: [] });
      const notifySpy = vi.spyOn(roomDemandService, 'notifyCancelledDemand').mockResolvedValue(undefined);

      await rentalRequestService.updateStatus(LANDLORD_ID, 'LANDLORD', 'req-1', 'APPROVED');

      expect(mocks.txPostUpdateMany).toHaveBeenCalledWith({
        where: { roomId: ROOM_ID, status: { in: ['PENDING', 'APPROVED'] } },
        data: { status: 'CLOSED' },
      });
      expect(cancelSpy).toHaveBeenCalled();
      expect(notifySpy).toHaveBeenCalled();
    });

    it('chủ trọ tạo hợp đồng mới (contractService.createContract) -> đóng tin của phòng sang CLOSED', async () => {
      mocks.roomFindFirst.mockResolvedValue({
        id: ROOM_ID,
        roomNumber: '101',
        status: 'AVAILABLE',
        priceMonthly: 5000000,
        depositAmount: 5000000,
        property: { landlordId: LANDLORD_ID },
      });
      mocks.contractFindFirst.mockResolvedValue(null);
      mocks.rentalRequestFindFirst.mockResolvedValue(null);
      mocks.userFindUnique.mockResolvedValue({ id: TENANT_ID, role: 'TENANT', isActive: true });
      mocks.txContractFindFirst.mockResolvedValue(null);
      mocks.txRoomUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txPostUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txContractCreate.mockResolvedValue({
        id: CONTRACT_ID,
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        room: { roomNumber: '101', property: { landlordId: LANDLORD_ID } },
      });
      vi.spyOn(roomDemandService, 'cancelOpenDemand').mockResolvedValue({ rentalRequests: [], appointments: [] });
      vi.spyOn(roomDemandService, 'notifyCancelledDemand').mockResolvedValue(undefined);

      await contractService.createContract(LANDLORD_ID, {
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        startDate: '2026-12-20',
      });

      expect(mocks.txPostUpdateMany).toHaveBeenCalledWith({
        where: { roomId: ROOM_ID, status: { in: ['PENDING', 'APPROVED'] } },
        data: { status: 'CLOSED' },
      });
    });

    it('kích hoạt hợp đồng (PENDING -> ACTIVE) -> đóng tin của phòng sang CLOSED', async () => {
      mocks.contractFindUnique.mockResolvedValue({
        id: CONTRACT_ID,
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        status: 'PENDING',
        tenantSignedAt: new Date(),
        room: { roomNumber: '101', property: { landlordId: LANDLORD_ID } },
      });
      mocks.txRoomUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txPostUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txContractUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txContractFindUniqueOrThrow.mockResolvedValue({ id: CONTRACT_ID, status: 'ACTIVE' });
      vi.spyOn(roomDemandService, 'cancelOpenDemand').mockResolvedValue({ rentalRequests: [], appointments: [] });
      vi.spyOn(roomDemandService, 'notifyCancelledDemand').mockResolvedValue(undefined);

      await contractService.updateStatus(LANDLORD_ID, CONTRACT_ID, 'ACTIVE');

      expect(mocks.txPostUpdateMany).toHaveBeenCalledWith({
        where: { roomId: ROOM_ID, status: { in: ['PENDING', 'APPROVED'] } },
        data: { status: 'CLOSED' },
      });
    });
  });

  describe('2. Khi hợp đồng chấm dứt / hết hạn -> bài nhảy lại APPROVED (reopenLatestRentOutPost)', () => {
    it('chấm dứt hợp đồng PENDING và không còn hợp đồng giữ phòng -> mở lại 1 tin RENT_OUT từ CLOSED sang APPROVED', async () => {
      const now = new Date('2026-12-16T10:00:00Z');
      mocks.contractFindUnique.mockResolvedValue({
        id: CONTRACT_ID,
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        status: 'PENDING',
        room: { roomNumber: '101', property: { landlordId: LANDLORD_ID } },
      });
      mocks.txContractFindFirst.mockResolvedValue(null);
      mocks.txRoomUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txPostFindFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: POST_ID });
      mocks.txPostUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txContractUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txContractFindUniqueOrThrow.mockResolvedValue({ id: CONTRACT_ID, status: 'TERMINATED' });
      vi.spyOn(roomDemandService, 'notifyCancelledDemand').mockResolvedValue(undefined);

      await contractService.updateStatus(LANDLORD_ID, CONTRACT_ID, 'TERMINATED');

      expect(mocks.txPostFindFirst).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          where: {
            roomId: ROOM_ID,
            postType: 'RENT_OUT',
            status: 'CLOSED',
            author: { isActive: true },
          },
        }),
      );
      expect(mocks.txPostUpdateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: POST_ID, status: 'CLOSED' },
          data: expect.objectContaining({
            status: 'APPROVED',
            expiredAt: expect.any(Date),
          }),
        }),
      );
      expect(now).toBeInstanceOf(Date);
    });

    it('không mở lại tin nếu phòng vẫn còn hợp đồng khác (PENDING/ACTIVE) đang giữ phòng', async () => {
      mocks.contractFindUnique.mockResolvedValue({
        id: CONTRACT_ID,
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        status: 'PENDING',
        room: { roomNumber: '101', property: { landlordId: LANDLORD_ID } },
      });
      mocks.txContractFindFirst.mockResolvedValue({ id: 'other-active-contract' });
      mocks.txContractUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txContractFindUniqueOrThrow.mockResolvedValue({ id: CONTRACT_ID, status: 'TERMINATED' });
      const reopenSpy = vi.spyOn(roomDemandService, 'reopenLatestRentOutPost');
      vi.spyOn(roomDemandService, 'notifyCancelledDemand').mockResolvedValue(undefined);

      await contractService.updateStatus(LANDLORD_ID, CONTRACT_ID, 'TERMINATED');

      expect(reopenSpy).not.toHaveBeenCalled();
      expect(mocks.txPostUpdateMany).not.toHaveBeenCalled();
    });

    it('reopenLatestRentOutPost không mở lại khi phòng đã có tin PENDING/APPROVED khác, và không mở lại FIND_ROOMMATE hoặc user bị khóa', async () => {
      mocks.txPostFindFirst.mockResolvedValueOnce({ id: 'already-active-post' });

      await roomDemandService.reopenLatestRentOutPost(txClient as never, ROOM_ID);

      expect(mocks.txPostFindFirst).toHaveBeenCalledTimes(1);
      expect(mocks.txPostUpdateMany).not.toHaveBeenCalled();

      mocks.txPostFindFirst.mockReset();
      mocks.txPostFindFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(null);

      await roomDemandService.reopenLatestRentOutPost(txClient as never, ROOM_ID);

      expect(mocks.txPostFindFirst).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          where: expect.objectContaining({
            postType: 'RENT_OUT',
            status: 'CLOSED',
            author: { isActive: true },
          }),
        }),
      );
      expect(mocks.txPostUpdateMany).not.toHaveBeenCalled();
    });
  });

  describe('3. Các ca biên & trạng thái chéo (thuê phòng, chấm dứt hợp đồng & ban tài khoản)', () => {
    it('ban tài khoản (isActive=false) -> đóng toàn bộ bài APPROVED/PENDING của user đó sang CLOSED', async () => {
      mocks.txUserUpdate.mockResolvedValue({ id: LANDLORD_ID, role: 'LANDLORD', isActive: false });
      mocks.txPostUpdateMany.mockResolvedValue({ count: 2 });
      mocks.contractFindMany.mockResolvedValue([]);

      await adminService.updateUserStatus(ADMIN_ID, LANDLORD_ID, false, 'Đăng tin sai sự thật');

      expect(mocks.txPostUpdateMany).toHaveBeenCalledWith({
        where: { authorId: LANDLORD_ID, status: { in: ['APPROVED', 'PENDING'] } },
        data: { status: 'CLOSED' },
      });
    });

    it('hủy yêu cầu thuê đã APPROVED -> mở phòng AVAILABLE nhưng hiện chưa gọi reopenLatestRentOutPost', async () => {
      mocks.rentalRequestFindUnique.mockResolvedValue({
        id: 'req-approved',
        roomId: ROOM_ID,
        tenantId: TENANT_ID,
        landlordId: LANDLORD_ID,
        status: 'APPROVED',
        room: { roomNumber: '101', property: { landlordId: LANDLORD_ID } },
      });
      mocks.contractFindFirst.mockResolvedValue(null);
      mocks.txRoomUpdateMany.mockResolvedValue({ count: 1 });
      mocks.txRentalRequestUpdate.mockResolvedValue({ id: 'req-approved', status: 'CANCELLED' });

      await rentalRequestService.updateStatus(LANDLORD_ID, 'LANDLORD', 'req-approved', 'CANCELLED');

      expect(mocks.txRoomUpdateMany).toHaveBeenCalledWith({
        where: { id: ROOM_ID, status: 'RENTED' },
        data: { status: 'AVAILABLE' },
      });
      expect(mocks.txPostUpdateMany).not.toHaveBeenCalled();
    });

    it('reopenLatestRentOutPost truy vấn bài CLOSED gần nhất theo postType RENT_OUT và mở sang APPROVED', async () => {
      const closedPost = { id: POST_ID };
      mocks.txPostFindFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(closedPost);
      mocks.txPostUpdateMany.mockResolvedValue({ count: 1 });

      await roomDemandService.reopenLatestRentOutPost(txClient as never, ROOM_ID, new Date('2026-12-16T10:00:00Z'));

      expect(mocks.txPostUpdateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: POST_ID, status: 'CLOSED' },
          data: expect.objectContaining({ status: 'APPROVED' }),
        }),
      );
    });
  });
});
