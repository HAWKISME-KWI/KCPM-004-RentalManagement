import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../src/utils/AppError';

/**
 * K0H2-4: Kiểm chứng máy trạng thái tin đăng (PENDING -> APPROVED / REJECTED / CLOSED)
 * và luồng kiểm duyệt, lọc từ khóa cấm, phân quyền tác giả/Admin.
 */
const mocks = vi.hoisted(() => ({
  postFindUnique: vi.fn(),
  postFindFirst: vi.fn(),
  postFindMany: vi.fn(),
  postCount: vi.fn(),
  postCreate: vi.fn(),
  postUpdate: vi.fn(),
  postUpdateMany: vi.fn(),
  postDelete: vi.fn(),
  postImageCreateMany: vi.fn(),
  roomFindUnique: vi.fn(),
  propertyFindUnique: vi.fn(),
  contractFindFirst: vi.fn(),
  contentFilterFindMany: vi.fn(),
  contentFilterUpsert: vi.fn(),
  contentFilterFindUnique: vi.fn(),
  contentFilterDelete: vi.fn(),
  transaction: vi.fn(),
  queryRaw: vi.fn(),
  userUpdate: vi.fn(),
  refreshTokenUpdateMany: vi.fn(),
  uploadImage: vi.fn(),
  deleteImage: vi.fn(),
  notifyAdmins: vi.fn(),
  createNotification: vi.fn(),
  recordAudit: vi.fn(),
  loadKycState: vi.fn(),
  assertKycApproved: vi.fn(),
}));

vi.mock('../../src/config/db', () => {
  const prismaMock = {
    $transaction: mocks.transaction,
    post: {
      findUnique: mocks.postFindUnique,
      findFirst: mocks.postFindFirst,
      findMany: mocks.postFindMany,
      count: mocks.postCount,
      create: mocks.postCreate,
      update: mocks.postUpdate,
      updateMany: mocks.postUpdateMany,
      delete: mocks.postDelete,
    },
    postImage: { createMany: mocks.postImageCreateMany },
    room: { findUnique: mocks.roomFindUnique },
    property: { findUnique: mocks.propertyFindUnique },
    contract: { findFirst: mocks.contractFindFirst },
    contentFilterKeyword: {
      findMany: mocks.contentFilterFindMany,
      upsert: mocks.contentFilterUpsert,
      findUnique: mocks.contentFilterFindUnique,
      delete: mocks.contentFilterDelete,
    },
  };
  return { default: prismaMock };
});

vi.mock('../../src/services/storage.service', () => ({
  storageService: {
    uploadImage: mocks.uploadImage,
    deleteImage: mocks.deleteImage,
  },
}));

vi.mock('../../src/services/notification.service', () => ({
  notificationService: {
    notifyAdmins: mocks.notifyAdmins,
    createNotification: mocks.createNotification,
  },
}));

vi.mock('../../src/services/audit.service', () => ({
  auditService: { record: mocks.recordAudit },
}));

vi.mock('../../src/services/kycGate.service', () => ({
  loadKycState: mocks.loadKycState,
  assertKycApproved: mocks.assertKycApproved,
}));

vi.mock('../../src/services/roomType.service', () => ({
  roomTypeService: { getAll: vi.fn(), create: vi.fn() },
}));

vi.mock('../../src/socket/sessionInvalidation', () => ({
  invalidateUserSockets: vi.fn(),
}));

import { postService } from '../../src/services/post.service';
import { adminService } from '../../src/services/admin.service';
import { matchingService } from '../../src/services/matching.service';
import { roomDemandService } from '../../src/services/roomDemand.service';

const UUID_PROP = '11111111-1111-4111-8111-111111111111';
const UUID_ROOM = '22222222-2222-4222-8222-222222222222';
const UUID_POST = '33333333-3333-4333-8333-333333333333';
const UUID_LANDLORD = '44444444-4444-4444-8444-444444444444';
const UUID_TENANT = '55555555-5555-4555-8555-555555555555';
const UUID_ADMIN = '66666666-6666-4666-8666-666666666666';

describe('K0H2-4: Post state machine & moderation (postService + adminService)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.contentFilterFindMany.mockResolvedValue([]);
    mocks.notifyAdmins.mockResolvedValue(undefined);
    mocks.createNotification.mockResolvedValue(undefined);
    mocks.recordAudit.mockResolvedValue(undefined);
    mocks.deleteImage.mockResolvedValue(undefined);
    mocks.uploadImage.mockResolvedValue('https://res.cloudinary.com/demo/image/upload/p1.jpg');
  });

  describe('1. Tạo tin đăng & trạng thái khởi tạo PENDING (BR-04, BR-05)', () => {
    it('chủ trọ tạo tin RENT_OUT hợp lệ -> khởi tạo PENDING và báo cho Admin', async () => {
      mocks.roomFindUnique.mockResolvedValue({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4500000,
        status: 'AVAILABLE',
        propertyId: UUID_PROP,
        property: { landlordId: UUID_LANDLORD },
      });
      mocks.postFindFirst.mockResolvedValue(null);
      mocks.propertyFindUnique.mockResolvedValue({ landlordId: UUID_LANDLORD, address: '123 Test St' });
      mocks.postCreate.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        title: '[P.101] Phòng trọ mới',
        status: 'PENDING',
      });
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        status: 'PENDING',
        title: '[P.101] Phòng trọ mới',
        images: [],
      });

      const created = await postService.createPost(
        UUID_LANDLORD,
        {
          title: 'Phòng trọ mới',
          description: 'Phòng sạch đẹp đầy đủ nội thất',
          postType: 'RENT_OUT',
          propertyId: UUID_PROP,
          roomId: UUID_ROOM,
        },
        [],
      );

      expect(mocks.postCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            authorId: UUID_LANDLORD,
            status: 'PENDING',
            title: '[P.101] Phòng trọ mới',
            price: 4500000,
          }),
        }),
      );
      expect(mocks.notifyAdmins).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'POST_PENDING', referenceId: UUID_POST }),
        expect.any(Function),
      );
      expect(created?.status).toBe('PENDING');
    });

    it('chặn từ khóa bị cấm (không phân biệt hoa/thường tiếng Việt) khi tạo tin (BR-05)', async () => {
      mocks.contentFilterFindMany.mockResolvedValue([{ keyword: 'cờ bạc' }]);

      await expect(
        postService.createPost(
          UUID_LANDLORD,
          {
            title: 'Cho thuê phòng gần khu CỜ BẠC uy tín',
            description: 'Mô tả phòng trọ hợp lệ dài hơn 10 ký tự',
            postType: 'FIND_ROOM',
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.postCreate).not.toHaveBeenCalled();
    });

    it('chặn tenant chưa duyệt KYC khi đăng tin FIND_ROOMMATE (403)', async () => {
      mocks.loadKycState.mockResolvedValue({ status: 'PENDING' });
      mocks.assertKycApproved.mockImplementation(() => {
        throw new AppError('Bạn cần xác minh KYC trước khi đăng tin tìm bạn ở ghép', 403, 'TENANT_KYC_REQUIRED');
      });

      await expect(
        postService.createPost(
          UUID_TENANT,
          {
            title: 'Tìm bạn ở ghép quận 1',
            description: 'Phòng thoáng mát, chia sẻ tiền nhà hợp lý',
            postType: 'FIND_ROOMMATE',
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 403, code: 'TENANT_KYC_REQUIRED' });
    });

    it('chặn chủ trọ đăng thêm tin RENT_OUT khi phòng đã có tin PENDING hoặc APPROVED', async () => {
      mocks.roomFindUnique.mockResolvedValue({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4500000,
        status: 'AVAILABLE',
        propertyId: UUID_PROP,
        property: { landlordId: UUID_LANDLORD },
      });
      mocks.postFindFirst.mockResolvedValueOnce({ id: 'existing-post', title: 'Old post' });

      await expect(
        postService.createPost(
          UUID_LANDLORD,
          {
            title: 'Tin thứ 2 cho cùng phòng',
            description: 'Mô tả phòng hợp lệ hơn 10 ký tự',
            postType: 'RENT_OUT',
            propertyId: UUID_PROP,
            roomId: UUID_ROOM,
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('chặn đăng tin RENT_OUT cho phòng không thuộc quyền sở hữu (403)', async () => {
      mocks.roomFindUnique.mockResolvedValue({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4500000,
        status: 'AVAILABLE',
        propertyId: UUID_PROP,
        property: { landlordId: 'other-landlord' },
      });

      await expect(
        postService.createPost(
          UUID_LANDLORD,
          {
            title: 'Đăng ké phòng người khác',
            description: 'Mô tả phòng hợp lệ hơn 10 ký tự',
            postType: 'RENT_OUT',
            propertyId: UUID_PROP,
            roomId: UUID_ROOM,
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('chặn chủ trọ đăng tin RENT_OUT khi phòng không ở trạng thái AVAILABLE (RENTED/MAINTENANCE -> 400)', async () => {
      mocks.roomFindUnique.mockResolvedValue({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4500000,
        status: 'RENTED',
        propertyId: UUID_PROP,
        property: { landlordId: UUID_LANDLORD },
      });

      await expect(
        postService.createPost(
          UUID_LANDLORD,
          {
            title: 'Đăng tin phòng đã thuê',
            description: 'Mô tả phòng hợp lệ hơn 10 ký tự',
            postType: 'RENT_OUT',
            propertyId: UUID_PROP,
            roomId: UUID_ROOM,
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(mocks.postCreate).not.toHaveBeenCalled();
    });

    it('chặn tạo tin trùng tiêu đề tại cùng địa chỉ (DUPLICATE_POST_NAME_ADDRESS -> 400)', async () => {
      mocks.roomFindUnique.mockResolvedValue({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4500000,
        status: 'AVAILABLE',
        propertyId: UUID_PROP,
        property: { landlordId: UUID_LANDLORD },
      });
      mocks.postFindFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 'dup-post-1' });
      mocks.propertyFindUnique.mockResolvedValue({ landlordId: UUID_LANDLORD, address: '123 Test St' });

      await expect(
        postService.createPost(
          UUID_LANDLORD,
          {
            title: 'Phòng trọ mới',
            description: 'Mô tả phòng hợp lệ hơn 10 ký tự',
            postType: 'RENT_OUT',
            propertyId: UUID_PROP,
            roomId: UUID_ROOM,
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 400, code: 'DUPLICATE_POST_NAME_ADDRESS' });
    });

    it('tenant đã duyệt KYC tạo tin FIND_ROOMMATE (không gắn phòng) -> PENDING và tự gán expiredAt ~30 ngày', async () => {
      mocks.loadKycState.mockResolvedValue({ status: 'APPROVED' });
      mocks.assertKycApproved.mockReturnValue(undefined);
      mocks.postCreate.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_TENANT,
        title: 'Tìm bạn ở ghép Q1',
        postType: 'FIND_ROOMMATE',
        status: 'PENDING',
      });
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        status: 'PENDING',
        postType: 'FIND_ROOMMATE',
        images: [],
      });

      const created = await postService.createPost(
        UUID_TENANT,
        {
          title: 'Tìm bạn ở ghép Q1',
          description: 'Sạch sẽ, giờ giấc tự do, chia đều chi phí',
          postType: 'FIND_ROOMMATE',
          price: 2000000,
        },
        [],
      );

      expect(mocks.postCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            authorId: UUID_TENANT,
            postType: 'FIND_ROOMMATE',
            status: 'PENDING',
            price: 2000000,
            expiredAt: expect.any(Date),
          }),
        }),
      );
      expect(mocks.notifyAdmins).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'POST_PENDING', referenceId: UUID_POST }),
        expect.any(Function),
      );
      expect(created?.status).toBe('PENDING');
    });

    it('tenant có hợp đồng ACTIVE tạo tin FIND_ROOMMATE gắn phòng -> PENDING; chặn nếu không có hợp đồng ACTIVE hoặc là chủ trọ (403)', async () => {
      mocks.loadKycState.mockResolvedValue({ status: 'APPROVED' });
      mocks.assertKycApproved.mockReturnValue(undefined);

      // 1. Chủ trọ không được tạo tin FIND_ROOMMATE gắn phòng của mình
      mocks.roomFindUnique.mockResolvedValueOnce({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4000000,
        status: 'RENTED',
        propertyId: UUID_PROP,
        property: { landlordId: UUID_LANDLORD },
      });
      await expect(
        postService.createPost(
          UUID_LANDLORD,
          {
            title: 'Chủ trọ đăng ở ghép',
            description: 'Mô tả hợp lệ hơn 10 ký tự',
            postType: 'FIND_ROOMMATE',
            roomId: UUID_ROOM,
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 403 });

      // 2. Tenant không có hợp đồng ACTIVE cho phòng -> chặn 403
      mocks.roomFindUnique.mockResolvedValueOnce({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4000000,
        status: 'RENTED',
        propertyId: UUID_PROP,
        property: { landlordId: UUID_LANDLORD },
      });
      mocks.contractFindFirst.mockResolvedValueOnce(null);
      await expect(
        postService.createPost(
          UUID_TENANT,
          {
            title: 'Ở ghép phòng chưa thuê',
            description: 'Mô tả hợp lệ hơn 10 ký tự',
            postType: 'FIND_ROOMMATE',
            roomId: UUID_ROOM,
          },
          [],
        ),
      ).rejects.toMatchObject({ statusCode: 403 });

      // 3. Tenant có hợp đồng ACTIVE cho phòng -> tạo thành công ở trạng thái PENDING
      mocks.roomFindUnique.mockResolvedValueOnce({
        id: UUID_ROOM,
        roomNumber: '101',
        priceMonthly: 4000000,
        status: 'RENTED',
        propertyId: UUID_PROP,
        property: { landlordId: UUID_LANDLORD },
      });
      mocks.contractFindFirst.mockResolvedValueOnce({ id: 'contract-1' });
      mocks.propertyFindUnique.mockResolvedValueOnce({ landlordId: UUID_LANDLORD, address: '123 Test St' });
      mocks.postFindFirst.mockResolvedValueOnce(null);
      mocks.postCreate.mockResolvedValueOnce({
        id: UUID_POST,
        status: 'PENDING',
        postType: 'FIND_ROOMMATE',
      });
      mocks.postFindUnique.mockResolvedValueOnce({
        id: UUID_POST,
        status: 'PENDING',
        postType: 'FIND_ROOMMATE',
        images: [],
      });

      const created = await postService.createPost(
        UUID_TENANT,
        {
          title: 'Tìm bạn ở ghép P.101',
          description: 'Mô tả hợp lệ hơn 10 ký tự',
          postType: 'FIND_ROOMMATE',
          propertyId: UUID_PROP,
          roomId: UUID_ROOM,
        },
        [],
      );
      expect(created?.status).toBe('PENDING');
    });
  });

  describe('2. Hiển thị công khai & kiểm soát truy cập theo trạng thái (BR-04)', () => {
    it('getApprovedPosts luôn chỉ lọc status=APPROVED, phòng AVAILABLE và chưa hết hạn', async () => {
      mocks.postFindMany.mockResolvedValue([]);

      await postService.getApprovedPosts({ postType: 'RENT_OUT', page: '1', limit: '10' });

      expect(mocks.postFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'APPROVED',
            postType: 'RENT_OUT',
            AND: [{ OR: [{ roomId: null }, { room: { status: 'AVAILABLE' } }] }],
          }),
        }),
      );
    });

    it('searchPosts luôn ép status=APPROVED, phòng AVAILABLE và chưa hết hạn để không lộ tin PENDING/REJECTED/CLOSED', async () => {
      mocks.postCount.mockResolvedValue(0);
      mocks.postFindMany.mockResolvedValue([]);

      await postService.searchPosts({ keyword: 'Quận 1', page: 1, limit: 10 });

      expect(mocks.postCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'APPROVED',
            AND: expect.arrayContaining([
              expect.objectContaining({
                OR: [{ expiredAt: null }, { expiredAt: { gt: expect.any(Date) } }],
              }),
              expect.objectContaining({
                OR: [{ roomId: null }, { room: { status: 'AVAILABLE' } }],
              }),
            ]),
          }),
        }),
      );
    });

    it('matchingService.getRoommatePosts luôn lọc status=APPROVED, FIND_ROOMMATE, author isActive và chưa hết hạn', async () => {
      mocks.postFindMany.mockResolvedValue([]);

      await matchingService.getRoommatePosts({ keyword: 'gọn gàng' });

      expect(mocks.postFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'APPROVED',
            postType: 'FIND_ROOMMATE',
            author: expect.objectContaining({ isActive: true }),
            AND: expect.arrayContaining([
              expect.objectContaining({
                OR: [{ expiredAt: null }, { expiredAt: { gt: expect.any(Date) } }],
              }),
            ]),
          }),
        }),
      );
    });

    it('getById ẩn tin APPROVED đã hết hạn hoặc phòng không còn AVAILABLE với khách công khai (404), nhưng cho tác giả/ADMIN xem', async () => {
      const expiredApprovedPost = {
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        status: 'APPROVED',
        room: { status: 'AVAILABLE' },
        expiredAt: new Date(Date.now() - 60_000),
      };
      mocks.postFindUnique.mockResolvedValueOnce(expiredApprovedPost);
      await expect(postService.getById(UUID_POST, undefined)).rejects.toMatchObject({ statusCode: 404 });

      const rentedRoomPost = {
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        status: 'APPROVED',
        room: { status: 'RENTED' },
        expiredAt: null,
      };
      mocks.postFindUnique.mockResolvedValue(rentedRoomPost);
      await expect(postService.getById(UUID_POST, { id: UUID_TENANT, role: 'TENANT' })).rejects.toMatchObject({
        statusCode: 404,
      });
      await expect(postService.getById(UUID_POST, { id: UUID_LANDLORD, role: 'LANDLORD' })).resolves.toMatchObject({
        id: UUID_POST,
      });
      await expect(postService.getById(UUID_POST, { id: UUID_ADMIN, role: 'ADMIN' })).resolves.toMatchObject({
        id: UUID_POST,
      });
    });

    it.each(['PENDING', 'REJECTED', 'CLOSED'] as const)(
      'getById ẩn tin ở trạng thái %s với khách vãng lai và user khác (404), nhưng cho tác giả/ADMIN xem',
      async (status) => {
        const postRecord = {
          id: UUID_POST,
          authorId: UUID_LANDLORD,
          status,
          room: { status: 'AVAILABLE' },
          expiredAt: null,
        };
        mocks.postFindUnique.mockResolvedValue(postRecord);

        await expect(postService.getById(UUID_POST, undefined)).rejects.toMatchObject({ statusCode: 404 });
        await expect(postService.getById(UUID_POST, { id: UUID_TENANT, role: 'TENANT' })).rejects.toMatchObject({
          statusCode: 404,
        });

        await expect(postService.getById(UUID_POST, { id: UUID_LANDLORD, role: 'LANDLORD' })).resolves.toMatchObject({
          id: UUID_POST,
          status,
        });
        await expect(postService.getById(UUID_POST, { id: UUID_ADMIN, role: 'ADMIN' })).resolves.toMatchObject({
          id: UUID_POST,
          status,
        });
      },
    );
  });

  describe('3. Chỉnh sửa, chuyển lại PENDING & xóa tin theo vai trò', () => {
    it('chặn người không phải tác giả sửa bài đăng (403)', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        status: 'APPROVED',
        title: 'Tin cũ',
        description: 'Mô tả cũ hợp lệ',
      });

      await expect(
        postService.updatePost(UUID_TENANT, UUID_POST, { title: 'Cố sửa tin người khác' }),
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('sửa nội dung tin đang APPROVED -> tự động quay về PENDING để Admin duyệt lại', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        status: 'APPROVED',
        postType: 'FIND_ROOM',
        roomId: null,
        title: 'Tin cũ',
        description: 'Mô tả cũ hợp lệ',
      });
      mocks.postUpdate.mockResolvedValue({
        id: UUID_POST,
        title: 'Tin đã sửa nội dung',
        status: 'PENDING',
      });

      const updated = await postService.updatePost(UUID_LANDLORD, UUID_POST, {
        title: 'Tin đã sửa nội dung',
      });

      expect(mocks.postUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: UUID_POST },
          data: expect.objectContaining({ status: 'PENDING', title: 'Tin đã sửa nội dung' }),
        }),
      );
      expect(updated.status).toBe('PENDING');
    });

    it('sửa nội dung tin bị REJECTED -> tự động chuyển lại PENDING để Admin duyệt lại', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_TENANT,
        status: 'REJECTED',
        postType: 'FIND_ROOMMATE',
        roomId: null,
        title: 'Tin bị từ chối cũ',
        description: 'Mô tả cũ bị thiếu thông tin',
      });
      mocks.postUpdate.mockResolvedValue({
        id: UUID_POST,
        description: 'Mô tả đã bổ sung đầy đủ thông tin phòng và nội quy',
        status: 'PENDING',
      });

      const updated = await postService.updatePost(UUID_TENANT, UUID_POST, {
        description: 'Mô tả đã bổ sung đầy đủ thông tin phòng và nội quy',
      });

      expect(mocks.postUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: UUID_POST },
          data: expect.objectContaining({ status: 'PENDING' }),
        }),
      );
      expect(updated.status).toBe('PENDING');
    });

    it('chặn sửa tin khi nội dung mới chứa từ khóa bị cấm (400)', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        status: 'APPROVED',
        postType: 'FIND_ROOM',
        roomId: null,
        title: 'Tin hợp lệ',
        description: 'Mô tả hợp lệ ban đầu',
      });
      mocks.contentFilterFindMany.mockResolvedValue([{ keyword: 'lừa đảo' }]);

      await expect(
        postService.updatePost(UUID_LANDLORD, UUID_POST, {
          description: 'Cập nhật nội dung có từ LỪA ĐẢO',
        }),
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(mocks.postUpdate).not.toHaveBeenCalled();
    });

    it('ghi nhận hành vi hiện tại: updatePost bỏ qua field status nếu truyền status=CLOSED mà không đổi nội dung', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        status: 'APPROVED',
        postType: 'FIND_ROOM',
        roomId: null,
        title: 'Tin đang hiển thị',
        description: 'Mô tả hợp lệ',
      });
      mocks.postUpdate.mockResolvedValue({
        id: UUID_POST,
        status: 'APPROVED',
      });

      await postService.updatePost(UUID_LANDLORD, UUID_POST, { status: 'CLOSED' });

      expect(mocks.postUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'APPROVED' }),
        }),
      );
    });

    it('deletePost cho phép tác giả hoặc ADMIN xóa, chặn user khác (403)', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        images: [{ imageUrl: 'https://res.cloudinary.com/demo/image/upload/p1.jpg' }],
      });
      mocks.postDelete.mockResolvedValue({ id: UUID_POST });

      await expect(postService.deletePost(UUID_TENANT, 'TENANT', UUID_POST)).rejects.toMatchObject({
        statusCode: 403,
      });

      await postService.deletePost(UUID_ADMIN, 'ADMIN', UUID_POST);
      expect(mocks.postDelete).toHaveBeenCalledWith({ where: { id: UUID_POST } });
      expect(mocks.deleteImage).toHaveBeenCalled();
      expect(mocks.recordAudit).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'DELETE_POST', entityId: UUID_POST }),
      );
    });
  });

  describe('4. Luồng Admin kiểm duyệt & quản lý từ khóa cấm (UR-28, UR-31)', () => {
    it('getPendingPosts chỉ lấy danh sách bài PENDING theo thứ tự cũ nhất trước', async () => {
      mocks.postFindMany.mockResolvedValue([{ id: UUID_POST, status: 'PENDING' }]);

      const rows = await adminService.getPendingPosts();

      expect(mocks.postFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'PENDING' },
          orderBy: { createdAt: 'asc' },
        }),
      );
      expect(rows).toHaveLength(1);
    });

    it('Admin duyệt bài hợp lệ -> chuyển APPROVED, ghi audit APPROVE_POST và gửi POST_APPROVED', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        title: 'Phòng Q1',
        authorId: UUID_LANDLORD,
        status: 'PENDING',
        expiredAt: null,
        author: { id: UUID_LANDLORD, isActive: true },
        room: { id: UUID_ROOM, status: 'AVAILABLE' },
      });
      mocks.postUpdate.mockResolvedValue({ id: UUID_POST, status: 'APPROVED' });

      const result = await adminService.updatePostStatus(UUID_POST, 'APPROVED', undefined, UUID_ADMIN);

      expect(result.status).toBe('APPROVED');
      expect(mocks.recordAudit).toHaveBeenCalledWith(
        expect.objectContaining({ userId: UUID_ADMIN, action: 'APPROVE_POST', entityId: UUID_POST }),
      );
      expect(mocks.createNotification).toHaveBeenCalledWith(
        UUID_LANDLORD,
        'Bài đăng được duyệt',
        expect.stringContaining('Phòng Q1'),
        'POST_APPROVED',
        UUID_POST,
      );
    });

    it('chặn Admin duyệt bài khi tài khoản tác giả bị khóa hoặc phòng không còn trống (400)', async () => {
      mocks.postFindUnique.mockResolvedValueOnce({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        expiredAt: null,
        author: { id: UUID_LANDLORD, isActive: false },
        room: { id: UUID_ROOM, status: 'AVAILABLE' },
      });

      await expect(adminService.updatePostStatus(UUID_POST, 'APPROVED', undefined, UUID_ADMIN)).rejects.toMatchObject({
        statusCode: 400,
      });

      mocks.postFindUnique.mockResolvedValueOnce({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        expiredAt: null,
        author: { id: UUID_LANDLORD, isActive: true },
        room: { id: UUID_ROOM, status: 'RENTED' },
      });

      await expect(adminService.updatePostStatus(UUID_POST, 'APPROVED', undefined, UUID_ADMIN)).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(mocks.postUpdate).not.toHaveBeenCalled();
    });

    it('Admin từ chối bài -> chuyển REJECTED, ghi audit REJECT_POST và gửi lý do qua POST_REJECTED', async () => {
      mocks.postFindUnique.mockResolvedValue({
        id: UUID_POST,
        title: 'Phòng thiếu ảnh thật',
        authorId: UUID_LANDLORD,
        status: 'PENDING',
        expiredAt: null,
        author: { id: UUID_LANDLORD, isActive: true },
        room: null,
      });
      mocks.postUpdate.mockResolvedValue({ id: UUID_POST, status: 'REJECTED' });

      const result = await adminService.updatePostStatus(
        UUID_POST,
        'REJECTED',
        'Ảnh không khớp thực tế',
        UUID_ADMIN,
      );

      expect(result.status).toBe('REJECTED');
      expect(mocks.recordAudit).toHaveBeenCalledWith(
        expect.objectContaining({ userId: UUID_ADMIN, action: 'REJECT_POST', entityId: UUID_POST }),
      );
      expect(mocks.createNotification).toHaveBeenCalledWith(
        UUID_LANDLORD,
        'Bài đăng bị từ chối',
        expect.stringContaining('Ảnh không khớp thực tế'),
        'POST_REJECTED',
        UUID_POST,
      );
    });

    it('chặn Admin duyệt bài khi bài không tồn tại (404) hoặc đã hết hạn (400)', async () => {
      mocks.postFindUnique.mockResolvedValueOnce(null);
      await expect(adminService.updatePostStatus(UUID_POST, 'APPROVED', undefined, UUID_ADMIN)).rejects.toMatchObject({
        statusCode: 404,
      });

      mocks.postFindUnique.mockResolvedValueOnce({
        id: UUID_POST,
        authorId: UUID_LANDLORD,
        expiredAt: new Date(Date.now() - 60_000),
        author: { id: UUID_LANDLORD, isActive: true },
        room: null,
      });
      await expect(adminService.updatePostStatus(UUID_POST, 'APPROVED', undefined, UUID_ADMIN)).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(mocks.postUpdate).not.toHaveBeenCalled();
    });

    it('Admin khóa tài khoản tác giả -> tự động ẩn toàn bộ tin PENDING/APPROVED của user sang CLOSED', async () => {
      const tx = {
        $queryRaw: mocks.queryRaw,
        user: { update: mocks.userUpdate },
        refreshToken: { updateMany: mocks.refreshTokenUpdateMany },
        post: { updateMany: mocks.postUpdateMany },
      };
      mocks.transaction.mockImplementationOnce(async (cb: (txClient: typeof tx) => Promise<unknown>) => cb(tx));
      mocks.queryRaw.mockResolvedValueOnce([{ id: UUID_LANDLORD, role: 'LANDLORD', is_active: true }]);
      mocks.userUpdate.mockResolvedValueOnce({
        id: UUID_LANDLORD,
        email: 'landlord@rental.local',
        fullName: 'Landlord',
        phone: null,
        role: 'LANDLORD',
        isActive: false,
      });
      mocks.refreshTokenUpdateMany.mockResolvedValueOnce({ count: 1 });
      mocks.postUpdateMany.mockResolvedValueOnce({ count: 2 });

      await adminService.updateUserStatus(UUID_ADMIN, UUID_LANDLORD, false, 'Vi phạm kiểm duyệt');

      expect(mocks.postUpdateMany).toHaveBeenCalledWith({
        where: { authorId: UUID_LANDLORD, status: { in: ['APPROVED', 'PENDING'] } },
        data: { status: 'CLOSED' },
      });
    });

    it('roomDemandService.reopenLatestRentOutPost chỉ mở lại tin RENT_OUT đã CLOSED (không mở lại FIND_ROOMMATE)', async () => {
      const tx = {
        post: {
          findFirst: mocks.postFindFirst,
          updateMany: mocks.postUpdateMany,
        },
      };
      mocks.postFindFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: UUID_POST });
      mocks.postUpdateMany.mockResolvedValueOnce({ count: 1 });

      const now = new Date('2026-12-16T00:00:00Z');
      await roomDemandService.reopenLatestRentOutPost(tx as never, UUID_ROOM, now);

      expect(mocks.postFindFirst).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          where: expect.objectContaining({
            roomId: UUID_ROOM,
            postType: 'RENT_OUT',
            status: 'CLOSED',
          }),
        }),
      );
      expect(mocks.postUpdateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: UUID_POST, status: 'CLOSED' },
          data: expect.objectContaining({ status: 'APPROVED' }),
        }),
      );
    });

    it('Admin xóa bài đăng vi phạm -> xóa DB, dọn ảnh và ghi audit DELETE_REPORTED_POST; trả 404 nếu không tồn tại', async () => {
      mocks.postFindUnique.mockResolvedValueOnce(null);
      await expect(adminService.deletePost(UUID_ADMIN, UUID_POST)).rejects.toMatchObject({ statusCode: 404 });

      mocks.postFindUnique.mockResolvedValueOnce({
        id: UUID_POST,
        images: [{ imageUrl: 'https://res.cloudinary.com/demo/image/upload/p2.jpg' }],
      });
      mocks.postDelete.mockResolvedValueOnce({ id: UUID_POST });

      await adminService.deletePost(UUID_ADMIN, UUID_POST);

      expect(mocks.postDelete).toHaveBeenCalledWith({ where: { id: UUID_POST } });
      expect(mocks.deleteImage).toHaveBeenCalledWith('https://res.cloudinary.com/demo/image/upload/p2.jpg');
      expect(mocks.recordAudit).toHaveBeenCalledWith({
        userId: UUID_ADMIN,
        action: 'DELETE_REPORTED_POST',
        entityType: 'Post',
        entityId: UUID_POST,
      });
    });

    it('addContentFilterKeyword chuẩn hóa lowercase + trim và chặn từ khóa rỗng', async () => {
      await expect(adminService.addContentFilterKeyword('   ', UUID_ADMIN)).rejects.toMatchObject({
        statusCode: 400,
      });

      mocks.contentFilterUpsert.mockResolvedValue({ id: 'kw-1', keyword: 'lừa đảo' });
      const created = await adminService.addContentFilterKeyword('  LỪA ĐẢO  ', UUID_ADMIN);

      expect(mocks.contentFilterUpsert).toHaveBeenCalledWith({
        where: { keyword: 'lừa đảo' },
        update: {},
        create: { keyword: 'lừa đảo' },
      });
      expect(created.keyword).toBe('lừa đảo');
    });
  });
});
