/**
 * Chạy 4 suite harness DataTest (`DATATEST_HARNESS=1`) trên **DB test**.
 *
 * Trước khi chạy, DB test phải có schema + dữ liệu seed:
 *   npm run db:test:init
 *
 * Cách dùng:
 *   npm run test:datatest              # ghi báo cáo JSON, không fail khi lệch kỳ vọng
 *   npm run test:datatest:strict       # fail test khi lệch kỳ vọng (DATATEST_STRICT=1)
 *   node scripts/run-datatest.js --strict tests/integration/user-profile.integration.test.ts
 */
const path = require('path');
const { spawnSync } = require('child_process');
const { loadTestEnv } = require('./test-env');

const HARNESS_FILES = [
  'tests/integration/public-access-guard.integration.test.ts',
  'tests/integration/public-post-search.integration.test.ts',
  'tests/integration/user-favorites.integration.test.ts',
  'tests/integration/user-profile.integration.test.ts',
];

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const files = args.filter((arg) => !arg.startsWith('--'));
const targets = files.length > 0 ? files : HARNESS_FILES;

loadTestEnv();

process.env.DATATEST_HARNESS = '1';
process.env.DATATEST_REPORT_DIR = process.env.DATATEST_REPORT_DIR
  || path.resolve(__dirname, '..', 'tests', 'output', 'datatest');
if (strict) process.env.DATATEST_STRICT = '1';

console.log(`[datatest] harness=1 strict=${strict ? 1 : 0} report=${process.env.DATATEST_REPORT_DIR}`);

const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const result = spawnSync(command, ['vitest', 'run', ...targets], {
  stdio: 'inherit',
  env: process.env,
  shell: true,
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
