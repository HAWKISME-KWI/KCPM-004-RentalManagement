/**
 * Khởi tạo DB test: `prisma db push` (tạo/cập nhật schema từ schema.prisma) rồi seed.
 *
 * Cờ:
 *   node scripts/init-test-db.js               # push + seed
 *   node scripts/init-test-db.js --push-only   # chỉ push schema
 *   node scripts/init-test-db.js --seed-only   # chỉ seed dữ liệu nền
 *
 * DB đích lấy từ `DATABASE_URL_TEST` hoặc `server/.env.test` (xem scripts/test-env.js) —
 * không bao giờ dùng DB dev trong `server/.env`.
 */
const { spawnSync } = require('child_process');
const { loadTestEnv } = require('./test-env');

const args = process.argv.slice(2);
const pushOnly = args.includes('--push-only');
const seedOnly = args.includes('--seed-only');

loadTestEnv();

const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';

if (!seedOnly) {
  const push = spawnSync(command, ['prisma', 'db', 'push', '--skip-generate'], {
    stdio: 'inherit',
    env: process.env,
    shell: true,
  });

  if (push.status !== 0) {
    process.exit(push.status || 1);
  }
}

if (pushOnly) {
  process.exit(0);
}

const seed = spawnSync(command, ['ts-node', 'prisma/seed.ts'], {
  stdio: 'inherit',
  env: process.env,
  shell: true,
});

if (seed.status !== 0) {
  process.exit(seed.status || 1);
}

const fixtures = spawnSync(process.execPath, ['scripts/seed-appointment-fixtures.js'], {
  stdio: 'inherit',
  env: process.env,
});

if (fixtures.error || fixtures.status !== 0) {
  process.exit(fixtures.status || 1);
}

process.exit(0);
