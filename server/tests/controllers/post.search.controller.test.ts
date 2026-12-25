import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { validate } from '../../src/middlewares/validate.middleware';
import { errorHandler } from '../../src/middlewares/error.middleware';
import {
  searchPostBodySchema,
  searchPostGetQuerySchema,
} from '../../src/validations/post.validation';

const mocks = vi.hoisted(() => ({
  searchPosts: vi.fn(),
}));

vi.mock('../../src/config/env', async () => {
  const dotenv = await import('dotenv');
  const path = await import('path');
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  return {
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: process.env.JWT_SECRET || 'dev-jwt-secret-with-at-least-32-characters-long',
      DB_URL: process.env.DB_URL || 'postgresql://postgres:postgres@localhost:5432/rental_dev',
    },
  };
});

vi.mock('../../src/services/post.service', () => ({
  postService: {
    searchPosts: mocks.searchPosts,
  },
}));

import { postController } from '../../src/controllers/post.controller';

const ROOM_TYPE_ID = '11111111-1111-4111-8111-111111111111';

function createSearchTestApp() {
  const app = express();
  app.use(express.json());
  app.get('/api/v1/posts/search', validate(searchPostGetQuerySchema, 'query'), postController.search);
  app.post('/api/v1/posts/search', validate(searchPostBodySchema), postController.searchByLocation);
  app.use(errorHandler);
  return app;
}

describe('post search HTTP validation + controller boundary behavior', () => {
  const app = createSearchTestApp();

  beforeEach(() => {
    vi.resetAllMocks();
    mocks.searchPosts.mockResolvedValue({
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      data: [],
    });
  });

  it('forwards roomTypeId and zero price boundary on GET /posts/search', async () => {
    const res = await request(app)
      .get('/api/v1/posts/search')
      .query({ roomTypeId: ROOM_TYPE_ID, minPrice: '0', maxPrice: '3500000' });

    expect(res.status).toBe(200);
    expect(mocks.searchPosts).toHaveBeenCalledTimes(1);
    expect(mocks.searchPosts.mock.calls[0][0]).toMatchObject({
      roomTypeId: ROOM_TYPE_ID,
      minPrice: 0,
      maxPrice: 3500000,
    });
  });

  it('forwards roomTypeId, boundary coordinates and radius on POST /posts/search', async () => {
    const res = await request(app).post('/api/v1/posts/search').send({
      roomTypeId: ROOM_TYPE_ID,
      minPrice: 1500000,
      maxPrice: 4000000,
      lat: -90,
      lng: 180,
      radius: 1000,
    });

    expect(res.status).toBe(200);
    expect(mocks.searchPosts).toHaveBeenCalledTimes(1);
    expect(mocks.searchPosts.mock.calls[0][0]).toMatchObject({
      roomTypeId: ROOM_TYPE_ID,
      minPrice: 1500000,
      maxPrice: 4000000,
      lat: -90,
      lng: 180,
      radius: 1000,
    });
  });

  it('rejects negative price and minPrice > maxPrice with 400', async () => {
    const negRes = await request(app)
      .post('/api/v1/posts/search')
      .send({ minPrice: -100000 });
    expect(negRes.status).toBe(400);

    const rangeRes = await request(app)
      .get('/api/v1/posts/search')
      .query({ minPrice: '6000000', maxPrice: '2000000' });
    expect(rangeRes.status).toBe(400);
    expect(mocks.searchPosts).not.toHaveBeenCalled();
  });

  it('returns 400 for invalid radius, out-of-range coordinates, or missing lng', async () => {
    const badRadius = await request(app)
      .post('/api/v1/posts/search')
      .send({ lat: 10.77, lng: 106.7, radius: -1 });
    expect(badRadius.status).toBe(400);
    expect(badRadius.body.errors.some((e: { field: string }) => e.field === 'radius')).toBe(true);

    const badLat = await request(app)
      .post('/api/v1/posts/search')
      .send({ lat: 90.1, lng: 106.7, radius: 5 });
    expect(badLat.status).toBe(400);
    expect(badLat.body.errors.some((e: { field: string }) => e.field === 'lat')).toBe(true);

    const missingLng = await request(app)
      .post('/api/v1/posts/search')
      .send({ lat: 10.77 });
    expect(missingLng.status).toBe(400);
    expect(missingLng.body.errors.some((e: { field: string }) => e.field === 'lat')).toBe(true);
  });

  it('ignores empty strings with 200 and handles weird keywords safely with 200', async () => {
    const emptyRes = await request(app).post('/api/v1/posts/search').send({
      keyword: '   ',
      minPrice: '',
      maxPrice: '',
      roomTypeId: '',
      lat: '',
      lng: '',
      radius: '',
    });

    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.success).toBe(true);

    const weirdRes = await request(app)
      .post('/api/v1/posts/search')
      .send({ keyword: "' OR 1=1 -- %_\\ <script>alert(1)</script> 🏠" });
    expect(weirdRes.status).toBe(200);
    expect(mocks.searchPosts).toHaveBeenCalledTimes(2);
  });

  it('rejects keyword > 200 chars and invalid roomTypeId UUID with 400', async () => {
    const longKw = await request(app)
      .post('/api/v1/posts/search')
      .send({ keyword: 'x'.repeat(201) });
    expect(longKw.status).toBe(400);

    const badRoomType = await request(app)
      .get('/api/v1/posts/search')
      .query({ roomTypeId: 'not-a-uuid' });
    expect(badRoomType.status).toBe(400);
    expect(badRoomType.body.errors.some((e: { field: string }) => e.field === 'roomTypeId')).toBe(true);
  });
});
