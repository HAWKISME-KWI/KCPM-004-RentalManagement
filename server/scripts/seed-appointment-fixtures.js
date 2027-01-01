'use strict';

// Fixture cho đặc tả lịch hẹn: một tin RENT_OUT đang PENDING (APPT-017) và một
// tin RENT_OUT đã duyệt nhưng hết hạn (APPT-018) gắn với phòng 803.
// Dùng loadTestEnv() để chỉ chạy trên DB test (DATABASE_URL_TEST / .env.test),
// tự tạo "Phòng trọ D5" + phòng "803" nếu DB sạch chưa có, và chạy lại nhiều lần
// không tạo thêm bản ghi vì dùng findFirst/upsert với ID cố định.
const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');
const { loadTestEnv, maskUrl } = require('./test-env');

const originalNodeEnv = process.env.NODE_ENV;
assert.notEqual(originalNodeEnv, 'production', 'Không chạy seed fixture trên NODE_ENV=production.');
const { dbUrl } = loadTestEnv();
const db = new PrismaClient({ datasources: { db: { url: dbUrl } } });

const PENDING_POST_ID = 'f0000000-0000-4000-8000-000000000017';
const EXPIRED_POST_ID = 'f0000000-0000-4000-8000-000000000018';
const EXPIRED_AT = new Date('2026-01-01T00:00:00.000Z');

async function ensureRoom803(tx, landlordId) {
  const roomType = await tx.roomType.upsert({
    where: { name: 'Phòng trọ tiêu chuẩn' },
    update: {},
    create: { name: 'Phòng trọ tiêu chuẩn' },
  });

  const property = await tx.property.findFirst({
    where: { landlordId, name: 'Phòng trọ D5' },
    select: { id: true },
  }) ?? await tx.property.create({
    data: {
      landlordId,
      name: 'Phòng trọ D5',
      address: 'D5 Test Street',
      province: 'Ho Chi Minh City',
      district: 'Binh Thanh',
      ward: 'Ward 25',
      description: 'Property mẫu cho fixture lịch hẹn (K0H2-23).',
    },
    select: { id: true },
  });

  const rooms = await tx.room.findMany({
    where: { roomNumber: '803', propertyId: property.id },
    select: {
      id: true, roomNumber: true, status: true, priceMonthly: true, propertyId: true,
      contracts: { where: { status: 'ACTIVE' }, select: { id: true }, take: 1 },
    },
  });

  if (rooms.length === 0) {
    return tx.room.create({
      data: {
        propertyId: property.id,
        roomTypeId: roomType.id,
        roomNumber: '803',
        priceMonthly: 3500000,
        depositAmount: 3500000,
        area: 25,
        maxOccupants: 2,
        status: 'AVAILABLE',
      },
      select: { id: true, roomNumber: true, status: true, priceMonthly: true, propertyId: true },
    });
  }

  assert.equal(rooms.length, 1, 'Cần đúng một phòng 803 trong "Phòng trọ D5" của landlord.test.');
  const room = rooms[0];
  assert.equal(room.status, 'AVAILABLE', 'Phòng 803 không còn AVAILABLE — chọn phòng khác cho fixture.');
  assert.equal(room.contracts.length, 0, 'Phòng 803 đang có hợp đồng ACTIVE — chọn phòng khác cho fixture.');
  return room;
}

async function seed(tx) {
  const landlord = await tx.user.findUniqueOrThrow({
    where: { email: 'landlord.test@rental.local', role: 'LANDLORD', isActive: true },
    select: { id: true },
  });
  const room = await ensureRoom803(tx, landlord.id);
  const price = room.priceMonthly;

  const base = {
    authorId: landlord.id, propertyId: room.propertyId, roomId: room.id,
    postType: 'RENT_OUT', price, description: 'Dữ liệu mẫu cho đặc tả lịch hẹn (K0H2-15). Không dùng để đăng tin thật.',
  };
  const pending = await tx.post.upsert({
    where: { id: PENDING_POST_ID },
    update: { ...base, status: 'PENDING', expiredAt: null },
    create: { ...base, id: PENDING_POST_ID, title: 'K0H2-15 fixture — tin đang chờ duyệt', status: 'PENDING' },
  });
  const expired = await tx.post.upsert({
    where: { id: EXPIRED_POST_ID },
    update: { ...base, status: 'APPROVED', expiredAt: EXPIRED_AT },
    create: { ...base, id: EXPIRED_POST_ID, title: 'K0H2-15 fixture — tin đã hết hạn', status: 'APPROVED', expiredAt: EXPIRED_AT },
  });
  assert.equal(pending.status, 'PENDING');
  assert.equal(expired.status, 'APPROVED');
  assert(expired.expiredAt.getTime() <= Date.now(), 'Tin hết hạn phải có expiredAt trong quá khứ.');
  return {
    target: maskUrl(dbUrl),
    room: room.roomNumber, roomId: room.id, price: price.toString(),
    pendingPostId: pending.id, expiredPostId: expired.id,
  };
}

db.$transaction(seed, { timeout: 30000, isolationLevel: 'Serializable' })
  .then(console.log)
  .catch(error => {
    console.error(error.code || error.name, error.message.split('\n').pop());
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
