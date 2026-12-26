/**
 * Nạp biến môi trường cho **DB test** (không bao giờ ghi vào DB dev).
 *
 * Thứ tự ưu tiên của `DB_URL`:
 *   1. `DATABASE_URL_TEST` (CI truyền từ GitHub Secrets)
 *   2. `server/.env.test` (file local, đã gitignore — copy từ `.env.test.example`)
 *   3. `server/.env` (chỉ dùng cho các biến không phải DB: JWT_SECRET, OTP_PEPPER, ...)
 *
 * Chốt an toàn: nếu `DB_URL` sau khi nạp **trùng** với `DB_URL` trong `server/.env`
 * (DB dev dùng chung) thì dừng ngay, tránh test ghi bẩn dữ liệu dev.
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const serverRoot = path.resolve(__dirname, '..');
const BASE_ENV = path.join(serverRoot, '.env');
const TEST_ENV = path.join(serverRoot, '.env.test');

/** Che mật khẩu khi in log: postgresql://user:***@host:5432/db */
const maskUrl = (url) => String(url ?? '').replace(/:\/\/([^:/@]+):([^@]*)@/, '://$1:***@');

/**
 * @param {{ requireTestDb?: boolean }} [options]
 * @returns {{ dbUrl: string, source: string, devDbUrl: string | null }}
 */
function loadTestEnv(options = {}) {
  const { requireTestDb = true } = options;

  const baseVars = fs.existsSync(BASE_ENV) ? dotenv.parse(fs.readFileSync(BASE_ENV)) : {};
  if (fs.existsSync(BASE_ENV)) dotenv.config({ path: BASE_ENV, override: false });

  let source = 'process.env';
  if (fs.existsSync(TEST_ENV)) {
    dotenv.config({ path: TEST_ENV, override: true });
    source = '.env.test';
  }
  if (process.env.DATABASE_URL_TEST) {
    process.env.DB_URL = process.env.DATABASE_URL_TEST;
    source = 'DATABASE_URL_TEST';
  }

  process.env.NODE_ENV = 'test';

  const dbUrl = process.env.DB_URL || '';
  const devDbUrl = baseVars.DB_URL || null;

  if (requireTestDb) {
    if (!dbUrl) {
      console.error(
        '[test-env] Thiếu DB_URL cho DB test. Tạo server/.env.test (xem server/.env.test.example) '
        + 'hoặc export DATABASE_URL_TEST.',
      );
      process.exit(1);
    }
    if (devDbUrl && dbUrl === devDbUrl) {
      console.error(
        `[test-env] DB_URL (${maskUrl(dbUrl)}) trùng DB dev trong server/.env — từ chối chạy. `
        + 'Cấu hình DB test riêng ở server/.env.test hoặc DATABASE_URL_TEST.',
      );
      process.exit(1);
    }
  }

  console.log(`[test-env] DB test: ${maskUrl(dbUrl)} (nguồn: ${source})`);
  return { dbUrl, source, devDbUrl };
}

module.exports = { loadTestEnv, maskUrl };
