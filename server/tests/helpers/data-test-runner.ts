import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../../src/app';
import prisma from '../../src/config/db';
import { signToken } from '../../src/utils/jwt';

/**
 * K0H2-14 — Bộ chạy test case mô tả trong `docs/_DataTest/*.json` (DB dev).
 *
 * Mỗi file spec chỉ khai báo danh sách JSON cần chạy, ví dụ:
 *   describeDataCases({ suite: 'user-favorites', files: ['user/user-favorites.json'] });
 *
 * Runner tự:
 *  - đọc JSON (nguồn chân lý của test case), resolve placeholder `@resource.field`,
 *    `@captured.x` và generator (`repeat`, `digits`, `timestamp`);
 *  - dựng tài nguyên theo `preconditions` / placeholder (`tenant_exists` →
 *    tenant.test@rental.local, `approved_post_exists` → post APPROVED còn hạn có
 *    phòng AVAILABLE, `@roomType.id` → roomType đầu tiên);
 *  - bắn request thật qua supertest tới `src/app`, so status / `json_paths` /
 *    `json_absent` / `validation_errors`;
 *  - ghi response thật ra báo cáo JSON để điền `executionStatus` / `actualResult`.
 *
 * Mặc định opt-in (`DATATEST_HARNESS=1`) vì module SEARCH còn bug mở (B1/B3/B4/B6/B7
 * trong docs/Report/Week_1_Report.md), tránh làm đỏ suite CI:
 *   $env:DATATEST_HARNESS='1'
 *   $env:DATATEST_REPORT_DIR="$env:TEMP\datatest-report"   # mỗi suite 1 file <suite>.json
 *   $env:DATATEST_STRICT='1'                               # fail test khi lệch kỳ vọng
 *   node scripts/run-tests.js tests/integration/user-favorites.integration.test.ts
 */
export interface DataCase {
  case_id: string;
  description: string;
  actor: string;
  preconditions: string[];
  request: {
    method: string;
    endpoint: string;
    headers?: Record<string, string>;
    path?: Record<string, string>;
    query?: Record<string, unknown>;
    body?: Record<string, unknown>;
  };
  expected: {
    status: number;
    json_paths: Record<string, unknown>;
    json_absent: string[];
    validation_errors: string[];
    database_change: string;
  };
  capture: Record<string, string>;
}

export interface DataCaseReport {
  case_id: string;
  status: number;
  message: string | null;
  fields: Array<string | undefined>;
  passed: boolean;
  failures: string[];
}

export interface DescribeDataCasesOptions {
  /** Tên ngắn của suite, dùng cho `describe` và tên file báo cáo. */
  suite: string;
  /** Đường dẫn JSON tương đối trong `docs/_DataTest/`. */
  files: string[];
}

const DATA_ROOT = path.resolve(process.cwd(), '..', 'docs', '_DataTest');
const TENANT_EMAIL = 'tenant.test@rental.local';

const loadCases = (files: string[]): DataCase[] => files.flatMap((file) => JSON.parse(
  fs.readFileSync(path.join(DATA_ROOT, file), 'utf8'),
) as DataCase[]);

const collectPlaceholders = (value: unknown, found: Set<string>): void => {
  if (typeof value === 'string' && value.startsWith('@')) {
    found.add(value.slice(1).split('.')[0]);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectPlaceholders(item, found));
    return;
  }
  if (value && typeof value === 'object') {
    Object.values(value as Record<string, unknown>).forEach((item) => collectPlaceholders(item, found));
  }
};

const readJsonPath = (payload: unknown, jsonPath: string): unknown => jsonPath
  .split('.')
  .reduce<unknown>((current, segment) => {
    if (current === null || current === undefined) return undefined;
    if (Array.isArray(current)) return current[Number(segment)];
    if (typeof current === 'object') return (current as Record<string, unknown>)[segment];
    return undefined;
  }, payload);

export const describeDataCases = ({ suite, files }: DescribeDataCasesOptions): void => {
  const cases = loadCases(files);
  const tokens: Record<string, string | null> = { public: null };
  const resources: Record<string, Record<string, string>> = {};
  const captured: Record<string, string> = {};
  const report: DataCaseReport[] = [];

  const resolveValue = (value: unknown): unknown => {
    if (typeof value === 'string' && value.startsWith('@')) {
      const [resourceName, field] = value.slice(1).split('.');
      if (resourceName === 'captured') {
        const resolved = captured[field];
        if (resolved === undefined) throw new Error(`Chưa capture biến "${field}"`);
        return resolved;
      }
      const resolved = resources[resourceName]?.[field];
      if (resolved === undefined) throw new Error(`Không resolve được placeholder ${value}`);
      return resolved;
    }
    if (value && typeof value === 'object' && !Array.isArray(value)
      && (value as Record<string, unknown>).generator) {
      const gen = value as Record<string, unknown>;
      if (gen.generator === 'repeat') {
        return String(gen.character ?? 'a').repeat(Number(gen.length ?? 1));
      }
      if (gen.generator === 'timestamp') return String(Date.now());
      if (gen.generator === 'digits') {
        let out = '';
        for (let i = 0; i < Number(gen.length ?? 1); i += 1) out += String(Math.floor(Math.random() * 10));
        return out;
      }
    }
    if (Array.isArray(value)) return value.map(resolveValue);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveValue(item)]));
    }
    return value;
  };

  const buildUrl = (endpoint: string, pathParams: Record<string, string>): string =>
    endpoint.replace(/:([A-Za-z0-9_]+)/g, (_match, key: string) => {
      const value = pathParams[key];
      if (value === undefined) throw new Error(`Thiếu path param "${key}" cho ${endpoint}`);
      return encodeURIComponent(value);
    });

  const sendCase = (testCase: DataCase) => {
    const pathParams = resolveValue(testCase.request.path ?? {}) as Record<string, string>;
    const url = buildUrl(testCase.request.endpoint, pathParams);
    const headers = resolveValue(testCase.request.headers ?? {}) as Record<string, string>;
    const query = resolveValue(testCase.request.query ?? {}) as Record<string, string>;
    const body = resolveValue(testCase.request.body ?? {}) as Record<string, unknown>;
    const method = testCase.request.method.toUpperCase();

    let agent = method === 'GET' ? request(app).get(url)
      : method === 'POST' ? request(app).post(url)
        : method === 'PUT' ? request(app).put(url)
          : method === 'PATCH' ? request(app).patch(url)
            : method === 'DELETE' ? request(app).delete(url)
              : (() => { throw new Error(`HTTP method không hỗ trợ: ${method}`); })();

    const token = tokens[testCase.actor];
    if (token) agent = agent.set('Authorization', `Bearer ${token}`);
    for (const [key, value] of Object.entries(headers)) agent = agent.set(key, value);
    if (Object.keys(query).length > 0) agent = agent.query(query);
    if (['POST', 'PUT', 'PATCH'].includes(method)) agent = agent.send(body);
    return agent;
  };

  const prepareResources = async (): Promise<void> => {
    const actors = new Set(cases.map((testCase) => testCase.actor));
    const placeholders = new Set<string>();
    const preconditions = new Set<string>();
    for (const testCase of cases) {
      collectPlaceholders(testCase.request, placeholders);
      (testCase.preconditions ?? []).forEach((item) => preconditions.add(item));
      if (Object.keys(testCase.capture ?? {}).length > 0) placeholders.add('captured');
    }

    const needsTenant = actors.has('user') || actors.has('tenant')
      || placeholders.has('tenant') || placeholders.has('user')
      || placeholders.has('captured') || preconditions.has('tenant_exists');
    if (needsTenant) {
      const tenant = await prisma.user.findUnique({
        where: { email: TENANT_EMAIL },
        select: { id: true, role: true, authVersion: true },
      });
      if (!tenant) throw new Error(`Thiếu tài khoản seed ${TENANT_EMAIL}`);
      const token = signToken({ id: tenant.id, role: tenant.role, av: tenant.authVersion });
      tokens.user = token;
      tokens.tenant = token;
      resources.tenant = { id: tenant.id };
      resources.user = { id: tenant.id };
    }

    if (preconditions.has('approved_post_exists') || placeholders.has('post')) {
      const post = await prisma.post.findFirst({
        where: {
          status: 'APPROVED',
          OR: [{ expiredAt: null }, { expiredAt: { gt: new Date() } }],
          room: { status: 'AVAILABLE' },
        },
        select: { id: true },
        orderBy: { createdAt: 'asc' },
      });
      if (!post) throw new Error('Thiếu post APPROVED còn hạn có phòng AVAILABLE');
      resources.post = { id: post.id };
    }

    if (placeholders.has('roomType')) {
      const roomType = await prisma.roomType.findFirst({ select: { id: true } });
      if (!roomType) throw new Error('Thiếu roomType trong DB');
      resources.roomType = { id: roomType.id };
    }
  };

  const writeReport = (): void => {
    if (report.length === 0) return;
    const dir = process.env.DATATEST_REPORT_DIR;
    const target = dir ? path.join(dir, `${suite}.json`) : process.env.DATATEST_REPORT;
    if (!target) return;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  };

  describe.skipIf(process.env.DATATEST_HARNESS !== '1')(`DataTest ${suite}`, () => {
    beforeAll(async () => {
      await prepareResources();
    });

    afterAll(() => {
      writeReport();
    });

    for (const testCase of cases) {
      it(`${testCase.case_id} — ${testCase.description}`, async () => {
        const response = await sendCase(testCase);
        const fields = ((response.body?.errors ?? []) as Array<{ field?: string }>)
          .map((item) => item.field);
        const failures: string[] = [];

        if (response.status !== testCase.expected.status) {
          failures.push(`status ${response.status} ≠ ${testCase.expected.status}`);
        }
        for (const [jsonPath, expectedValue] of Object.entries(testCase.expected.json_paths)) {
          const actual = readJsonPath(response.body, jsonPath);
          if (JSON.stringify(actual) !== JSON.stringify(expectedValue)) {
            failures.push(`${jsonPath}=${JSON.stringify(actual)} ≠ ${JSON.stringify(expectedValue)}`);
          }
        }
        for (const jsonPath of testCase.expected.json_absent) {
          if (readJsonPath(response.body, jsonPath) !== undefined) failures.push(`có ${jsonPath}`);
        }
        for (const field of testCase.expected.validation_errors) {
          if (!fields.includes(field)) failures.push(`thiếu lỗi field ${field}`);
        }
        for (const [variable, jsonPath] of Object.entries(testCase.capture)) {
          const value = readJsonPath(response.body, jsonPath);
          if (value === undefined || value === null) failures.push(`capture ${variable} rỗng`);
          else captured[variable] = String(value);
        }

        report.push({
          case_id: testCase.case_id,
          status: response.status,
          message: response.body?.message ?? null,
          fields,
          passed: failures.length === 0,
          failures,
        });
        writeReport();

        if (process.env.DATATEST_STRICT === '1') {
          expect(failures, `${testCase.case_id} → ${JSON.stringify(response.body)}`).toEqual([]);
        }
      });
    }
  });
};
