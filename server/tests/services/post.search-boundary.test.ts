import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  postCount: vi.fn(),
  postFindMany: vi.fn(),
  queryRaw: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    post: {
      count: mocks.postCount,
      findMany: mocks.postFindMany,
    },
    $queryRaw: mocks.queryRaw,
  },
}));

vi.mock('../../src/services/storage.service', () => ({ storageService: {} }));
vi.mock('../../src/services/notification.service', () => ({ notificationService: {} }));
vi.mock('../../src/services/audit.service', () => ({ auditService: {} }));
vi.mock('../../src/services/kycGate.service', () => ({
  assertKycApproved: vi.fn(),
  loadKycState: vi.fn(),
}));

import { postService } from '../../src/services/post.service';

describe('postService.searchPosts boundary and filter behavior', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.postCount.mockResolvedValue(0);
    mocks.postFindMany.mockResolvedValue([]);
    mocks.queryRaw.mockResolvedValue([]);
  });

  it('[BUG] ignores 0 as falsy instead of applying exact zero price bounds', async () => {
    await postService.searchPosts({
      minPrice: 0,
      maxPrice: 0,
      page: 1,
      limit: 10,
    });

    const where = mocks.postCount.mock.calls[0][0].where;
    // Bug hiện tại: `if (minPrice || maxPrice || ...)` coi 0 là falsy nên không tạo filter room.
    expect(where.room).toBeUndefined();
  });

  it('[BUG] overwrites minPrice with maxPrice when both are passed together with roomTypeId', async () => {
    const roomTypeId = '11111111-1111-4111-8111-111111111111';
    await postService.searchPosts({
      roomTypeId,
      minPrice: 2000000,
      maxPrice: 5000000,
      page: 1,
      limit: 10,
    });

    const where = mocks.postCount.mock.calls[0][0].where;
    // Bug hiện tại: spread 2 lần key `priceMonthly` làm `{ lte: 5000000 }` ghi đè mất `{ gte: 2000000 }`.
    expect(where.room).toEqual({
      status: 'AVAILABLE',
      roomTypeId,
      priceMonthly: { lte: 5000000 },
    });
  });

  it('ignores whitespace-only keywords and safely passes weird special keywords', async () => {
    await postService.searchPosts({ keyword: '   ', page: 1, limit: 10 });
    const whitespaceWhere = JSON.stringify(mocks.postCount.mock.calls[0][0].where);
    expect(whitespaceWhere).not.toContain('contains');

    const weirdKeyword = "' OR 1=1 -- %_\\ <script>alert(1)</script>";
    await postService.searchPosts({ keyword: weirdKeyword, page: 1, limit: 10 });
    const weirdWhere = mocks.postCount.mock.calls[1][0].where;
    expect(weirdWhere.AND[1].OR[0]).toEqual({
      title: { contains: weirdKeyword, mode: 'insensitive' },
    });
  });

  it('executes Haversine query for boundary coordinates (0, 0) and (-90, 180) and handles empty property match', async () => {
    mocks.queryRaw.mockResolvedValueOnce([]);
    const result = await postService.searchPosts({
      lat: 0,
      lng: 0,
      page: 1,
      limit: 10,
    });

    expect(mocks.queryRaw).toHaveBeenCalledTimes(1);
    expect(mocks.postCount.mock.calls[0][0].where.propertyId).toEqual({ in: [] });
    expect(result).toEqual({
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      data: [],
    });

    mocks.queryRaw.mockResolvedValueOnce([{ id: 'prop-1' }]);
    mocks.postCount.mockResolvedValueOnce(1);
    mocks.postFindMany.mockResolvedValueOnce([{ id: 'post-1' }]);

    const boundaryResult = await postService.searchPosts({
      lat: -90,
      lng: 180,
      radius: 1000,
      page: 1,
      limit: 10,
    });

    expect(mocks.postCount.mock.calls[1][0].where.propertyId).toEqual({ in: ['prop-1'] });
    expect(boundaryResult.meta.total).toBe(1);
    expect(boundaryResult.data).toHaveLength(1);
  });
});
