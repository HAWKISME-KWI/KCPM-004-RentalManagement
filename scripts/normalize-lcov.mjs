#!/usr/bin/env node
/**
 * Chuẩn hoá đường dẫn `SF:` trong lcov để SonarQube gắn được coverage vào file nguồn.
 *
 * Vấn đề: vitest (v8 + istanbul lcov reporter) chạy trong `server/` hoặc `client/` nên
 * ghi đường dẫn **tương đối theo package** và dùng backslash trên Windows:
 *   server/coverage/lcov.info -> SF:src\app.ts
 *   client/coverage/lcov.info -> SF:lib\api.ts
 * Trong khi `sonar-project.properties` đặt `sonar.sources=.` (base dir = repo root) nên
 * Sonar chỉ khớp được `server/src/app.ts` / `client/lib/api.ts` (forward slash). Không
 * chuẩn hoá thì coverage gửi lên SonarQube ≈ 0% và Quality Gate fail.
 *
 * Cách dùng:
 *   node scripts/normalize-lcov.mjs            # cả server + client
 *   node scripts/normalize-lcov.mjs server
 *   node scripts/normalize-lcov.mjs client
 *   node scripts/normalize-lcov.mjs all --root D:/RENTALMANAGEMENT-KCPM
 *
 * Script idempotent: chạy lại lần 2 không đổi nội dung. Block nào có `SF:` trỏ tới file
 * **không tồn tại** trong repo sẽ bị bỏ (tránh Sonar báo file lạ) và được liệt kê ra log.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(SCRIPT_DIR, '..');

/** Vị trí lcov của từng package (tương đối theo repo root). */
export const LCOV_FILES = {
  server: 'server/coverage/lcov.info',
  client: 'client/coverage/lcov.info',
};

/**
 * `SF:` thô -> đường dẫn tương đối theo repo root, forward slash, có prefix package.
 * @param {string} rawPath
 * @param {'server' | 'client'} project
 * @returns {string}
 */
export function normalizeSfPath(rawPath, project) {
  if (!rawPath) return '';
  let normalized = String(rawPath).trim().replace(/\\/g, '/').replace(/^\.\//, '');
  normalized = normalized.replace(/\/{2,}/g, '/');

  // Đường dẫn tuyệt đối (D:/repo/server/src/app.ts hoặc /usr/src/server/src/app.ts):
  // cắt lấy phần từ "<project>/" trở đi.
  const marker = `/${project}/`;
  const markerIndex = normalized.lastIndexOf(marker);
  if (markerIndex !== -1) normalized = normalized.slice(markerIndex + 1);

  if (!normalized.startsWith(`${project}/`)) normalized = `${project}/${normalized}`;
  return normalized;
}

/** Phần trăm coverage, 1 chữ số thập phân. */
export function coveragePercent(stats) {
  if (!stats.linesFound) return '0.0';
  return ((stats.linesHit / stats.linesFound) * 100).toFixed(1);
}

/**
 * Chuẩn hoá nội dung 1 file lcov (thuần, không đụng filesystem).
 * @param {string} content
 * @param {{ project: 'server' | 'client', rootDirectory?: string | null }} options
 * @returns {{ content: string, stats: { files: number, kept: number, dropped: number, droppedPaths: string[], linesFound: number, linesHit: number } }}
 */
export function normalizeLcovContent(content, { project, rootDirectory = null }) {
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const lines = content.split(/\r?\n/);

  // Tách thành từng record kết thúc bằng `end_of_record`.
  const records = [];
  let buffer = [];
  for (const line of lines) {
    buffer.push(line);
    if (line.trim() === 'end_of_record') {
      records.push(buffer);
      buffer = [];
    }
  }
  if (buffer.some((line) => line.trim() !== '')) records.push(buffer);

  const stats = { files: 0, kept: 0, dropped: 0, droppedPaths: [], linesFound: 0, linesHit: 0 };
  const output = [];

  for (const record of records) {
    const sfIndex = record.findIndex((line) => line.startsWith('SF:'));
    if (sfIndex === -1) {
      output.push(...record);
      continue;
    }

    stats.files += 1;
    const normalized = normalizeSfPath(record[sfIndex].slice(3), project);
    const exists = !rootDirectory || fs.existsSync(path.join(rootDirectory, normalized));
    if (!exists) {
      stats.dropped += 1;
      stats.droppedPaths.push(normalized);
      continue;
    }

    stats.kept += 1;
    const rewritten = [...record];
    rewritten[sfIndex] = `SF:${normalized}`;
    for (const line of rewritten) {
      if (line.startsWith('LF:')) stats.linesFound += Number(line.slice(3)) || 0;
      if (line.startsWith('LH:')) stats.linesHit += Number(line.slice(3)) || 0;
    }
    output.push(...rewritten);
  }

  const body = output.join(eol);
  return {
    content: content.endsWith('\n') ? `${body}${eol}` : body,
    stats,
  };
}

/**
 * Chuẩn hoá 1 file lcov trên đĩa (chỉ ghi lại nếu nội dung thay đổi).
 * @param {string} filePath
 * @param {{ project: 'server' | 'client', rootDirectory?: string | null }} options
 * @returns {ReturnType<typeof normalizeLcovContent>['stats'] | null} null nếu file không tồn tại
 */
export function normalizeLcovFile(filePath, { project, rootDirectory = null }) {
  if (!fs.existsSync(filePath)) return null;
  const original = fs.readFileSync(filePath, 'utf8');
  const { content, stats } = normalizeLcovContent(original, { project, rootDirectory });
  if (content !== original) fs.writeFileSync(filePath, content, 'utf8');
  return stats;
}

/**
 * @param {string[]} argv
 * @returns {{ targets: Array<'server' | 'client'>, rootDirectory: string, help: boolean }}
 */
export function parseArguments(argv) {
  const targets = [];
  let rootDirectory = DEFAULT_ROOT;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') help = true;
    else if (arg === '--root') {
      const value = argv[i + 1];
      i += 1;
      if (!value) throw new Error('Thiếu giá trị cho --root');
      rootDirectory = path.resolve(value);
    } else if (arg === 'all') targets.push('server', 'client');
    else if (arg === 'server' || arg === 'client') targets.push(arg);
    else throw new Error(`Tham số không hợp lệ: ${arg}`);
  }

  const unique = [...new Set(targets)];
  return {
    targets: unique.length > 0 ? unique : ['server', 'client'],
    rootDirectory,
    help,
  };
}

function printUsage() {
  console.log('Cách dùng: node scripts/normalize-lcov.mjs [all|server|client] [--root <thư mục repo>]');
}

function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return;
  }

  let missing = 0;
  for (const target of options.targets) {
    const relative = LCOV_FILES[target];
    const absolute = path.join(options.rootDirectory, relative);
    if (!fs.existsSync(absolute)) {
      console.error(`[lcov] Thiếu ${relative} — chạy \`npm run coverage\` trước.`);
      missing += 1;
      continue;
    }

    const stats = normalizeLcovFile(absolute, { project: target, rootDirectory: options.rootDirectory });
    console.log(
      `[lcov] ${relative}: ${stats.kept}/${stats.files} file, `
      + `${stats.linesHit}/${stats.linesFound} dòng (${coveragePercent(stats)}%)`,
    );
    if (stats.dropped > 0) {
      console.warn(`[lcov] Bỏ ${stats.dropped} block vì file nguồn không tồn tại:`);
      for (const droppedPath of stats.droppedPaths.slice(0, 10)) console.warn(`[lcov]   - ${droppedPath}`);
      if (stats.droppedPaths.length > 10) console.warn(`[lcov]   ... và ${stats.droppedPaths.length - 10} file khác`);
    }
  }

  if (missing > 0) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`[lcov] Lỗi: ${error.message}`);
    process.exit(1);
  }
}
