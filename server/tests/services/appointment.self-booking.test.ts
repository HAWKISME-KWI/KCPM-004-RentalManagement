import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appointmentService } from '../../src/services/appointment.service';

/**
 * K0H2-19 — bổ sung coverage cho nhánh chặn tự đặt lịch
 * (appointment.service.ts:112-115 — `landlordId === tenantId` -> AppError 400).
 *
 * Nhánh này không đi tới được qua HTTP (route POST /appointments chỉ mở cho
 * TENANT, và phòng của chủ trọ phải còn trống mới tới được bước so sánh), nên
 * test gọi thẳng service. Prisma và notification được mock, không chạm DB thật.
 *
 * Ba lớp chặn nằm TRƯỚC nhánh này (403 của authorize, 400 của validate, 401
 * của authenticate) do `server/tests/services/appointment-self-booking-test.js`
 * kiểm tra qua HTTP.
 */
const mocks = vi.hoisted(() => ({
  postFindUnique: vi.fn(),
  roomFindUnique: vi.fn(),
  appointmentCreate: vi.fn(),
  notify: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    post: { findUnique: mocks.postFindUnique },
    room: { findUnique: mocks.roomFindUnique },
    appointment: { create: mocks.appointmentCreate },
  },
}));

vi.mock('../../src/services/notification.service', () => ({
  notificationService: { createNotification: mocks.notify },
}));

type ServiceError = { statusCode: number; message: string };

const ROOM_ID = '11111111-1111-4111-8111-111111111111';
const futureTime = () => new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

const postRow = () => ({
  id: 'post-1',
  status: 'APPROVED',
  postType: 'RENT_OUT',
  expiredAt: null,
  roomId: ROOM_ID,
  authorId: 'landlord-1',
  property: { landlordId: 'landlord-1' },
  room: { id: ROOM_ID, status: 'AVAILABLE', contracts: [] },
});

beforeEach(() => {
  vi.resetAllMocks();
  mocks.postFindUnique.mockResolvedValue(postRow());
  mocks.roomFindUnique.mockResolvedValue({
    id: ROOM_ID,
    roomNumber: 'P.101',
    status: 'AVAILABLE',
    contracts: [],
    property: { landlordId: 'landlord-1' },
  });
  mocks.appointmentCreate.mockResolvedValue({ id: 'appointment-1', status: 'PENDING' });
  mocks.notify.mockResolvedValue({ id: 'notification-1' });
});

describe('appointmentService.createAppointment — chặn tự đặt lịch (landlordId === tenantId)', () => {
  const SELF_BOOKING_MESSAGE = 'Bạn không thể tự đặt lịch xem phòng của chính mình';

  // Gọi thẳng service (không qua controller/HTTP) và trả về lỗi được ném ra.
  const bookAsOwner = async (ownerId: string, data: Record<string, unknown>) => {
    const error = await appointmentService
      .createAppointment(ownerId, { appointmentTime: futureTime(), ...data })
      .then(
        () => null,
        (err: unknown) => err as ServiceError,
      );
    expect(error).not.toBeNull();
    return error as ServiceError;
  };

  it('đặt theo roomId của chính phòng mình -> 400, không tạo lịch, không báo chủ trọ', async () => {
    // roomFindUnique mặc định: phòng AVAILABLE, property.landlordId = 'landlord-1'
    const error = await bookAsOwner('landlord-1', { roomId: ROOM_ID });

    expect(error.statusCode).toBe(400);
    expect(error.message).toBe(SELF_BOOKING_MESSAGE);
    expect(mocks.appointmentCreate).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('đặt theo postId của bài đăng thuộc nhà trọ của mình -> 400, không tạo lịch', async () => {
    // postFindUnique mặc định: bài RENT_OUT đã duyệt, property.landlordId = 'landlord-1'
    const error = await bookAsOwner('landlord-1', { postId: 'post-1' });

    expect(error.statusCode).toBe(400);
    expect(error.message).toBe(SELF_BOOKING_MESSAGE);
    expect(mocks.appointmentCreate).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('bài đăng không có nhà trọ (landlord = authorId) do chính người đặt đăng -> 400', async () => {
    mocks.postFindUnique.mockResolvedValue({
      ...postRow(),
      authorId: 'author-1',
      property: null,
    });

    const error = await bookAsOwner('author-1', { postId: 'post-1' });

    expect(error.statusCode).toBe(400);
    expect(error.message).toBe(SELF_BOOKING_MESSAGE);
    expect(mocks.appointmentCreate).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });
});
