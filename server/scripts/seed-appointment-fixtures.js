'use strict';

// Fixture cho đặc tả lịch hẹn: một tin RENT_OUT đang PENDING (APPT-017) và một
// tin RENT_OUT đã duyệt nhưng hết hạn (APPT-018). Chạy lại nhiều lần không tạo
// thêm bản ghi vì id cố định. Chạy trên DB dev: có ghi dữ liệu thật.
const path = require('node:path');
const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');
const { assertDeploymentTarget } = require('./lib/target-guard');

const config = require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
if (config.error) throw config.error;
const url = config.parsed.DB_URL;
const target = assertDeploymentTarget(url);
assert.notEqual(config.parsed.NODE_ENV, 'production');
const db = new PrismaClient({ datasources: { db: { url } } });

const PENDING_POST_ID = 'f0000000-0000-4000-8000-000000000017';
const EXPIRED_POST_ID = 'f0000000-0000-4000-8000-000000000018';
const EXPIRED_AT = new Date('2026-01-01T00:00:00.000Z');

async function seed(tx) {
  const landlord = await tx.user.findUniqueOrThrow({
    where: { email: 'landlord.test@rental.local', role: 'LANDLORD', isActive: true },
    select: { id: true },
  });
  // Phòng trống của chủ trọ seed (đang AVAILABLE, chưa có hợp đồng) — chọn đúng
  // một phòng theo số phòng để script dừng nếu dữ liệu dev đã đổi.
  const rooms = await tx.room.findMany({
    where: { roomNumber: '803', property: { landlordId: landlord.id, name: 'Phòng trọ D5' } },
    select: {
      id: true, roomNumber: true, status: true, priceMonthly: true, propertyId: true,
      contracts: { where: { status: 'ACTIVE' }, select: { id: true }, take: 1 },
    },
  });
  assert.equal(rooms.length, 1, 'Cần đúng một phòng 803 trong "Phòng trọ D5" của landlord.test.');
  const room = rooms[0];
  assert.equal(room.status, 'AVAILABLE', 'Phòng 803 không còn AVAILABLE — chọn phòng khác cho fixture.');
  assert.equal(room.contracts.length, 0, 'Phòng 803 đang có hợp đồng ACTIVE — chọn phòng khác cho fixture.');
  const price = room.priceMonthly;

  const base = {
    authorId: landlord.id, propertyId: room.propertyId, roomId: room.id,
    postType: 'RENT_OUT', price, description: 'Dữ liệu mẫu cho đặc tả lịch hẹn (K0H2-15). Không dùng để đăng tin thật.',
  };
  const pending = await tx.post.upsert({
    where: { id: PENDING_POST_ID },
    update: { status: 'PENDING', expiredAt: null },
    create: { ...base, id: PENDING_POST_ID, title: 'K0H2-15 fixture — tin đang chờ duyệt', status: 'PENDING' },
  });
  const expired = await tx.post.upsert({
    where: { id: EXPIRED_POST_ID },
    update: { status: 'APPROVED', expiredAt: EXPIRED_AT },
    create: { ...base, id: EXPIRED_POST_ID, title: 'K0H2-15 fixture — tin đã hết hạn', status: 'APPROVED', expiredAt: EXPIRED_AT },
  });
  assert.equal(pending.status, 'PENDING');
  assert.equal(expired.status, 'APPROVED');
  assert(expired.expiredAt.getTime() <= Date.now(), 'Tin hết hạn phải có expiredAt trong quá khứ.');
  return {
    target: `${target.host}/${target.database}`,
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
