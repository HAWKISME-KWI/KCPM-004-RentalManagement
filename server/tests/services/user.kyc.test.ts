import { beforeEach, describe, expect, it, vi } from 'vitest';
import { userService } from '../../src/services/user.service';
import { decryptData, encryptData, hashIdNumber } from '../../src/utils/crypto';

/**
 * KYC của người dùng:
 *  - APPROVED là trạng thái CUỐI: không được nộp lại;
 *  - PENDING không được ghi đè hồ sơ admin đang đối soát;
 *  - REJECTED được nộp lại và ảnh cũ được dọn;
 *  - hồ sơ APPROVED không còn ảnh nên `getMyKyc` trả NULL, không ký URL.
 */
const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  upsert: vi.fn(),
  findAdmins: vi.fn(),
  deleteImage: vi.fn(),
  getPrivateImageUrl: vi.fn(),
  notifyUsers: vi.fn(),
  recordAudit: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    kycSubmission: {
      findUnique: mocks.findUnique,
      findFirst: mocks.findFirst,
      upsert: mocks.upsert,
    },
    user: { findMany: mocks.findAdmins },
  },
}));

vi.mock('../../src/services/storage.service', () => ({
  storageService: {
    deleteImage: mocks.deleteImage,
    getPrivateImageUrl: mocks.getPrivateImageUrl,
  },
}));

vi.mock('../../src/services/notification.service', () => ({
  notificationService: { notifyUsers: mocks.notifyUsers },
}));

vi.mock('../../src/services/audit.service', () => ({
  auditService: { record: mocks.recordAudit },
}));

const DATA = {
  idNumber: '001200001234',
  permanentAddress: '12 Nguyễn Trãi, Hà Nội',
  frontIdUrl: 'rental-management/kyc/front-new',
  backIdUrl: 'rental-management/kyc/back-new',
};

describe('userService.submitKyc — một lần duy nhất', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findAdmins.mockResolvedValue([]);
    mocks.notifyUsers.mockResolvedValue(undefined);
    mocks.deleteImage.mockResolvedValue(undefined);
    mocks.upsert.mockResolvedValue({ id: 'kyc-1', status: 'PENDING' });
    mocks.findFirst.mockResolvedValue(null);
    mocks.recordAudit.mockResolvedValue(undefined);
  });

  it('chặn nộp lại khi hồ sơ đã APPROVED', async () => {
    mocks.findUnique.mockResolvedValue({ status: 'APPROVED', frontIdUrl: null, backIdUrl: null });

    await expect(userService.submitKyc('user-1', DATA)).rejects.toMatchObject({
      statusCode: 409,
      code: 'KYC_ALREADY_APPROVED',
    });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it('chặn ghi đè khi hồ sơ đang PENDING', async () => {
    mocks.findUnique.mockResolvedValue({ status: 'PENDING', frontIdUrl: 'a', backIdUrl: 'b' });

    await expect(userService.submitKyc('user-1', DATA)).rejects.toMatchObject({
      statusCode: 409,
      code: 'KYC_ALREADY_PENDING',
    });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it('cho nộp lại hồ sơ REJECTED và xoá ảnh cũ sau khi ghi hồ sơ mới', async () => {
    mocks.findUnique.mockResolvedValue({
      status: 'REJECTED',
      frontIdUrl: 'rental-management/kyc/front-old',
      backIdUrl: 'rental-management/kyc/back-old',
    });

    await userService.submitKyc('user-1', DATA);

    expect(mocks.upsert).toHaveBeenCalled();
    expect(mocks.deleteImage).toHaveBeenCalledWith('rental-management/kyc/front-old', 'authenticated');
    expect(mocks.deleteImage).toHaveBeenCalledWith('rental-management/kyc/back-old', 'authenticated');
  });

  it('báo cho admin bằng type KYC kèm id hồ sơ để deep-link đúng hàng đợi', async () => {
    mocks.findUnique.mockResolvedValue(null);
    mocks.findAdmins.mockResolvedValue([{ id: 'admin-1' }]);

    await userService.submitKyc('user-1', DATA);

    expect(mocks.notifyUsers).toHaveBeenCalledWith(
      ['admin-1'],
      expect.objectContaining({ type: 'KYC', referenceId: 'kyc-1' }),
      expect.any(Function),
    );
  });
});

describe('userService.getMyKyc — hồ sơ đã duyệt', () => {
  it('trả NULL cho ảnh đã xoá và không ký URL', async () => {
    mocks.findUnique.mockResolvedValue({
      id: 'kyc-1',
      userId: 'user-1',
      idNumber: '001200001234',
      permanentAddress: '12 Nguyễn Trãi, Hà Nội',
      frontIdUrl: null,
      backIdUrl: null,
      status: 'APPROVED',
    });

    await expect(userService.getMyKyc('user-1')).resolves.toMatchObject({
      status: 'APPROVED',
      frontIdUrl: null,
      backIdUrl: null,
    });
    expect(mocks.getPrivateImageUrl).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// K0H2-3 — bổ sung kiểm chứng luồng nộp KYC (tester)
// ---------------------------------------------------------------------------

describe('[FR-USER-03] userService.submitKyc — định dạng số CCCD/CMND', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findUnique.mockResolvedValue(null);
    mocks.findFirst.mockResolvedValue(null);
    mocks.upsert.mockResolvedValue({ id: 'kyc-1', status: 'PENDING' });
    mocks.findAdmins.mockResolvedValue([]);
    mocks.notifyUsers.mockResolvedValue(undefined);
    mocks.recordAudit.mockResolvedValue(undefined);
  });

  it.each([
    ['CMND 9 chữ số (biên dưới hợp lệ)', '012345678'],
    ['CCCD 12 chữ số (biên trên hợp lệ)', '001200001234'],
    ['có khoảng trắng hai đầu được trim', '  001200001234  '],
  ])('chấp nhận %s', async (_label, idNumber) => {
    await expect(userService.submitKyc('user-1', { ...DATA, idNumber })).resolves.toMatchObject({
      status: 'PENDING',
    });
    expect(mocks.upsert).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['8 chữ số (dưới biên 9)', '01234567'],
    ['10 chữ số (giữa 9 và 12)', '0123456789'],
    ['11 chữ số (giữa 9 và 12)', '01234567890'],
    ['13 chữ số (trên biên 12)', '0012000012345'],
    ['12 ký tự có chữ cái', '00120000ABCD'],
    ['12 ký tự có dấu gạch', '001-20000123'],
  ])('từ chối %s với 400 và không ghi DB', async (_label, idNumber) => {
    await expect(userService.submitKyc('user-1', { ...DATA, idNumber })).rejects.toMatchObject({
      statusCode: 400,
      message: 'Số CMND/CCCD phải gồm 9 hoặc 12 chữ số hợp lệ',
    });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
});

describe('[FR-USER-03][NFR-SEC-04] userService.submitKyc — lưu trữ an toàn', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findUnique.mockResolvedValue(null);
    mocks.findFirst.mockResolvedValue(null);
    mocks.upsert.mockResolvedValue({ id: 'kyc-1', status: 'PENDING' });
    mocks.findAdmins.mockResolvedValue([]);
    mocks.notifyUsers.mockResolvedValue(undefined);
    mocks.recordAudit.mockResolvedValue(undefined);
  });

  it('mã hoá số CCCD và địa chỉ, lưu kèm hash HMAC để chống trùng', async () => {
    await userService.submitKyc('user-1', DATA);

    const { create } = mocks.upsert.mock.calls[0][0];
    expect(create.idNumber).not.toBe(DATA.idNumber);
    expect(create.idNumber).toMatch(/^[0-9a-f]+:[0-9a-f]+:[0-9a-f]+$/);
    expect(decryptData(create.idNumber)).toBe(DATA.idNumber);
    expect(create.permanentAddress).not.toBe(DATA.permanentAddress);
    expect(decryptData(create.permanentAddress)).toBe(DATA.permanentAddress);
    expect(create.idNumberHash).toBe(hashIdNumber(DATA.idNumber));
    expect(create.status).toBe('PENDING');
  });

  it('nộp lại sau REJECTED: đưa về PENDING và xoá kết quả duyệt cũ', async () => {
    mocks.findUnique.mockResolvedValue({ status: 'REJECTED', frontIdUrl: null, backIdUrl: null });

    await userService.submitKyc('user-1', DATA);

    const { update } = mocks.upsert.mock.calls[0][0];
    expect(update).toMatchObject({
      status: 'PENDING',
      rejectionReason: null,
      reviewedById: null,
      reviewedAt: null,
    });
  });

  it('nộp lần đầu không có ảnh cũ thì không gọi xoá ảnh', async () => {
    await userService.submitKyc('user-1', DATA);
    expect(mocks.deleteImage).not.toHaveBeenCalled();
  });

  it('lỗi gửi thông báo cho admin không làm hỏng việc nộp đã ghi DB', async () => {
    mocks.findAdmins.mockResolvedValue([{ id: 'admin-1' }]);
    mocks.notifyUsers.mockRejectedValue(new Error('notification down'));

    await expect(userService.submitKyc('user-1', DATA)).resolves.toMatchObject({ id: 'kyc-1' });
  });

  // BUG nghi ngờ (K0H2-3): audit log ghi số CCCD dạng rõ trong metadata, trái với
  // việc DB đã mã hoá cột này (NFR-LEG-01). `it.fails` = test này ĐANG fail đúng như
  // kỳ vọng vì lỗi còn tồn tại. Khi dev sửa xong, đổi `it.fails` thành `it`.
  it.fails('không ghi số CCCD dạng rõ vào audit log', async () => {
    await userService.submitKyc('user-1', DATA);

    expect(mocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: 'SUBMIT_KYC' }));
    const metadata = JSON.stringify(mocks.recordAudit.mock.calls[0][0].metadata ?? {});
    expect(metadata).not.toContain(DATA.idNumber);
  });
});

describe('[FR-USER-05] userService.submitKyc — trùng số CCCD đã duyệt', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findUnique.mockResolvedValue(null);
    mocks.upsert.mockResolvedValue({ id: 'kyc-1', status: 'PENDING' });
    mocks.findAdmins.mockResolvedValue([]);
    mocks.notifyUsers.mockResolvedValue(undefined);
    mocks.recordAudit.mockResolvedValue(undefined);
  });

  it('chặn 409 KYC_ID_NUMBER_DUPLICATE khi số CCCD đã APPROVED cho tài khoản khác', async () => {
    mocks.findFirst.mockResolvedValue({ id: 'kyc-other' });

    await expect(userService.submitKyc('user-1', DATA)).rejects.toMatchObject({
      statusCode: 409,
      code: 'KYC_ID_NUMBER_DUPLICATE',
    });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it('tra trùng theo hash, loại trừ chính user và chỉ xét hồ sơ APPROVED', async () => {
    mocks.findFirst.mockResolvedValue(null);

    await userService.submitKyc('user-1', DATA);

    const { where } = mocks.findFirst.mock.calls[0][0];
    expect(where.OR).toEqual(expect.arrayContaining([{ idNumberHash: hashIdNumber(DATA.idNumber) }]));
    expect(where.userId).toEqual({ not: 'user-1' });
    expect(where.status).toBe('APPROVED');
  });
});

describe('[FR-USER-04] userService.getMyKyc', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getPrivateImageUrl.mockImplementation((asset: string) => `signed:${asset}`);
  });

  it('trả null khi chưa từng nộp KYC', async () => {
    mocks.findUnique.mockResolvedValue(null);
    await expect(userService.getMyKyc('user-1')).resolves.toBeNull();
  });

  it('giải mã số CCCD/địa chỉ, ký URL ảnh khi còn ảnh và trả lý do từ chối', async () => {
    mocks.findUnique.mockResolvedValue({
      id: 'kyc-1',
      userId: 'user-1',
      idNumber: encryptData(DATA.idNumber),
      permanentAddress: encryptData(DATA.permanentAddress),
      frontIdUrl: 'rental-management/kyc/front',
      backIdUrl: 'rental-management/kyc/back',
      status: 'REJECTED',
      rejectionReason: 'Ảnh mờ',
    });

    await expect(userService.getMyKyc('user-1')).resolves.toMatchObject({
      idNumber: DATA.idNumber,
      permanentAddress: DATA.permanentAddress,
      frontIdUrl: 'signed:rental-management/kyc/front',
      backIdUrl: 'signed:rental-management/kyc/back',
      status: 'REJECTED',
      rejectionReason: 'Ảnh mờ',
    });
  });

  // BUG nghi ngờ (K0H2-3): service trả nguyên bản ghi nên client nhận cả
  // `idNumberHash`. Khi dev sửa xong, đổi `it.fails` thành `it`.
  it.fails('không trả idNumberHash về cho client', async () => {
    mocks.findUnique.mockResolvedValue({
      id: 'kyc-1',
      userId: 'user-1',
      idNumber: encryptData(DATA.idNumber),
      idNumberHash: hashIdNumber(DATA.idNumber),
      permanentAddress: encryptData(DATA.permanentAddress),
      frontIdUrl: null,
      backIdUrl: null,
      status: 'PENDING',
    });

    const result = await userService.getMyKyc('user-1');
    expect(result).not.toHaveProperty('idNumberHash');
  });
});
