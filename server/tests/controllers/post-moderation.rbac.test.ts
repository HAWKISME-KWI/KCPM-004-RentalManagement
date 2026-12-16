import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * K0H2-4: Kiểm chứng phân quyền (RBAC + Staff permission) và validation HTTP
 * cho các route `/api/v1/posts` và `/api/v1/admin/posts/*`, `/api/v1/admin/content-filter`.
 */
const mocks = vi.hoisted(() => ({
  verifyToken: vi.fn(),
  userFindUnique: vi.fn(),
  staffFindFirst: vi.fn(),
  postServiceCreate: vi.fn(),
  postServiceUpdate: vi.fn(),
  postServiceDelete: vi.fn(),
  postServiceGetById: vi.fn(),
  postServiceGetApproved: vi.fn(),
  postServiceGetMyPosts: vi.fn(),
  adminGetPendingPosts: vi.fn(),
  adminUpdatePostStatus: vi.fn(),
  adminDeletePost: vi.fn(),
  adminGetKeywords: vi.fn(),
  adminAddKeyword: vi.fn(),
  adminDeleteKeyword: vi.fn(),
}));

vi.mock('../../src/utils/jwt', () => ({
  verifyToken: mocks.verifyToken,
}));

vi.mock('../../src/config/db', () => ({
  default: {
    user: { findUnique: mocks.userFindUnique },
    staffMembership: { findFirst: mocks.staffFindFirst },
  },
}));

vi.mock('../../src/services/post.service', () => ({
  postService: {
    createPost: mocks.postServiceCreate,
    updatePost: mocks.postServiceUpdate,
    deletePost: mocks.postServiceDelete,
    getById: mocks.postServiceGetById,
    getApprovedPosts: mocks.postServiceGetApproved,
    getMyPosts: mocks.postServiceGetMyPosts,
    searchPosts: vi.fn(),
  },
}));

vi.mock('../../src/services/admin.service', () => ({
  adminService: {
    getPendingPosts: mocks.adminGetPendingPosts,
    updatePostStatus: mocks.adminUpdatePostStatus,
    deletePost: mocks.adminDeletePost,
    getContentFilterKeywords: mocks.adminGetKeywords,
    addContentFilterKeyword: mocks.adminAddKeyword,
    removeContentFilterKeyword: mocks.adminDeleteKeyword,
  },
}));

vi.mock('../../src/services/blacklist.service', () => ({
  blacklistService: {},
}));

import postRoutes from '../../src/routes/post.route';
import adminRoutes from '../../src/routes/admin.route';
import { errorHandler } from '../../src/middlewares/error.middleware';

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/v1/posts', postRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use(errorHandler);
  return app;
};

const makeUser = (role: string, id = `${role.toLowerCase()}-1`) => ({
  id,
  email: `${role.toLowerCase()}@rental.local`,
  fullName: `${role} Test`,
  phone: null,
  avatarUrl: null,
  role,
  isActive: true,
  isEmailVerified: true,
  authVersion: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
  profile: null,
  kycSubmission: null,
});

const UUID_PROP = '11111111-1111-4111-8111-111111111111';
const UUID_ROOM = '22222222-2222-4222-8222-222222222222';
const UUID_POST = '33333333-3333-4333-8333-333333333333';

describe('K0H2-4: RBAC & Validation cho Post + Moderation routes', () => {
  const app = buildApp();

  beforeEach(() => {
    vi.resetAllMocks();
    mocks.staffFindFirst.mockResolvedValue(null);
  });

  it('trả 401 khi gọi route bảo vệ của Post và Admin mà không có Bearer token', async () => {
    const resCreate = await request(app).post('/api/v1/posts').send({});
    const resPending = await request(app).get('/api/v1/admin/posts/pending');
    const resModerate = await request(app).patch(`/api/v1/admin/posts/${UUID_POST}/status`).send({ status: 'APPROVED' });

    expect(resCreate.status).toBe(401);
    expect(resPending.status).toBe(401);
    expect(resModerate.status).toBe(401);
  });

  it('chặn LANDLORD / TENANT / STAFF gọi API kiểm duyệt & bộ lọc từ khóa của ADMIN (403)', async () => {
    mocks.verifyToken.mockReturnValue({ id: 'landlord-1', av: 0, role: 'LANDLORD' });
    mocks.userFindUnique.mockResolvedValue(makeUser('LANDLORD', 'landlord-1'));

    const resPending = await request(app)
      .get('/api/v1/admin/posts/pending')
      .set('Authorization', 'Bearer token');
    const resApprove = await request(app)
      .patch(`/api/v1/admin/posts/${UUID_POST}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'APPROVED' });
    const resFilter = await request(app)
      .post('/api/v1/admin/content-filter')
      .set('Authorization', 'Bearer token')
      .send({ keyword: 'lừa đảo' });

    expect(resPending.status).toBe(403);
    expect(resApprove.status).toBe(403);
    expect(resFilter.status).toBe(403);

    mocks.verifyToken.mockReturnValue({ id: 'tenant-1', av: 0, role: 'TENANT' });
    mocks.userFindUnique.mockResolvedValue(makeUser('TENANT', 'tenant-1'));
    const resTenantDelete = await request(app)
      .delete(`/api/v1/admin/posts/${UUID_POST}`)
      .set('Authorization', 'Bearer token');
    expect(resTenantDelete.status).toBe(403);

    mocks.verifyToken.mockReturnValue({ id: 'staff-1', av: 0, role: 'TENANT' });
    mocks.userFindUnique.mockResolvedValue(makeUser('TENANT', 'staff-1'));
    mocks.staffFindFirst.mockResolvedValue({
      landlordId: 'landlord-1',
      permissions: ['PROPERTIES_ROOMS'],
    });
    const resStaffModerate = await request(app)
      .patch(`/api/v1/admin/posts/${UUID_POST}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'APPROVED' });
    expect(resStaffModerate.status).toBe(403);
  });

  it('ADMIN gửi trạng thái kiểm duyệt không hợp lệ (PENDING hoặc CLOSED) bị chặn 400', async () => {
    mocks.verifyToken.mockReturnValue({ id: 'admin-1', av: 0, role: 'ADMIN' });
    mocks.userFindUnique.mockResolvedValue(makeUser('ADMIN', 'admin-1'));

    const resPending = await request(app)
      .patch(`/api/v1/admin/posts/${UUID_POST}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'PENDING' });
    const resClosed = await request(app)
      .patch(`/api/v1/admin/posts/${UUID_POST}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'CLOSED' });

    expect(resPending.status).toBe(400);
    expect(resClosed.status).toBe(400);
    expect(mocks.adminUpdatePostStatus).not.toHaveBeenCalled();
  });

  it('ADMIN duyệt và từ chối tin hợp lệ trả 200', async () => {
    mocks.verifyToken.mockReturnValue({ id: 'admin-1', av: 0, role: 'ADMIN' });
    mocks.userFindUnique.mockResolvedValue(makeUser('ADMIN', 'admin-1'));
    mocks.adminUpdatePostStatus.mockResolvedValueOnce({ id: UUID_POST, status: 'APPROVED' });
    mocks.adminUpdatePostStatus.mockResolvedValueOnce({ id: UUID_POST, status: 'REJECTED' });

    const resApprove = await request(app)
      .patch(`/api/v1/admin/posts/${UUID_POST}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'APPROVED' });
    const resReject = await request(app)
      .patch(`/api/v1/admin/posts/${UUID_POST}/status`)
      .set('Authorization', 'Bearer token')
      .send({ status: 'REJECTED', reason: 'Thiếu thông tin phòng' });

    expect(resApprove.status).toBe(200);
    expect(resApprove.body.data.status).toBe('APPROVED');
    expect(resReject.status).toBe(200);
    expect(mocks.adminUpdatePostStatus).toHaveBeenNthCalledWith(2, UUID_POST, 'REJECTED', 'Thiếu thông tin phòng', 'admin-1');
  });

  it('chặn nhân viên (STAFF membership) không có quyền PROPERTIES_ROOMS đăng/sửa/xóa tin RENT_OUT (403)', async () => {
    mocks.verifyToken.mockReturnValue({ id: 'staff-1', av: 0, role: 'TENANT' });
    mocks.userFindUnique.mockResolvedValue(makeUser('TENANT', 'staff-1'));
    mocks.staffFindFirst.mockResolvedValue({
      landlordId: 'landlord-1',
      permissions: ['MAINTENANCE'],
    });

    const payload = {
      title: 'Phòng trọ mới',
      description: 'Mô tả phòng hợp lệ đủ độ dài',
      postType: 'RENT_OUT',
      propertyId: UUID_PROP,
      roomId: UUID_ROOM,
    };

    const resCreate = await request(app).post('/api/v1/posts').set('Authorization', 'Bearer token').send(payload);
    const resUpdate = await request(app)
      .put(`/api/v1/posts/${UUID_POST}`)
      .set('Authorization', 'Bearer token')
      .send({ title: 'Sửa tiêu đề' });
    const resDelete = await request(app).delete(`/api/v1/posts/${UUID_POST}`).set('Authorization', 'Bearer token');

    expect(resCreate.status).toBe(403);
    expect(resUpdate.status).toBe(403);
    expect(resDelete.status).toBe(403);
  });

  it('cho phép nhân viên có quyền PROPERTIES_ROOMS tạo tin thay mặt chủ trọ (dùng landlordId)', async () => {
    mocks.verifyToken.mockReturnValue({ id: 'staff-1', av: 0, role: 'TENANT' });
    mocks.userFindUnique.mockResolvedValue(makeUser('TENANT', 'staff-1'));
    mocks.staffFindFirst.mockResolvedValue({
      landlordId: 'landlord-1',
      permissions: ['PROPERTIES_ROOMS'],
    });
    mocks.postServiceCreate.mockResolvedValue({ id: UUID_POST, status: 'PENDING' });

    const resCreate = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', 'Bearer token')
      .send({
        title: 'Phòng trọ hợp lệ',
        description: 'Mô tả chi tiết hơn 10 ký tự',
        postType: 'RENT_OUT',
        propertyId: UUID_PROP,
        roomId: UUID_ROOM,
      });

    expect(resCreate.status).toBe(201);
    expect(mocks.postServiceCreate).toHaveBeenCalledWith(
      'landlord-1',
      expect.objectContaining({ postType: 'RENT_OUT' }),
      undefined,
    );
  });

  it('cho phép TENANT có STAFF membership (không có PROPERTIES_ROOMS) đăng/sửa/xóa tin FIND_ROOMMATE của chính mình với scope=tenant', async () => {
    mocks.verifyToken.mockReturnValue({ id: 'staff-1', av: 0, role: 'TENANT' });
    mocks.userFindUnique.mockResolvedValue(makeUser('TENANT', 'staff-1'));
    mocks.staffFindFirst.mockResolvedValue({
      landlordId: 'landlord-1',
      permissions: ['MAINTENANCE'],
    });
    mocks.postServiceCreate.mockResolvedValue({ id: UUID_POST, status: 'PENDING', postType: 'FIND_ROOMMATE' });
    mocks.postServiceUpdate.mockResolvedValue({ id: UUID_POST, status: 'PENDING' });
    mocks.postServiceDelete.mockResolvedValue({ id: UUID_POST });

    const resCreate = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', 'Bearer token')
      .send({
        title: 'Tìm bạn ở ghép Q3',
        description: 'Phòng sạch sẽ, chia tiền nhà minh bạch',
        postType: 'FIND_ROOMMATE',
      });
    const resUpdate = await request(app)
      .put(`/api/v1/posts/${UUID_POST}?scope=tenant`)
      .set('Authorization', 'Bearer token')
      .send({ title: 'Tìm bạn ở ghép Q3 (cập nhật)' });
    const resDelete = await request(app)
      .delete(`/api/v1/posts/${UUID_POST}?scope=tenant`)
      .set('Authorization', 'Bearer token');

    expect(resCreate.status).toBe(201);
    expect(mocks.postServiceCreate).toHaveBeenCalledWith(
      'staff-1',
      expect.objectContaining({ postType: 'FIND_ROOMMATE' }),
      undefined,
    );
    expect(resUpdate.status).toBe(200);
    expect(mocks.postServiceUpdate).toHaveBeenCalledWith(
      'staff-1',
      UUID_POST,
      expect.objectContaining({ title: 'Tìm bạn ở ghép Q3 (cập nhật)' }),
      undefined,
    );
    expect(resDelete.status).toBe(200);
    expect(mocks.postServiceDelete).toHaveBeenCalledWith('staff-1', 'TENANT', UUID_POST);
  });

  it('GET /posts/:id dùng authenticateOptional: khách truyền undefined, user đăng nhập truyền req.user', async () => {
    mocks.postServiceGetById.mockResolvedValue({ id: UUID_POST, status: 'APPROVED' });

    const resPublic = await request(app).get(`/api/v1/posts/${UUID_POST}`);
    expect(resPublic.status).toBe(200);
    expect(mocks.postServiceGetById).toHaveBeenCalledWith(UUID_POST, undefined);

    mocks.verifyToken.mockReturnValue({ id: 'admin-1', av: 0, role: 'ADMIN' });
    mocks.userFindUnique.mockResolvedValue(makeUser('ADMIN', 'admin-1'));
    const resAdmin = await request(app)
      .get(`/api/v1/posts/${UUID_POST}`)
      .set('Authorization', 'Bearer token');
    expect(resAdmin.status).toBe(200);
    expect(mocks.postServiceGetById).toHaveBeenLastCalledWith(
      UUID_POST,
      expect.objectContaining({ id: 'admin-1', role: 'ADMIN' }),
    );
  });

  it('validate đầu vào: RENT_OUT thiếu roomId/propertyId hoặc title/description ngắn khi tạo/sửa trả 400', async () => {
    mocks.verifyToken.mockReturnValue({ id: 'landlord-1', av: 0, role: 'LANDLORD' });
    mocks.userFindUnique.mockResolvedValue(makeUser('LANDLORD', 'landlord-1'));

    const resMissingRoom = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', 'Bearer token')
      .send({
        title: 'AB',
        description: 'ngắn',
        postType: 'RENT_OUT',
      });

    const resInvalidUpdate = await request(app)
      .put(`/api/v1/posts/${UUID_POST}`)
      .set('Authorization', 'Bearer token')
      .send({
        title: 'AB',
        description: 'ngắn',
      });

    expect(resMissingRoom.status).toBe(400);
    expect(resMissingRoom.body.errors.map((e: { field: string }) => e.field)).toEqual(
      expect.arrayContaining(['title', 'description', 'roomId', 'propertyId']),
    );
    expect(resInvalidUpdate.status).toBe(400);
    expect(resInvalidUpdate.body.errors.map((e: { field: string }) => e.field)).toEqual(
      expect.arrayContaining(['title', 'description']),
    );
  });
});
