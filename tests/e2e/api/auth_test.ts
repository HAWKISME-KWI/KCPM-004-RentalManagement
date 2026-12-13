/**
 * Test mẫu (smoke) cho luồng đăng nhập — cần database đã seed
 * (`npm run db:seed` trong server/).
 *
 * Chạy: npx codeceptjs run --grep @auth --steps
 * Yêu cầu: server đang chạy (npm run dev trong server/).
 */
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'admin.test@rental.local';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'TestPassword123!';

Feature('API @smoke - Auth');

Scenario('đăng nhập admin trả token và gọi được /auth/me @auth', async ({ I }) => {
  const response = await I.sendPostRequest('/api/v1/auth/login', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });

  I.seeResponseCodeIs(200);
  I.seeResponseContainsJson({ success: true });

  const body = response.data ?? response.body;
  const token = body?.data?.token;
  if (!token) {
    throw new Error(`Login response không có data.token: ${JSON.stringify(body)}`);
  }

  I.amBearerAuthenticated(token);
  I.sendGetRequest('/api/v1/auth/me');
  I.seeResponseCodeIs(200);
  I.seeResponseContainsJson({ success: true });
});
