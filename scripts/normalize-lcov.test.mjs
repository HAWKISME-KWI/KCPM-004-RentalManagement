import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  LCOV_FILES,
  coveragePercent,
  normalizeLcovContent,
  normalizeLcovFile,
  normalizeSfPath,
  parseArguments,
} from './normalize-lcov.mjs';

/** 1 record lcov tối giản để test. */
function record(sfPath, { linesFound = 10, linesHit = 4 } = {}) {
  return [
    `SF:${sfPath}`,
    'FN:1,handler',
    'FNDA:2,handler',
    'FNF:1',
    'FNH:1',
    'DA:1,2',
    'DA:2,0',
    `LF:${linesFound}`,
    `LH:${linesHit}`,
    'end_of_record',
  ].join('\n');
}

test('normalizeSfPath đổi backslash + thêm prefix package', () => {
  assert.equal(normalizeSfPath('src\\app.ts', 'server'), 'server/src/app.ts');
  assert.equal(normalizeSfPath('lib\\api.ts', 'client'), 'client/lib/api.ts');
});

test('normalizeSfPath giữ nguyên khi đã đúng, bỏ tiền tố ./', () => {
  assert.equal(normalizeSfPath('./lib/api.ts', 'client'), 'client/lib/api.ts');
  assert.equal(normalizeSfPath('server/src/app.ts', 'server'), 'server/src/app.ts');
  assert.equal(normalizeSfPath('server\\src\\app.ts', 'server'), 'server/src/app.ts');
});

test('normalizeSfPath cắt được đường dẫn tuyệt đối (Windows/POSIX)', () => {
  assert.equal(
    normalizeSfPath('D:\\RENTALMANAGEMENT-KCPM\\server\\src\\config\\db.ts', 'server'),
    'server/src/config/db.ts',
  );
  assert.equal(normalizeSfPath('/usr/src/client/lib/auth.ts', 'client'), 'client/lib/auth.ts');
  assert.equal(normalizeSfPath('', 'server'), '');
});

test('normalizeLcovContent ghi lại SF, giữ nguyên các dòng khác và cộng LF/LH', () => {
  const content = `${record('src\\app.ts')}\n${record('src\\config\\db.ts', { linesFound: 20, linesHit: 5 })}\n`;
  const { content: normalized, stats } = normalizeLcovContent(content, { project: 'server' });

  assert.match(normalized, /SF:server\/src\/app\.ts\r?\n/);
  assert.match(normalized, /SF:server\/src\/config\/db\.ts/);
  assert.match(normalized, /DA:1,2/);
  assert.equal(stats.files, 2);
  assert.equal(stats.kept, 2);
  assert.equal(stats.dropped, 0);
  assert.equal(stats.linesFound, 30);
  assert.equal(stats.linesHit, 9);
});

test('normalizeLcovContent bỏ block khi file nguồn không tồn tại trong repo', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rental-lcov-'));
  fs.mkdirSync(path.join(root, 'server', 'src'), { recursive: true });
  fs.writeFileSync(path.join(root, 'server', 'src', 'app.ts'), 'export {};\n', 'utf8');

  const content = `${record('src\\app.ts')}\n${record('src\\ghost.ts')}\n`;
  const { content: normalized, stats } = normalizeLcovContent(content, {
    project: 'server',
    rootDirectory: root,
  });

  assert.equal(stats.files, 2);
  assert.equal(stats.kept, 1);
  assert.equal(stats.dropped, 1);
  assert.deepEqual(stats.droppedPaths, ['server/src/ghost.ts']);
  assert.ok(!normalized.includes('ghost.ts'));
  assert.ok(normalized.includes('SF:server/src/app.ts'));
});

test('normalizeLcovContent idempotent và giữ CRLF nếu file gốc dùng CRLF', () => {
  const content = `${record('src\\app.ts').replace(/\n/g, '\r\n')}\r\n`;
  const first = normalizeLcovContent(content, { project: 'server' });
  const second = normalizeLcovContent(first.content, { project: 'server' });

  assert.equal(second.content, first.content);
  assert.ok(first.content.includes('\r\n'));
  assert.equal(first.stats.linesFound, 10);
});

test('normalizeLcovFile ghi lại file và trả null nếu thiếu file', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rental-lcov-file-'));
  const lcovPath = path.join(root, LCOV_FILES.client);
  fs.mkdirSync(path.dirname(lcovPath), { recursive: true });
  fs.mkdirSync(path.join(root, 'client', 'lib'), { recursive: true });
  fs.writeFileSync(path.join(root, 'client', 'lib', 'api.ts'), 'export {};\n', 'utf8');
  fs.writeFileSync(lcovPath, `${record('lib\\api.ts')}\n`, 'utf8');

  const stats = normalizeLcovFile(lcovPath, { project: 'client', rootDirectory: root });
  assert.equal(stats.kept, 1);
  assert.match(fs.readFileSync(lcovPath, 'utf8'), /SF:client\/lib\/api\.ts/);
  assert.equal(normalizeLcovFile(path.join(root, 'client', 'coverage', 'nope.info'), { project: 'client' }), null);
});

test('coveragePercent tính 1 chữ số thập phân, 0 khi không có dòng', () => {
  assert.equal(coveragePercent({ linesFound: 0, linesHit: 0 }), '0.0');
  assert.equal(coveragePercent({ linesFound: 5134, linesHit: 33 }), '0.6');
  assert.equal(coveragePercent({ linesFound: 8, linesHit: 6 }), '75.0');
});

test('parseArguments: mặc định all, nhận project cụ thể, --root, --help, chặn tham số lạ', () => {
  assert.deepEqual(parseArguments([]).targets, ['server', 'client']);
  assert.deepEqual(parseArguments(['all']).targets, ['server', 'client']);
  assert.deepEqual(parseArguments(['server']).targets, ['server']);
  assert.deepEqual(parseArguments(['client', 'client']).targets, ['client']);
  assert.equal(parseArguments(['--help']).help, true);
  assert.equal(parseArguments(['--root', 'd:/tmp/repo']).rootDirectory, path.resolve('d:/tmp/repo'));
  assert.throws(() => parseArguments(['server', '--root']), /--root/);
  assert.throws(() => parseArguments(['frontend']), /không hợp lệ/);
});
