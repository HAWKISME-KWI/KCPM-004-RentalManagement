/**
 * Sinh `server/.env.test` (đã gitignore) cho **DB test** với secret ngẫu nhiên.
 *
 * Cách dùng:
 *   node scripts/init-test-env.js --db-url "postgresql://postgres.<ref>:<pw>@aws-0-<region>.pooler.supabase.com:5432/postgres"
 *   node scripts/init-test-env.js --db-url "..." --force   # ghi đè file đã có
 *
 * Lưu ý: dùng **session pooler (IPv4)** của Supabase; host `db.<ref>.supabase.co` chỉ có
 * IPv6 nên máy không có IPv6 / GitHub Actions runner sẽ báo P1001.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const serverRoot = path.resolve(__dirname, '..');
const target = path.join(serverRoot, '.env.test');

const args = process.argv.slice(2);
const force = args.includes('--force');
const urlIndex = args.indexOf('--db-url');
const dbUrl = urlIndex >= 0 ? args[urlIndex + 1] : process.env.DATABASE_URL_TEST;

if (!dbUrl) {
  console.error('Thiếu --db-url "<connection string DB test>" (hoặc export DATABASE_URL_TEST).');
  process.exit(1);
}
if (!/^postgres(ql)?:\/\//.test(dbUrl)) {
  console.error('--db-url phải là connection string postgresql://...');
  process.exit(1);
}
if (dbUrl.includes('db.') && dbUrl.includes('.supabase.co')) {
  console.warn('[init-test-env] Cảnh báo: host db.<ref>.supabase.co chỉ có IPv6 — nên dùng session pooler.');
}
if (fs.existsSync(target) && !force) {
  console.error('server/.env.test đã tồn tại — thêm --force để ghi đè.');
  process.exit(1);
}

const lines = [
  '# DB TEST — project Supabase riêng (file local, đã gitignore). Sinh bởi scripts/init-test-env.js',
  '# Dùng session pooler (IPv4) vì host db.<ref>.supabase.co chỉ có IPv6.',
  `DB_URL="${dbUrl}"`,
  `JWT_SECRET="${crypto.randomBytes(32).toString('base64')}"`,
  'JWT_EXPIRES_IN=2h',
  `OTP_PEPPER="${crypto.randomBytes(32).toString('base64')}"`,
  'OTP_PEPPER_VERSION=1',
  'CORS_ORIGIN=http://localhost:3000,http://localhost:3001',
  '',
];

fs.writeFileSync(target, lines.join('\r\n'), 'utf8');
console.log(`Đã ghi ${path.relative(serverRoot, target)} (secret ngẫu nhiên, DB_URL đã che mật khẩu khi in log).`);
