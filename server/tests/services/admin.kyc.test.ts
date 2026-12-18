import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adminService } from '../../src/services/admin.service';
import { encryptData } from '../../src/utils/crypto';

/**
 * Duyệt KYC phải đảm bảo: ảnh Cloudinary bị xoá TRƯỚC khi DB NULL hoá ref.
 * Nếu xoá lỗi, ref còn lại để script purge retry, không tạo orphan.
 */
const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  findFirst: vi.fn(),
  updateMany: vi.fn(),
  findMany: vi.fn(),
  deleteImage: vi.fn(),
  getPrivateImageUrl: vi.fn(),
  recordAudit: vi.fn(),
  notifyUsers: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    kycSubmission: {
      findUnique: mocks.findUnique,
      findUniqueOrThrow: mocks.findUniqueOrThrow,
      findFirst: mocks.findFirst,
      updateMany: mocks.updateMany,
      findMany: mocks.findMany,
    },
  },
}));

vi.mock('../../src/services/storage.service', () => ({
  storageService: { deleteImage: mocks.deleteImage, getPrivateImageUrl: mocks.getPrivateImageUrl },
}));

vi.mock('../../src/services/audit.service', () => ({
  auditService: { record: mocks.recordAudit },
}));

vi.mock('../../src/services/notification.service', () => ({
  notificationService: {
    notifyUsers: mocks.notifyUsers,
    notifyUser: vi.fn(),
    createNotification: vi.fn(),
  },
}));

vi.mock('../../src/socket/sessionInvalidation', () => ({
  invalidateUserSockets: vi.fn(),
}));

const PENDING_WITH_IMAGES = {
  id: 'kyc-1',
  userId: 'user-1',
  status: 'PENDING',
  frontIdUrl: 'rental-management/kyc/front',
  backIdUrl: 'rental-management/kyc/back',
};

const APPROVED_WITH_IMAGES = { ...PENDING_WITH_IMAGES, status: 'APPROVED' };
const APPROVED_WITHOUT_IMAGES = {
  ...APPROVED_WITH_IMAGES,
  frontIdUrl: null,
  backIdUrl: null,
};

describe('adminService.updateKyc — xoá ảnh khi duyệt', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findUnique.mockResolvedValue(PENDING_WITH_IMAGES);
    mocks.findFirst.mockResolvedValue(null);
    mocks.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 1 });
    mocks.findUniqueOrThrow
      .mockResolvedValueOnce(APPROVED_WITH_IMAGES)
      .mockResolvedValueOnce(APPROVED_WITHOUT_IMAGES);
    mocks.deleteImage.mockResolvedValue(undefined);
    mocks.recordAudit.mockResolvedValue(undefined);
  });

  it('xoá cả hai ảnh rồi mới NULL hoá cột và trả hồ sơ đã sạch ảnh', async () => {
    const result = await adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED');

    expect(mocks.deleteImage).toHaveBeenCalledWith('rental-management/kyc/front', 'authenticated');
    expect(mocks.deleteImage).toHaveBeenCalledWith('rental-management/kyc/back', 'authenticated');
    expect(mocks.updateMany).toHaveBeenNthCalledWith(2, {
      where: { id: 'kyc-1', status: 'APPROVED' },
      data: { frontIdUrl: null, backIdUrl: null },
    });
    expect(result).toMatchObject({ status: 'APPROVED', frontIdUrl: null, backIdUrl: null });
  });

  it('giữ ref khi Cloudinary lỗi để script purge có thể retry', async () => {
    mocks.deleteImage.mockRejectedValue(new Error('cloudinary down'));

    const result = await adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED');

    // Lần updateMany duy nhất là chốt APPROVED; KHÔNG có update NULL hoá.
    expect(mocks.updateMany).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      status: 'APPROVED',
      frontIdUrl: 'rental-management/kyc/front',
      backIdUrl: 'rental-management/kyc/back',
    });
  });

  it('không cho duyệt lại hồ sơ đã xử lý', async () => {
    mocks.findUnique.mockResolvedValue({ ...PENDING_WITH_IMAGES, status: 'APPROVED' });

    await expect(adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED')).rejects.toMatchObject({
      statusCode: 409,
      code: 'KYC_ALREADY_REVIEWED',
    });
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.deleteImage).not.toHaveBeenCalled();
  });

  it('trả 409 khi admin khác đã chốt trước', async () => {
    mocks.updateMany.mockReset();
    mocks.updateMany.mockResolvedValue({ count: 0 });

    await expect(adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED')).rejects.toMatchObject({
      statusCode: 409,
      code: 'KYC_ALREADY_REVIEWED',
    });
    expect(mocks.deleteImage).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// K0H2-3 — bổ sung kiểm chứng luồng duyệt KYC (tester)
// ---------------------------------------------------------------------------

const REJECTED_RECORD = { ...PENDING_WITH_IMAGES, status: 'REJECTED', rejectionReason: 'Ảnh mờ' };

describe('[FR-ADM-01] adminService.updateKyc — từ chối và kết quả duyệt', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findUnique.mockResolvedValue(PENDING_WITH_IMAGES);
    mocks.findFirst.mockResolvedValue(null);
    mocks.updateMany.mockResolvedValue({ count: 1 });
    mocks.deleteImage.mockResolvedValue(undefined);
    mocks.recordAudit.mockResolvedValue(undefined);
    mocks.notifyUsers.mockResolvedValue(undefined);
  });

  it('trả 404 khi không có hồ sơ', async () => {
    mocks.findUnique.mockResolvedValue(null);

    await expect(adminService.updateKyc('admin-1', 'missing', 'APPROVED')).rejects.toMatchObject({
      statusCode: 404,
      message: 'Không tìm thấy hồ sơ KYC',
    });
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('không cho đổi kết quả hồ sơ đã REJECTED', async () => {
    mocks.findUnique.mockResolvedValue({ ...PENDING_WITH_IMAGES, status: 'REJECTED' });

    await expect(adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED')).rejects.toMatchObject({
      statusCode: 409,
      code: 'KYC_ALREADY_REVIEWED',
    });
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('REJECTED: chỉ chốt hồ sơ PENDING, lưu lý do, người duyệt và thời điểm duyệt', async () => {
    mocks.findUniqueOrThrow.mockResolvedValue(REJECTED_RECORD);

    const result = await adminService.updateKyc('admin-1', 'kyc-1', 'REJECTED', 'Ảnh mờ');

    expect(mocks.updateMany).toHaveBeenCalledTimes(1);
    const call = mocks.updateMany.mock.calls[0][0];
    expect(call.where).toEqual({ id: 'kyc-1', status: 'PENDING' });
    expect(call.data).toMatchObject({ status: 'REJECTED', rejectionReason: 'Ảnh mờ', reviewedById: 'admin-1' });
    expect(call.data.reviewedAt).toBeInstanceOf(Date);
    expect(result).toMatchObject({ status: 'REJECTED', rejectionReason: 'Ảnh mờ' });
  });

  it('REJECTED: giữ ảnh (không xoá) để người dùng nộp lại thì mới dọn', async () => {
    mocks.findUniqueOrThrow.mockResolvedValue(REJECTED_RECORD);

    await adminService.updateKyc('admin-1', 'kyc-1', 'REJECTED', 'Ảnh mờ');

    expect(mocks.deleteImage).not.toHaveBeenCalled();
  });

  it('APPROVED: bỏ qua rejectionReason gửi kèm (lưu null)', async () => {
    mocks.findUniqueOrThrow.mockResolvedValue(APPROVED_WITHOUT_IMAGES);

    await adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED', 'không được lưu');

    expect(mocks.updateMany.mock.calls[0][0].data.rejectionReason).toBeNull();
  });

  it.each([
    ['APPROVED', 'KYC_APPROVED'],
    ['REJECTED', 'KYC_REJECTED'],
  ] as const)('[NFR-SEC-10] ghi audit log %s của admin duyệt', async (status, action) => {
    mocks.findUniqueOrThrow.mockResolvedValue(status === 'APPROVED' ? APPROVED_WITHOUT_IMAGES : REJECTED_RECORD);

    await adminService.updateKyc('admin-1', 'kyc-1', status, 'Ảnh mờ');

    expect(mocks.recordAudit).toHaveBeenCalledWith({
      userId: 'admin-1',
      action,
      entityType: 'KycSubmission',
      entityId: 'kyc-1',
    });
  });

  it('[FR-USER-04] thông báo cho người nộp kèm lý do khi bị từ chối', async () => {
    mocks.findUniqueOrThrow.mockResolvedValue(REJECTED_RECORD);

    await adminService.updateKyc('admin-1', 'kyc-1', 'REJECTED', 'Ảnh mờ');

    expect(mocks.notifyUsers).toHaveBeenCalledWith(
      ['user-1'],
      expect.objectContaining({
        title: 'Hồ sơ KYC đã bị từ chối',
        content: expect.stringContaining('Lý do: Ảnh mờ'),
        type: 'KYC',
        referenceId: 'kyc-1',
      }),
      expect.any(Function),
    );
  });

  it('thông báo phê duyệt cho người nộp khi APPROVED', async () => {
    mocks.findUniqueOrThrow.mockResolvedValue(APPROVED_WITHOUT_IMAGES);

    await adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED');

    expect(mocks.notifyUsers).toHaveBeenCalledWith(
      ['user-1'],
      expect.objectContaining({ title: 'Hồ sơ KYC đã được phê duyệt', type: 'KYC' }),
      expect.any(Function),
    );
  });

  it('lỗi gửi thông báo không làm hỏng kết quả duyệt đã chốt', async () => {
    mocks.findUniqueOrThrow.mockResolvedValue(REJECTED_RECORD);
    mocks.notifyUsers.mockRejectedValue(new Error('notification down'));

    await expect(adminService.updateKyc('admin-1', 'kyc-1', 'REJECTED', 'Ảnh mờ')).resolves.toMatchObject({
      status: 'REJECTED',
    });
  });
});

/**
 * BUG nghi ngờ (K0H2-3). `it.fails` = test ĐANG fail đúng như kỳ vọng vì lỗi còn
 * tồn tại, nên bộ test vẫn xanh. Khi dev sửa xong, Vitest sẽ báo đỏ ở đây — lúc
 * đó đổi `it.fails` thành `it`.
 */
describe('[FR-ADM-01][NFR-SEC-06] adminService.updateKyc — lỗi nghi ngờ', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findUnique.mockResolvedValue(PENDING_WITH_IMAGES);
    mocks.findFirst.mockResolvedValue(null);
    mocks.updateMany.mockResolvedValue({ count: 1 });
    mocks.findUniqueOrThrow.mockResolvedValue(PENDING_WITH_IMAGES);
    mocks.recordAudit.mockResolvedValue(undefined);
    mocks.notifyUsers.mockResolvedValue(undefined);
  });

  it.fails('từ chối status không phải APPROVED/REJECTED (vd. "PENDING") với 400', async () => {
    await expect(
      adminService.updateKyc('admin-1', 'kyc-1', 'PENDING' as unknown as 'APPROVED'),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it.fails('không gửi thông báo "đã bị từ chối" khi status không phải REJECTED', async () => {
    await adminService
      .updateKyc('admin-1', 'kyc-1', 'PENDING' as unknown as 'APPROVED')
      .catch(() => undefined);

    expect(mocks.notifyUsers).not.toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ title: 'Hồ sơ KYC đã bị từ chối' }),
      expect.anything(),
    );
  });

  it.fails('bắt buộc lý do khi từ chối (400 nếu thiếu rejectionReason)', async () => {
    await expect(adminService.updateKyc('admin-1', 'kyc-1', 'REJECTED')).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it.fails('[FR-USER-05] kiểm tra trùng CCCD lúc duyệt theo idNumberHash (cột idNumber đã mã hoá với IV ngẫu nhiên)', async () => {
    mocks.findUnique.mockResolvedValue({
      ...PENDING_WITH_IMAGES,
      idNumber: 'aa:bb:cc',
      idNumberHash: 'hash-001200001234',
    });

    await adminService.updateKyc('admin-1', 'kyc-1', 'APPROVED');

    expect(mocks.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ idNumberHash: 'hash-001200001234' }),
      }),
    );
  });
});

describe('[FR-ADM-01][NFR-SEC-04] adminService — xem danh sách/chi tiết KYC', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getPrivateImageUrl.mockImplementation((asset: string) => `signed:${asset}`);
  });

  it('lọc theo status và role hợp lệ', async () => {
    mocks.findMany.mockResolvedValue([]);

    await adminService.getKycSubmissions('PENDING', 'TENANT');

    expect(mocks.findMany.mock.calls[0][0].where).toEqual({ status: 'PENDING', user: { role: 'TENANT' } });
  });

  it('bỏ qua status/role không hợp lệ (không lọc theo giá trị lạ, không lọc role ADMIN)', async () => {
    mocks.findMany.mockResolvedValue([]);

    await adminService.getKycSubmissions('HACKED', 'ADMIN');

    expect(mocks.findMany.mock.calls[0][0].where).toEqual({});
  });

  it('giải mã số CCCD/địa chỉ và chỉ trả ảnh qua signed URL', async () => {
    mocks.findMany.mockResolvedValue([
      {
        ...PENDING_WITH_IMAGES,
        idNumber: encryptData('001200001234'),
        permanentAddress: encryptData('12 Nguyễn Trãi, Hà Nội'),
        user: { id: 'user-1', role: 'TENANT' },
      },
    ]);

    const [row] = await adminService.getKycSubmissions();

    expect(row).toMatchObject({
      idNumber: '001200001234',
      permanentAddress: '12 Nguyễn Trãi, Hà Nội',
      frontIdUrl: 'signed:rental-management/kyc/front',
      backIdUrl: 'signed:rental-management/kyc/back',
    });
  });

  it('chi tiết hồ sơ đã APPROVED (ảnh đã xoá) trả null, không ký URL', async () => {
    mocks.findUnique.mockResolvedValue({
      ...APPROVED_WITHOUT_IMAGES,
      idNumber: encryptData('001200001234'),
      permanentAddress: encryptData('12 Nguyễn Trãi, Hà Nội'),
    });

    await expect(adminService.getKycSubmissionById('kyc-1')).resolves.toMatchObject({
      frontIdUrl: null,
      backIdUrl: null,
    });
    expect(mocks.getPrivateImageUrl).not.toHaveBeenCalled();
  });

  it('chi tiết hồ sơ không tồn tại trả 404', async () => {
    mocks.findUnique.mockResolvedValue(null);

    await expect(adminService.getKycSubmissionById('missing')).rejects.toMatchObject({ statusCode: 404 });
  });
});
