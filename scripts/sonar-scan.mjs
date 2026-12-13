#!/usr/bin/env node
/**
 * Chạy SonarQube scan bằng Docker (image: sonarsource/sonar-scanner-cli).
 *
 * Cách dùng:
 *   npm run sonar                 # đọc .env.sonar
 *   npm run sonar -- -X           # thêm cờ cho sonar-scanner
 *
 * Biến môi trường (ưu tiên hơn .env.sonar):
 *   SONAR_HOST_URL        mặc định http://localhost:9000
 *   SONAR_TOKEN           bắt buộc
 *   SONAR_SCANNER_IMAGE   mặc định sonarsource/sonar-scanner-cli:latest
 *   SONAR_DOCKER_HOST_URL override host URL khi scanner chạy trong container
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const result = {};
  for (const rawLine of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

const fileEnv = loadEnvFile(path.join(rootDir, '.env.sonar'));
const hostUrl = process.env.SONAR_HOST_URL || fileEnv.SONAR_HOST_URL || 'http://localhost:9000';
const token = process.env.SONAR_TOKEN || fileEnv.SONAR_TOKEN;
const image = process.env.SONAR_SCANNER_IMAGE || 'sonarsource/sonar-scanner-cli:latest';

if (!token) {
  console.error('[sonar] Thiếu SONAR_TOKEN. Tạo file .env.sonar (xem .env.sonar.example) hoặc export SONAR_TOKEN.');
  process.exit(1);
}

// Scanner chạy trong container: localhost là chính container, phải trỏ về host.
let containerHostUrl = process.env.SONAR_DOCKER_HOST_URL;
if (!containerHostUrl) {
  const parsed = new URL(hostUrl);
  if (['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) {
    parsed.hostname = 'host.docker.internal';
    containerHostUrl = parsed.toString().replace(/\/$/, '');
  } else {
    containerHostUrl = hostUrl;
  }
}

const lcovFiles = ['client/coverage/lcov.info', 'server/coverage/lcov.info'];
const missing = lcovFiles.filter((file) => !fs.existsSync(path.join(rootDir, file)));
if (missing.length > 0) {
  console.warn(`[sonar] Chưa có coverage: ${missing.join(', ')}`);
  console.warn('[sonar] Chạy `npm run coverage` trước nếu muốn SonarQube hiển thị Coverage.');
}

function run(command, args, opts = {}) {
  return spawnSync(command, args, { stdio: 'inherit', ...opts });
}

const dockerVersion = run('docker', ['--version'], { stdio: 'pipe', encoding: 'utf8' });
if (dockerVersion.status !== 0) {
  console.error('[sonar] Không tìm thấy Docker. Cài Docker Desktop và mở nó trước khi chạy.');
  process.exit(1);
}

const imageInspect = run('docker', ['image', 'inspect', image], { stdio: 'pipe', encoding: 'utf8' });
if (imageInspect.status !== 0) {
  console.log(`[sonar] Chưa có image ${image}, đang pull...`);
  const pull = run('docker', ['pull', image]);
  if (pull.status !== 0) process.exit(pull.status ?? 1);
}

// Windows bind mount: đổi backslash -> forward slash để Docker hiểu đúng.
const volume = `${rootDir.replace(/\\/g, '/')}:/usr/src`;
const scannerArgs = [
  'run',
  '--rm',
  '-e',
  `SONAR_HOST_URL=${containerHostUrl}`,
  '-e',
  `SONAR_TOKEN=${token}`,
  '-v',
  volume,
  '-w',
  '/usr/src',
  image,
  ...process.argv.slice(2),
];

console.log(`[sonar] ${hostUrl} -> ${containerHostUrl} (container)`);
console.log(`[sonar] Quét toàn bộ dự án tại ${rootDir}`);

const result = run('docker', scannerArgs);
process.exit(result.status ?? 1);
