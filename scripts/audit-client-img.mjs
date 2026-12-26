/**
 * Audit `<img>` usages in the Next.js client (ESLint rule @next/next/no-img-element).
 *
 * Vì sao cần script này:
 *   - `npm --prefix client run lint` báo warning cho mọi thẻ `<img>` (không phải error),
 *     nên CI vẫn xanh dù số warning tăng dần theo thời gian.
 *   - Script đếm lại đúng các thẻ `<img>` đang có, so với baseline đã ghi nhận
 *     (scripts/client-img-baseline.json) để phát hiện regression (thêm `<img>` mới)
 *     mà không cần sửa code sản phẩm.
 *
 * Usage (từ thư mục gốc repo):
 *   node scripts/audit-client-img.mjs
 *   node scripts/audit-client-img.mjs --json
 *   node scripts/audit-client-img.mjs --strict          # exit 1 nếu vượt baseline
 *   node scripts/audit-client-img.mjs --write-baseline  # ghi lại baseline sau khi giảm warning
 *
 * Quy ước:
 *   - Bỏ qua node_modules, .next, coverage, out, build, .git.
 *   - Bỏ qua thẻ `<img>` đã được miễn trừ bằng `eslint-disable-next-line @next/next/no-img-element`
 *     hoặc `eslint-disable ... no-img-element` ở dòng ngay trước (giống ESLint thực tế).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_CLIENT_DIR = path.resolve(SCRIPT_DIR, '../client');
export const DEFAULT_BASELINE_FILE = path.resolve(
  SCRIPT_DIR,
  './client-img-baseline.json',
);
const SCAN_EXTENSIONS = new Set(['.tsx', '.ts', '.jsx', '.js', '.mjs']);
const IGNORED_DIRECTORIES = new Set([
  'node_modules',
  '.next',
  'coverage',
  'out',
  'build',
  '.git',
]);
// `<img` có thể đứng một mình cuối dòng (thuộc tính xuống dòng) nên phải cho phép `$`.
const IMG_TAG_PATTERN = /<img(?=[\s/>]|$)/g;
const DISABLE_PATTERN = /eslint-disable(?:-next-line|-line)?\b[^\n]*no-img-element/;

function toPosix(relativePath) {
  return relativePath.split(path.sep).join('/');
}

/**
 * Liệt kê mọi file có thể chứa JSX bên trong thư mục client (đệ quy, đã lọc ignore).
 */
export function listSourceFiles(rootDirectory) {
  const collected = [];
  const walk = (directory) => {
    const entries = fs.readdirSync(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (IGNORED_DIRECTORIES.has(entry.name)) continue;
        walk(path.join(directory, entry.name));
        continue;
      }
      if (!entry.isFile()) continue;
      if (!SCAN_EXTENSIONS.has(path.extname(entry.name))) continue;
      collected.push(path.join(directory, entry.name));
    }
  };
  if (fs.existsSync(rootDirectory)) walk(rootDirectory);
  // So sánh theo code unit cho kết quả ổn định giữa các máy (localeCompare phụ thuộc locale).
  return collected.sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
}

/**
 * Quét toàn bộ thẻ `<img>` chưa được miễn trừ trong `rootDirectory`.
 * @returns {{ file: string, line: number, column: number, text: string }[]}
 */
export function scanClientImg(rootDirectory) {
  const findings = [];
  for (const absoluteFile of listSourceFiles(rootDirectory)) {
    const content = fs.readFileSync(absoluteFile, 'utf8');
    const lines = content.split(/\r?\n/);
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (!line.includes('<img')) continue;
      const previousLine = index > 0 ? lines[index - 1] : '';
      if (DISABLE_PATTERN.test(previousLine) || DISABLE_PATTERN.test(line)) continue;
      IMG_TAG_PATTERN.lastIndex = 0;
      let match = IMG_TAG_PATTERN.exec(line);
      while (match) {
        findings.push({
          file: toPosix(path.relative(rootDirectory, absoluteFile)),
          line: index + 1,
          column: match.index + 1,
          text: line.trim(),
        });
        match = IMG_TAG_PATTERN.exec(line);
      }
    }
  }
  return findings;
}

/**
 * Gom kết quả quét thành tổng số + số lượng theo từng file.
 */
export function summarizeFindings(findings) {
  const files = {};
  for (const finding of findings) {
    files[finding.file] = (files[finding.file] ?? 0) + 1;
  }
  const sortedFiles = Object.fromEntries(
    Object.entries(files).sort(([left], [right]) => left.localeCompare(right)),
  );
  return { total: findings.length, files: sortedFiles };
}

/**
 * So sánh kết quả quét hiện tại với baseline.
 * `regressions`: file có nhiều `<img>` hơn baseline (hoặc file mới).
 * `improvements`: file đã giảm/không còn `<img>` so với baseline.
 */
export function compareWithBaseline(summary, baseline) {
  const baselineFiles = baseline?.files ?? {};
  const regressions = [];
  const improvements = [];

  for (const [file, count] of Object.entries(summary.files)) {
    const expected = baselineFiles[file] ?? 0;
    if (count > expected) {
      regressions.push({ file, count, baseline: expected });
    } else if (count < expected) {
      improvements.push({ file, count, baseline: expected });
    }
  }
  for (const [file, expected] of Object.entries(baselineFiles)) {
    if (!(file in summary.files)) {
      improvements.push({ file, count: 0, baseline: expected });
    }
  }

  return {
    isRegression: regressions.length > 0,
    totalDelta: summary.total - (baseline?.total ?? 0),
    regressions,
    improvements,
  };
}

export function loadBaseline(baselineFile) {
  if (!fs.existsSync(baselineFile)) return null;
  return JSON.parse(fs.readFileSync(baselineFile, 'utf8'));
}

export function writeBaseline(baselineFile, summary) {
  const payload = { total: summary.total, files: summary.files };
  fs.writeFileSync(baselineFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

export function parseArguments(argv) {
  const options = {
    clientDir: DEFAULT_CLIENT_DIR,
    baselineFile: DEFAULT_BASELINE_FILE,
    json: false,
    strict: false,
    writeBaseline: false,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--client-dir') {
      options.clientDir = path.resolve(argv[++index] ?? '.');
    } else if (argument === '--baseline') {
      options.baselineFile = path.resolve(argv[++index] ?? '.');
    } else if (argument === '--json') {
      options.json = true;
    } else if (argument === '--strict') {
      options.strict = true;
    } else if (argument === '--write-baseline') {
      options.writeBaseline = true;
    } else if (argument === '--help' || argument === '-h') {
      options.help = true;
    }
  }

  return options;
}

function printHelp() {
  console.log(
    [
      'Audit thẻ <img> trong client (ESLint @next/next/no-img-element).',
      '',
      'Tuỳ chọn:',
      '  --client-dir <dir>   Thư mục client cần quét (mặc định: ./client)',
      '  --baseline <file>    File baseline JSON (mặc định: scripts/client-img-baseline.json)',
      '  --json               In kết quả dạng JSON',
      '  --strict             Exit code 1 nếu phát hiện regression so với baseline',
      '  --write-baseline     Ghi lại baseline theo kết quả quét hiện tại',
      '  -h, --help           Hiển thị trợ giúp',
    ].join('\n'),
  );
}

function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const findings = scanClientImg(options.clientDir);
  const summary = summarizeFindings(findings);

  if (options.writeBaseline) {
    writeBaseline(options.baselineFile, summary);
    console.log(
      `Đã ghi baseline: ${path.relative(process.cwd(), options.baselineFile)} (${summary.total} thẻ <img> / ${Object.keys(summary.files).length} file)`,
    );
    return;
  }

  const baseline = loadBaseline(options.baselineFile);
  const comparison = baseline
    ? compareWithBaseline(summary, baseline)
    : { isRegression: false, totalDelta: 0, regressions: [], improvements: [] };

  if (options.json) {
    console.log(
      JSON.stringify({ summary, baseline: baseline ?? null, comparison }, null, 2),
    );
  } else {
    console.log(
      `Tổng số thẻ <img>: ${summary.total} (${Object.keys(summary.files).length} file)`,
    );
    for (const [file, count] of Object.entries(summary.files)) {
      console.log(`  ${String(count).padStart(2)}  ${file}`);
    }
    if (baseline) {
      const sign = comparison.totalDelta > 0 ? '+' : '';
      console.log(`Chênh lệch so với baseline: ${sign}${comparison.totalDelta}`);
      for (const item of comparison.regressions) {
        console.log(
          `  REGRESSION ${item.file}: ${item.count} (baseline ${item.baseline})`,
        );
      }
      for (const item of comparison.improvements) {
        console.log(
          `  IMPROVED   ${item.file}: ${item.count} (baseline ${item.baseline}) — chạy --write-baseline để cập nhật`,
        );
      }
    }
  }

  if (options.strict && comparison.isRegression) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
