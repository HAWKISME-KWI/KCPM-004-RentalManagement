import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  postFindUnique: vi.fn(),
  favoriteFindUnique: vi.fn(),
  favoriteCreate: vi.fn(),
  favoriteDelete: vi.fn(),
  favoriteFindMany: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    post: {
      findUnique: mocks.postFindUnique,
    },
    favorite: {
      findUnique: mocks.favoriteFindUnique,
      create: mocks.favoriteCreate,
      delete: mocks.favoriteDelete,
      findMany: mocks.favoriteFindMany,
    },
  },
}));

import { favoriteService } from '../../src/services/favorite.service';

describe('favoriteService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('[BUG] queries DB with empty/whitespace postId and returns 404 instead of 400 validation error', async () => {
    mocks.postFindUnique.mockResolvedValue(null);

    await expect(favoriteService.toggleFavorite('user-1', '   ')).rejects.toMatchObject({
      statusCode: 404,
      message: 'Bài đăng không tồn tại',
    });
    expect(mocks.postFindUnique).toHaveBeenCalledWith({
      where: { id: '   ' },
      select: { id: true },
    });
  });

  it('throws 404 when post does not exist', async () => {
    mocks.postFindUnique.mockResolvedValue(null);

    await expect(favoriteService.toggleFavorite('user-1', 'missing-post')).rejects.toMatchObject({
      statusCode: 404,
      message: 'Bài đăng không tồn tại',
    });
  });

  it('toggles save -> unsave -> save sequentially', async () => {
    let savedInDb = false;
    mocks.postFindUnique.mockResolvedValue({ id: 'post-1' });
    mocks.favoriteFindUnique.mockImplementation(async () =>
      savedInDb ? { userId: 'user-1', postId: 'post-1' } : null,
    );
    mocks.favoriteCreate.mockImplementation(async () => {
      savedInDb = true;
      return { userId: 'user-1', postId: 'post-1' };
    });
    mocks.favoriteDelete.mockImplementation(async () => {
      savedInDb = false;
      return { userId: 'user-1', postId: 'post-1' };
    });

    const first = await favoriteService.toggleFavorite('user-1', 'post-1');
    expect(first).toEqual({ message: 'Đã lưu bài đăng', isFavorited: true });

    const second = await favoriteService.toggleFavorite('user-1', 'post-1');
    expect(second).toEqual({ message: 'Đã bỏ lưu bài đăng', isFavorited: false });

    const third = await favoriteService.toggleFavorite('user-1', 'post-1');
    expect(third).toEqual({ message: 'Đã lưu bài đăng', isFavorited: true });
  });

  it('serializes rapid concurrent toggle calls for the same user+post without race condition', async () => {
    let savedInDb = false;
    mocks.postFindUnique.mockResolvedValue({ id: 'post-race' });
    mocks.favoriteFindUnique.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return savedInDb ? { userId: 'user-1', postId: 'post-race' } : null;
    });
    mocks.favoriteCreate.mockImplementation(async () => {
      savedInDb = true;
      return { userId: 'user-1', postId: 'post-race' };
    });
    mocks.favoriteDelete.mockImplementation(async () => {
      savedInDb = false;
      return { userId: 'user-1', postId: 'post-race' };
    });

    const results = await Promise.all([
      favoriteService.toggleFavorite('user-1', 'post-race'),
      favoriteService.toggleFavorite('user-1', 'post-race'),
      favoriteService.toggleFavorite('user-1', 'post-race'),
    ]);

    expect(results.map((r) => r.isFavorited)).toEqual([true, false, true]);
    expect(savedInDb).toBe(true);
  });

  it('propagates unexpected database failures instead of masking them', async () => {
    mocks.postFindUnique.mockResolvedValue({ id: 'post-1' });
    mocks.favoriteFindUnique.mockResolvedValue(null);
    mocks.favoriteCreate.mockRejectedValue(new Error('DB connection lost'));

    await expect(favoriteService.toggleFavorite('user-1', 'post-1')).rejects.toThrow(
      'DB connection lost',
    );
  });

  it('lists user favorites ordered by createdAt desc', async () => {
    mocks.favoriteFindMany.mockResolvedValue([{ userId: 'user-1', postId: 'post-1' }]);

    const items = await favoriteService.getMyFavorites('user-1');

    expect(items).toHaveLength(1);
    expect(mocks.favoriteFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user-1' },
        orderBy: { createdAt: 'desc' },
      }),
    );
  });
});
