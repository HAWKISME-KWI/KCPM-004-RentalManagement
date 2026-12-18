import { describe, expect, it } from 'vitest';
import { kycSubmissionSchema } from '../../src/validations/resource.validation';

/**
 * K0H2-3 — [FR-USER-03][NFR-SEC-06] Schema Zod của POST /api/v1/users/kyc.
 *
 * Tầng validate chỉ chặn độ dài (idNumber 9–20, permanentAddress 5–300, sau khi
 * trim). Quy tắc "đúng 9 hoặc 12 chữ số" nằm ở `userService.submitKyc`
 * (xem tests/services/user.kyc.test.ts).
 */
const VALID = {
  idNumber: '001200001234',
  permanentAddress: '12 Nguyễn Trãi, Hà Nội',
};

const failedFields = (input: unknown): string[] => {
  const result = kycSubmissionSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('kycSubmissionSchema — idNumber (BVA 9..20 ký tự)', () => {
  it.each([
    ['9 ký tự (biên dưới)', '123456789'],
    ['12 ký tự', '001200001234'],
    ['20 ký tự (biên trên)', '1'.repeat(20)],
  ])('chấp nhận %s', (_label, idNumber) => {
    expect(kycSubmissionSchema.safeParse({ ...VALID, idNumber }).success).toBe(true);
  });

  it.each([
    ['8 ký tự (dưới biên)', '12345678'],
    ['21 ký tự (trên biên)', '1'.repeat(21)],
    ['chuỗi rỗng', ''],
    ['chỉ khoảng trắng (trim còn 0 ký tự)', '            '],
    ['8 ký tự bọc khoảng trắng (trim còn 8)', '  12345678  '],
  ])('từ chối %s', (_label, idNumber) => {
    expect(failedFields({ ...VALID, idNumber })).toContain('idNumber');
  });

  it('trim khoảng trắng hai đầu trước khi trả dữ liệu', () => {
    const result = kycSubmissionSchema.parse({ ...VALID, idNumber: '  001200001234  ' });
    expect(result.idNumber).toBe('001200001234');
  });

  it('thiếu idNumber bị từ chối', () => {
    expect(failedFields({ permanentAddress: VALID.permanentAddress })).toContain('idNumber');
  });

  it('idNumber không phải chuỗi (số) bị từ chối', () => {
    expect(failedFields({ ...VALID, idNumber: 1200001234 })).toContain('idNumber');
  });
});

describe('kycSubmissionSchema — permanentAddress (BVA 5..300 ký tự)', () => {
  it.each([
    ['5 ký tự (biên dưới)', 'a'.repeat(5)],
    ['300 ký tự (biên trên)', 'a'.repeat(300)],
  ])('chấp nhận %s', (_label, permanentAddress) => {
    expect(kycSubmissionSchema.safeParse({ ...VALID, permanentAddress }).success).toBe(true);
  });

  it.each([
    ['4 ký tự (dưới biên)', 'a'.repeat(4)],
    ['301 ký tự (trên biên)', 'a'.repeat(301)],
    ['4 ký tự bọc khoảng trắng (trim còn 4)', '   abcd   '],
  ])('từ chối %s', (_label, permanentAddress) => {
    expect(failedFields({ ...VALID, permanentAddress })).toContain('permanentAddress');
  });

  it('thiếu permanentAddress bị từ chối', () => {
    expect(failedFields({ idNumber: VALID.idNumber })).toContain('permanentAddress');
  });
});

describe('kycSubmissionSchema — trường không khai báo', () => {
  it('không giữ status/userId do client tự gửi (không cho tự đặt APPROVED)', () => {
    const result = kycSubmissionSchema.parse({ ...VALID, status: 'APPROVED', userId: 'other-user' });
    expect(result).not.toHaveProperty('status');
    expect(result).not.toHaveProperty('userId');
  });
});
