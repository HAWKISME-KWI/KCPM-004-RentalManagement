import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  DEFAULT_BASELINE_FILE,
  DEFAULT_CLIENT_DIR,
  compareWithBaseline,
  listSourceFiles,
  loadBaseline,
  parseArguments,
  scanClientImg,
  summarizeFindings,
  writeBaseline,
} from './audit-client-img.mjs';

/**
 * Tạo cây file giả để test scanner mà không phụ thuộc code client thật.
 */
function createFixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rental-client-img-'));
  for (const [relativePath, content] of Object.entries(files)) {
    const absolutePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    fs.writeFileSync(absolutePath, content, 'utf8');
  }
  return root;
}

test('scanClientImg đếm được <img> cả khi thẻ xuống dòng', () => {
  const root = createFixture({
    'app/page.tsx': [
      'export default function Page() {',
      '  return (',
      '    <div>',
      '      <img',
      '        src="/a.png"',
      '        alt="a"',
      '      />',
      '      <img src="/b.png" alt="b" />',
      '    </div>',
      '  );',
      '}',
    ].join('\n'),
  });

  const findings = scanClientImg(root);
  assert.equal(findings.length, 2);
  assert.deepEqual(
    findings.map((finding) => [finding.file, finding.line, finding.column]),
    [
      ['app/page.tsx', 4, 7],
      ['app/page.tsx', 8, 7],
    ],
  );
});

test('scanClientImg không bắt nhầm <image> hay thẻ khác có tiền tố <img*', () => {
  const root = createFixture({
    'components/card.tsx': [
      'export function Card() {',
      '  return (',
      '    <div>',
      '      <image href="/x.png" />',
      '      <imgAlt />',
      '      <img src="/real.png" alt="real" />',
      '    </div>',
      '  );',
      '}',
    ].join('\n'),
  });

  const findings = scanClientImg(root);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].line, 6);
});

test('scanClientImg bỏ qua file ngoài phần mở rộng JSX/TS và thư mục ignore', () => {
  const root = createFixture({
    'app/page.tsx': '<img src="/ok.png" alt="ok" />',
    'app/readme.md': '<img src="/doc.png" alt="doc" />',
    'app/styles.css': '.x { background: url("<img") }',
    'node_modules/pkg/index.js': 'const a = "<img src=x>";',
    '.next/server/page.js': 'const b = "<img src=x>";',
    'coverage/report.js': 'const c = "<img src=x>";',
  });

  assert.deepEqual(
    listSourceFiles(root).map((file) => path.basename(file)),
    ['page.tsx'],
  );
  assert.equal(scanClientImg(root).length, 1);
});

test('scanClientImg bỏ qua <img> đã có eslint-disable no-img-element', () => {
  const root = createFixture({
    'app/legacy.tsx': [
      'export function Legacy() {',
      '  return (',
      '    <div>',
      '      {/* eslint-disable-next-line @next/next/no-img-element */}',
      '      <img src="/kept.png" alt="kept" />',
      '      {/* eslint-disable-next-line @next/next/no-img-element */}',
      '      <img',
      '        src="/kept-multiline.png"',
      '        alt="kept multiline"',
      '      />',
      '      <img src="/tracked.png" alt="tracked" />',
      '    </div>',
      '  );',
      '}',
    ].join('\n'),
  });

  const findings = scanClientImg(root);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].line, 11);
});

test('summarizeFindings gom số lượng theo file và sắp xếp theo tên', () => {
  const summary = summarizeFindings([
    { file: 'app/b.tsx', line: 1, column: 1, text: '' },
    { file: 'app/a.tsx', line: 2, column: 1, text: '' },
    { file: 'app/b.tsx', line: 5, column: 1, text: '' },
  ]);

  assert.equal(summary.total, 3);
  assert.deepEqual(summary.files, { 'app/a.tsx': 1, 'app/b.tsx': 2 });
});

test('compareWithBaseline báo regression khi thêm <img> mới hoặc file mới', () => {
  const baseline = { total: 2, files: { 'app/a.tsx': 2 } };

  const regressed = compareWithBaseline(
    { total: 4, files: { 'app/a.tsx': 2, 'app/new.tsx': 2 } },
    baseline,
  );
  assert.equal(regressed.isRegression, true);
  assert.equal(regressed.totalDelta, 2);
  assert.deepEqual(regressed.regressions, [
    { file: 'app/new.tsx', count: 2, baseline: 0 },
  ]);

  const grown = compareWithBaseline({ total: 3, files: { 'app/a.tsx': 3 } }, baseline);
  assert.equal(grown.isRegression, true);
  assert.deepEqual(grown.regressions, [
    { file: 'app/a.tsx', count: 3, baseline: 2 },
  ]);
});

test('compareWithBaseline ghi nhận improvement khi giảm hoặc xoá <img>', () => {
  const baseline = { total: 3, files: { 'app/a.tsx': 2, 'app/b.tsx': 1 } };

  const improved = compareWithBaseline({ total: 1, files: { 'app/a.tsx': 1 } }, baseline);
  assert.equal(improved.isRegression, false);
  assert.equal(improved.totalDelta, -2);
  assert.deepEqual(improved.improvements, [
    { file: 'app/a.tsx', count: 1, baseline: 2 },
    { file: 'app/b.tsx', count: 0, baseline: 1 },
  ]);
});

test('writeBaseline/loadBaseline ghi đúng payload JSON', () => {
  const root = createFixture({});
  const baselineFile = path.join(root, 'baseline.json');
  const summary = { total: 2, files: { 'app/a.tsx': 2 } };

  writeBaseline(baselineFile, summary);

  assert.deepEqual(loadBaseline(baselineFile), summary);
  assert.equal(loadBaseline(path.join(root, 'missing.json')), null);
});

test('parseArguments đọc đủ cờ và giữ mặc định trỏ về thư mục client', () => {
  const defaults = parseArguments([]);
  assert.equal(defaults.clientDir, DEFAULT_CLIENT_DIR);
  assert.equal(defaults.baselineFile, DEFAULT_BASELINE_FILE);
  assert.equal(defaults.json, false);
  assert.equal(defaults.strict, false);
  assert.equal(defaults.writeBaseline, false);

  const parsed = parseArguments([
    '--json',
    '--strict',
    '--write-baseline',
    '--client-dir',
    'client',
    '--baseline',
    'scripts/client-img-baseline.json',
    '--help',
  ]);
  assert.equal(parsed.json, true);
  assert.equal(parsed.strict, true);
  assert.equal(parsed.writeBaseline, true);
  assert.equal(parsed.help, true);
  assert.equal(parsed.clientDir, path.resolve('client'));
  assert.equal(parsed.baselineFile, path.resolve('scripts/client-img-baseline.json'));
});

/**
 * Test hồi quy trên repo thật: số thẻ <img> hiện tại không được vượt baseline
 * (baseline phản ánh đúng 17 warning @next/next/no-img-element của ESLint).
 */
test('repo client không phát sinh thêm <img> so với scripts/client-img-baseline.json', () => {
  const baseline = loadBaseline(DEFAULT_BASELINE_FILE);
  assert.ok(baseline, 'thiếu scripts/client-img-baseline.json — chạy --write-baseline');

  const summary = summarizeFindings(scanClientImg(DEFAULT_CLIENT_DIR));
  const comparison = compareWithBaseline(summary, baseline);

  assert.deepEqual(
    comparison.regressions,
    [],
    `Có <img> mới chưa ghi nhận: ${JSON.stringify(comparison.regressions)}`,
  );
  assert.equal(
    summary.total,
    baseline.total,
    `Số <img> hiện tại (${summary.total}) khác baseline (${baseline.total}) — nếu đã giảm, chạy "node scripts/audit-client-img.mjs --write-baseline"`,
  );
});
