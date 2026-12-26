const { spawnSync } = require('child_process');
const { loadTestEnv } = require('./test-env');

// DB test riêng (server/.env.test hoặc DATABASE_URL_TEST) — không ghi vào DB dev.
loadTestEnv();

const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';

// In ra trạng thái harness DataTest để log CI/terminal thấy ngay nếu thiếu cờ
// (thiếu `DATATEST_HARNESS=1` thì 4 suite harness / 38 case bị skip, suite vẫn xanh).
console.log(
  `[test-env] harness=${process.env.DATATEST_HARNESS === '1' ? 1 : 0}`
  + ` strict=${process.env.DATATEST_STRICT === '1' ? 1 : 0}`
  + ` report=${process.env.DATATEST_REPORT_DIR || '(mặc định tests/output/datatest)'}`,
);
// Cho phép truyền thêm cờ cho vitest, ví dụ: node scripts/run-tests.js --coverage
const extraArgs = process.argv.slice(2);
const result = spawnSync(command, ['vitest', 'run', ...extraArgs], {
  stdio: 'inherit',
  env: process.env,
  shell: true,
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
