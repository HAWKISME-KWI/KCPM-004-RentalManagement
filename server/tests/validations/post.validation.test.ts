import { describe, expect, it } from 'vitest';
import {
  searchPostBodySchema,
  searchPostGetQuerySchema,
} from '../../src/validations/post.validation';

const VALID_ROOM_TYPE_ID = '11111111-1111-4111-8111-111111111111';

describe('post search validation', () => {
  it('chặn toạ độ trên GET thay vì âm thầm bỏ qua', () => {
    const result = searchPostGetQuerySchema.safeParse({
      keyword: 'quận 1',
      lat: '10.1',
      lng: '106.2',
      radius: '5',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.code === 'unrecognized_keys')).toBe(true);
    }
  });

  it('cho phép filter thường và parse amenityIds cùng quickFilters CSV trên GET', () => {
    const result = searchPostGetQuerySchema.safeParse({
      keyword: 'quận 1',
      minPrice: '1000000',
      amenityIds: 'amenity-1,amenity-2',
      quickFilters: 'free-time,furnished',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        keyword: 'quận 1',
        minPrice: 1000000,
        amenityIds: ['amenity-1', 'amenity-2'],
        quickFilters: ['free-time', 'furnished'],
      });
      expect(result.data).not.toHaveProperty('lat');
      expect(result.data).not.toHaveProperty('lng');
      expect(result.data).not.toHaveProperty('radius');
    }
  });

  it('nhận toạ độ và amenityIds dạng mảng trong POST body', () => {
    const result = searchPostBodySchema.safeParse({
      keyword: 'quận 1',
      amenityIds: ['amenity-1', 'amenity-2'],
      quickFilters: ['free-time'],
      lat: 10.1,
      lng: 106.2,
      radius: 5,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        lat: 10.1,
        lng: 106.2,
        radius: 5,
        amenityIds: ['amenity-1', 'amenity-2'],
        quickFilters: ['free-time'],
      });
    }
  });

  it('rejects unknown quick filter keys', () => {
    const result = searchPostBodySchema.safeParse({
      quickFilters: ['not-a-filter'],
    });

    expect(result.success).toBe(false);
  });

  it('vẫn chặn toạ độ thiếu cặp trong POST body', () => {
    expect(searchPostBodySchema.safeParse({ lat: 10.1 }).success).toBe(false);
    expect(searchPostBodySchema.safeParse({ lng: 106.2 }).success).toBe(false);
    expect(searchPostBodySchema.safeParse({ lat: 10.1, lng: '' }).success).toBe(false);
  });

  describe('biên giá thuê và diện tích (min/max/âm/rỗng)', () => {
    it('từ chối minPrice hoặc maxPrice âm', () => {
      const negMin = searchPostGetQuerySchema.safeParse({ minPrice: '-1' });
      const negMax = searchPostBodySchema.safeParse({ maxPrice: -500000 });

      expect(negMin.success).toBe(false);
      expect(negMax.success).toBe(false);
    });

    it('từ chối minPrice > maxPrice trên cả GET và POST', () => {
      const getRes = searchPostGetQuerySchema.safeParse({
        minPrice: '5000000',
        maxPrice: '2000000',
      });
      const postRes = searchPostBodySchema.safeParse({
        minPrice: 5000000,
        maxPrice: 2000000,
      });

      expect(getRes.success).toBe(false);
      expect(postRes.success).toBe(false);
      if (!postRes.success) {
        expect(postRes.error.issues.some((i) => i.path.includes('minPrice'))).toBe(true);
      }
    });

    it('chấp nhận giá trị biên minPrice = 0, maxPrice = 0 và minPrice === maxPrice', () => {
      const zeroBound = searchPostBodySchema.safeParse({ minPrice: 0, maxPrice: 0 });
      const equalBound = searchPostBodySchema.safeParse({ minPrice: 3500000, maxPrice: 3500000 });

      expect(zeroBound.success).toBe(true);
      expect(equalBound.success).toBe(true);
    });

    it('từ chối giá không phải số, NaN, Infinity hoặc vượt ngưỡng tối đa', () => {
      expect(searchPostGetQuerySchema.safeParse({ minPrice: 'abc' }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ maxPrice: Number.POSITIVE_INFINITY }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ minPrice: Number.NaN }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ maxPrice: 1_000_000_001 }).success).toBe(false);
    });

    it('từ chối diện tích âm hoặc minArea > maxArea', () => {
      expect(searchPostGetQuerySchema.safeParse({ minArea: -5 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ minArea: 40, maxArea: 20 }).success).toBe(false);
    });

    it('coi chuỗi rỗng ở giá, diện tích, toạ độ, bán kính là bỏ qua (undefined) thay vì ép thành 0', () => {
      const result = searchPostBodySchema.safeParse({
        minPrice: '',
        maxPrice: '   ',
        minArea: '',
        maxArea: '',
        lat: '',
        lng: '  ',
        radius: '',
        roomTypeId: '',
        page: '',
        limit: '',
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.minPrice).toBeUndefined();
        expect(result.data.maxPrice).toBeUndefined();
        expect(result.data.minArea).toBeUndefined();
        expect(result.data.maxArea).toBeUndefined();
        expect(result.data.lat).toBeUndefined();
        expect(result.data.lng).toBeUndefined();
        expect(result.data.radius).toBeUndefined();
        expect(result.data.roomTypeId).toBeUndefined();
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
      }
    });
  });

  describe('biên toạ độ, bán kính và loại phòng', () => {
    it('chấp nhận toạ độ tại đúng biên [-90, 90] x [-180, 180] và (0, 0)', () => {
      expect(searchPostBodySchema.safeParse({ lat: -90, lng: -180, radius: 0.01 }).success).toBe(true);
      expect(searchPostBodySchema.safeParse({ lat: 90, lng: 180, radius: 1000 }).success).toBe(true);
      expect(searchPostBodySchema.safeParse({ lat: 0, lng: 0, radius: 5 }).success).toBe(true);
    });

    it('từ chối toạ độ vượt biên cực Bắc/Nam/Đông/Tây hoặc không hữu hạn', () => {
      expect(searchPostBodySchema.safeParse({ lat: -90.0001, lng: 106.7 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ lat: 90.0001, lng: 106.7 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ lat: 10.7, lng: -180.0001 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ lat: 10.7, lng: 180.0001 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ lat: Number.NaN, lng: 106.7 }).success).toBe(false);
    });

    it('từ chối bán kính <= 0, > 1000 hoặc không phải số', () => {
      expect(searchPostBodySchema.safeParse({ lat: 10.7, lng: 106.7, radius: 0 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ lat: 10.7, lng: 106.7, radius: -5 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ lat: 10.7, lng: 106.7, radius: 1000.01 }).success).toBe(false);
      expect(searchPostBodySchema.safeParse({ lat: 10.7, lng: 106.7, radius: 'abc' }).success).toBe(false);
    });

    it('chấp nhận roomTypeId UUID hợp lệ và từ chối chuỗi sai định dạng', () => {
      expect(searchPostGetQuerySchema.safeParse({ roomTypeId: VALID_ROOM_TYPE_ID }).success).toBe(true);
      expect(searchPostGetQuerySchema.safeParse({ roomTypeId: 'khong-phai-uuid' }).success).toBe(false);
    });
  });

  describe('biên từ khoá kỳ lạ và payload rỗng', () => {
    it('chấp nhận payload rỗng với giá trị phân trang mặc định', () => {
      const result = searchPostBodySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toMatchObject({ page: 1, limit: 10, sortBy: 'newest' });
      }
    });

    it('chấp nhận từ khoá rỗng, khoảng trắng và ký tự đặc biệt trong giới hạn <= 200 ký tự', () => {
      expect(searchPostGetQuerySchema.safeParse({ keyword: '   ' }).success).toBe(true);
      expect(
        searchPostBodySchema.safeParse({
          keyword: "' OR 1=1 -- %_\\ <script>alert(1)</script> 🏠",
        }).success,
      ).toBe(true);
      expect(searchPostBodySchema.safeParse({ keyword: 'a'.repeat(200) }).success).toBe(true);
    });

    it('từ chối từ khoá vượt quá 200 ký tự', () => {
      const result = searchPostBodySchema.safeParse({ keyword: 'a'.repeat(201) });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('keyword'))).toBe(true);
      }
    });

    it('từ chối page và limit ngoài miền hợp lệ', () => {
      expect(searchPostGetQuerySchema.safeParse({ page: 0 }).success).toBe(false);
      expect(searchPostGetQuerySchema.safeParse({ page: -1 }).success).toBe(false);
      expect(searchPostGetQuerySchema.safeParse({ page: 1.5 }).success).toBe(false);
      expect(searchPostGetQuerySchema.safeParse({ limit: 0 }).success).toBe(false);
      expect(searchPostGetQuerySchema.safeParse({ limit: 101 }).success).toBe(false);
    });
  });
});
