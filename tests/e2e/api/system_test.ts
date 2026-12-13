/**
 * Test mẫu (smoke) — không cần đăng nhập, không cần database.
 * Chạy: npx codeceptjs run --grep @smoke --steps
 * Yêu cầu: server đang chạy (npm run dev trong server/).
 */
const BASE_EMAIL = process.env.E2E_EMAIL || 'admin.test@rental.local';

Feature('API @smoke - System');

Scenario('GET /health trả về 200 và success=true @smoke', ({ I }) => {
  I.sendGetRequest('/health');
  I.seeResponseCodeIs(200);
  I.seeResponseContainsJson({ success: true });
});

Scenario('GET /api/v1/auth/me không có token trả 401 @smoke', ({ I }) => {
  I.sendGetRequest('/api/v1/auth/me');
  I.seeResponseCodeIs(401);
});

Scenario('POST /api/v1/auth/login sai mật khẩu trả 401 @smoke', ({ I }) => {
  I.sendPostRequest('/api/v1/auth/login', {
    email: BASE_EMAIL,
    password: 'WrongPassword123!',
  });
  I.seeResponseCodeIs(401);
});
