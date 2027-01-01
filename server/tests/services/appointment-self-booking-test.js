// K0H2-19 [TEST] Kiểm tra các lớp chặn nằm trước nhánh chặn tự đặt lịch
// (appointment.service.ts:112-115). Node.js >= 18. KHÔNG tạo dữ liệu: mọi request
// đều bị từ chối (403/400/404/401).
//
// LƯU Ý: nhánh `landlordId === tenantId` KHÔNG đi từ HTTP được (route POST
// /appointments chỉ mở cho TENANT — `appointment.route.ts` dùng `authorize('TENANT')`),
// nên dòng 113-114 do 3 unit test trong `appointment.self-booking.test.ts` phủ.
// File này chỉ xác nhận các lớp chặn TRƯỚC nhánh đó vẫn hoạt động đúng.
//
// Biến môi trường: baseUrl, tenantToken, landlordToken, spareRoomId, appointmentTime
// (cùng bộ với `appointment-test.js`).
const assert = require('node:assert/strict');
const e = process.env;
function required(k) { if (!e[k]) throw Error('Thiếu biến môi trường: ' + k); return e[k]; }
const base = required('baseUrl').replace(/\/$/, '');
let passed = 0, failed = 0;
// Không throw lại sau khi FAIL: cả 4 request đều bị từ chối nên không có nguy cơ
// thay đổi DB, chạy hết để thấy đủ 4 kết quả.
async function call(name, method, path, token, body, status, check) {
  try {
    const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const raw = await r.text(); let data; try { data = JSON.parse(raw); } catch { data = raw; }
    assert.equal(r.status, status, 'HTTP ' + r.status + ' (mong đợi ' + status + ')');
    if (check) check(data);
    console.log('PASS', name, r.status); passed++; return data;
  } catch (err) { failed++; console.error('FAIL', name, err.message); }
}
function contains(data, value) { assert.ok(JSON.stringify(data).includes(value), 'Không tìm thấy ' + value); }
function run(fn) { fn().catch(err => { console.error('Dừng:', err.message); process.exitCode = 1; }).finally(() => console.log({ passed, failed })); }
run(async () => {
  const tenant = required('tenantToken'), landlord = required('landlordToken');
  const room = required('spareRoomId'), time = required('appointmentTime');
  const root = '/api/v1/appointments';
  // 403 ở authorize('TENANT') — trùng case APPT-014.
  await call('SELF-001 Chủ trọ đặt lịch theo roomId', 'POST', root, landlord, { roomId: room, appointmentTime: time }, 403, d => contains(d, 'Bạn không có quyền thực hiện hành động này'));
  // 400 ở middleware validate (createAppointmentSchema.refine cần roomId || postId) — trùng case APPT-004.
  // K0H2-16 chuyển mã lỗi validate sang 422 → sửa 400 thành 422 cùng lúc.
  await call('SELF-002 Không gửi roomId/postId', 'POST', root, tenant, { appointmentTime: time }, 400);
  // 404 ở appointment.service.ts:91 (post không tồn tại).
  await call('SELF-003 postId không tồn tại', 'POST', root, tenant, { postId: '00000000-0000-4000-8000-000000000000', appointmentTime: time }, 404, d => contains(d, 'Bài đăng không tồn tại'));
  // 401 ở authenticate ('Bạn chưa đăng nhập').
  await call('SELF-004 Không có token', 'POST', root, null, { roomId: room, appointmentTime: time }, 401);
});
