'use strict';

// Mặc định: BL-5 theo README. --flow: dữ liệu riêng cho các ca ghi chỉ số và thanh toán.
const path = require('node:path');
const assert = require('node:assert/strict');
const { PrismaClient, Prisma } = require('@prisma/client');
const { assertDeploymentTarget } = require('./lib/target-guard');

const config = require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
if (config.error) throw config.error;
const url = config.parsed.DB_URL;
assertDeploymentTarget(url);
assert.notEqual(config.parsed.NODE_ENV, 'production');
const db = new PrismaClient({ datasources: { db: { url } } });
const manual = process.argv[2] === '--manual';
const flow = manual || process.argv[2] === '--flow';
assert.equal(process.argv.length, flow ? 3 : 2, 'Cách chạy: node scripts/seed-bl5-dev.js [--flow|--manual]');
const contractId = manual ? '73c32f21-79b4-4dd3-b110-5addb20eb34c'
  : flow ? '6bf5b539-f08c-4274-ac6c-593b42510dec' : '65965e97-8b49-47a3-943b-f58c160c03ae';

async function getRoom(tx, propertyId) {
  if (!flow) {
    const rooms = await tx.room.findMany({ where: { propertyId, roomNumber: 'T-101' } });
    assert.equal(rooms.length, 1, 'Cần đúng một phòng T-101 trong Test Property.');
    return rooms[0];
  }
  const roomId = manual ? '5006aec1-083e-4f42-8b80-09bca0d78dc4' : '07eacc62-d322-4600-9894-16681ef64231';
  const roomNumber = manual ? 'K0H2-13-POSTMAN' : 'K0H2-13-BL5';
  const room = await tx.room.upsert({
    where: { id: roomId },
    update: {},
    create: {
      id: roomId, propertyId, roomNumber,
      priceMonthly: 3000000, area: 25, maxOccupants: 4, status: 'RENTED',
      electricityRate: 3500, waterRate: 15000, waterBillingType: 'BY_METER',
    },
  });
  assert.equal(room.propertyId, propertyId);
  assert.equal(room.roomNumber, roomNumber);
  return room;
}

async function seed(tx) {
  const properties = await tx.property.findMany({
    where: { name: 'Test Property', landlord: { email: 'landlord.test@rental.local', role: 'LANDLORD' } },
    select: { id: true },
  });
  assert.equal(properties.length, 1, 'Cần đúng một Test Property của chủ trọ seed.');
  const email = flow ? 'tenant04.test@rental.local' : 'tenant.test@rental.local';
  const tenant = await tx.user.findUniqueOrThrow({
    where: { email, role: 'TENANT', isActive: true }, select: { id: true },
  });
  const room = await getRoom(tx, properties[0].id);
  const roomId = room.id;
  const current = await tx.contract.findMany({
    where: { roomId, status: { in: ['PENDING', 'ACTIVE'] } },
  });
  assert(current.every(row => row.id === contractId && row.tenantId === tenant.id && row.status === 'ACTIVE'),
    'Phòng có hợp đồng khác. Dừng để tránh tạo trùng.');
  if (!flow && current.length === 0) {
    const claimed = await tx.room.updateMany({
      where: { id: roomId, status: 'AVAILABLE' }, data: { status: 'RENTED' },
    });
    assert.equal(claimed.count, 1, 'T-101 không còn trống.');
  } else {
    assert.equal(room.status, 'RENTED');
  }
  const latest = await tx.meterReading.findFirst({
    where: { roomId }, orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });
  // Kỳ dữ liệu của invoice-flow.json bắt đầu tháng 10/2026.
  const startDate = !flow && latest
    ? new Date(Date.UTC(latest.year, latest.month - 1, 1))
    : new Date('2026-10-01T00:00:00Z');
  const contract = await tx.contract.upsert({
    where: { id: contractId },
    update: {},
    create: {
      id: contractId, roomId, tenantId: tenant.id, monthlyRent: room.priceMonthly,
      depositPaid: 0, status: 'ACTIVE', startDate,
      landlordSignedAt: startDate, tenantSignedAt: startDate,
    },
  });
  assert.equal(contract.roomId, roomId);
  assert.equal(contract.tenantId, tenant.id);
  assert.equal(contract.status, 'ACTIVE');

  // Kỳ đầu neo theo ngày bắt đầu hợp đồng để chạy lại không tạo thêm hóa đơn.
  const year = contract.startDate.getUTCFullYear();
  const month = contract.startDate.getUTCMonth() + 1;
  const period = { roomId, year, month };
  const where = { roomId_month_year: period };
  if (!current.length) {
    assert.equal(await tx.invoice.count({ where: period }), 0, 'Kỳ này đã có hóa đơn trước khi tạo hợp đồng.');
  }
  const reading = await tx.meterReading.upsert({
    where, update: {},
    create: { ...period, electricityStart: 800, electricityEnd: 900, waterStart: 80, waterEnd: 90 },
  });
  const electricityConsumption = reading.electricityEnd - reading.electricityStart;
  const waterConsumption = reading.waterEnd - reading.waterStart;
  assert(electricityConsumption >= 0 && waterConsumption >= 0, 'Chỉ số cuối kỳ thấp hơn đầu kỳ.');
  const electricityUnitPrice = room.electricityRate ?? new Prisma.Decimal(3500);
  const waterUnitPrice = room.waterRate ?? new Prisma.Decimal(15000);
  const electricityFee = electricityUnitPrice.mul(electricityConsumption);
  // Hợp đồng mới chưa có khai báo xác minh, tính 1 người theo invoice.service.
  const waterFee = waterUnitPrice.mul(room.waterBillingType === 'BY_METER' ? waterConsumption : 1);
  const internetFee = room.internetFee ?? 0;
  const serviceFee = room.serviceFee ?? 0;
  const parkingFee = room.parkingFee ?? 0;
  const totalAmount = contract.monthlyRent.plus(electricityFee).plus(waterFee)
    .plus(internetFee).plus(serviceFee).plus(parkingFee);
  const dueDate = new Date(Math.max(Date.UTC(year, month, 10), Date.now() + 7 * 86400000));
  const invoice = await tx.invoice.upsert({
    where, update: {},
    create: {
      ...period, tenantId: tenant.id, status: 'UNPAID', dueDate,
      roomFee: contract.monthlyRent, electricityFee, waterFee, internetFee, serviceFee, parkingFee, totalAmount,
      electricityStart: reading.electricityStart, electricityEnd: reading.electricityEnd,
      electricityConsumption, waterConsumption, electricityUnitPrice, waterUnitPrice, waterOccupants: 1,
    },
  });
  assert.equal(invoice.tenantId, tenant.id);
  // Chuẩn bị đến hết TC06, để trống tháng 12 cho người quay Postman.
  if (manual) {
    const november = { roomId, year: 2026, month: 11 };
    const prior = await tx.meterReading.upsert({
      where: { roomId_month_year: november }, update: {},
      create: { ...november, electricityStart: 900, electricityEnd: 1000, waterStart: 90, waterEnd: 100 },
    });
    assert.deepEqual([prior.electricityStart, prior.electricityEnd, prior.waterStart, prior.waterEnd],
      [900, 1000, 90, 100], 'Chỉ số tháng 11 khác mẫu TC07.');
  }
  assert.equal(invoice.status, 'UNPAID', 'Kỳ BL-5 đã thanh toán. Giữ nguyên hóa đơn và chọn dữ liệu thử khác.');
  return { room: room.roomNumber, roomId, contractId, invoiceId: invoice.id, readingId: reading.id,
    year, month, status: invoice.status, totalAmount: invoice.totalAmount.toString() };
}

db.$transaction(seed, { timeout: 30000, isolationLevel: 'Serializable' })
  .then(console.log)
  .catch(error => {
    console.error(error.code || error.name, error.message.split('\n').pop());
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
