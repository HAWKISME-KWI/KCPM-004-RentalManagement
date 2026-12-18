import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../../src/app';
import prisma from '../../src/config/db';
import { signToken } from '../../src/utils/jwt';

/**
 * KOH2-6 [AUTH-RBAC] — Kiểm thử phân quyền theo từng role, truy cập đúng/sai
 * quyền và chống truy cập chéo dữ liệu (IDOR / Broken Access Control).
 *
 * Dữ liệu case nằm ở `docs/_DataTest/auth/auth-rbac.json` (nguồn duy nhất, dùng
 * chung với Excel/Postman)
 *
 *
 * Token được ký trực tiếp bằng `signToken` từ tài khoản seed (không gọi
 * `/auth/login`) để không tiêu hạn mức `authLimiter` 10 lần / 15 phút.
 */
interface RbacCase {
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

const DATA_CANDIDATES = [
  path.resolve(process.cwd(), '..', 'docs', '_DataTest', 'auth', 'auth-rbac.json'),
  path.resolve(process.cwd(), 'docs', '_DataTest', 'auth', 'auth-rbac.json'),
];
const dataFile = DATA_CANDIDATES.find((candidate) => fs.existsSync(candidate));
if (!dataFile) {
  throw new Error('Không tìm thấy docs/_DataTest/auth/auth-rbac.json (chạy test trong thư mục server/).');
}
const cases = JSON.parse(fs.readFileSync(dataFile, 'utf8')) as RbacCase[];

/** actor trong dữ liệu → email tài khoản seed; `public` = không gửi token. */
const ACCOUNT_EMAILS: Record<string, string | null> = {
  public: null,
  admin: 'admin.test@rental.local',
  landlord: 'landlord.test@rental.local',
  tenant: 'tenant.test@rental.local',
  staff: 'staff01.test@rental.local',
  landlord_other: 'landlord01.test@rental.local',
  tenant_other: 'tenant01.test@rental.local',
};

const tokens: Record<string, string> = {};
const resources: Record<string, Record<string, string>> = {};
const captured: Record<string, string> = {};
const createdPropertyIds: string[] = [];
const createdPostIds: string[] = [];
const createdAppointmentIds: string[] = [];

const loadAccount = async (email: string) => {
  const account = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, authVersion: true, isActive: true, isEmailVerified: true },
  });
  if (!account) {
    throw new Error(`Thiếu tài khoản seed ${email}. Chạy seed trước: cd server && npm run db:seed (NODE_ENV=development)`);
  }
  if (!account.isActive || !account.isEmailVerified) {
    throw new Error(`Tài khoản seed ${email} phải đang active và đã xác minh email`);
  }
  return account;
};

beforeAll(async () => {
  for (const [actor, email] of Object.entries(ACCOUNT_EMAILS)) {
    if (!email) continue;
    const account = await loadAccount(email);
    tokens[actor] = signToken({ id: account.id, role: account.role, av: account.authVersion });
    resources[actor] = { id: account.id };
  }

  const landlord = await loadAccount(ACCOUNT_EMAILS.landlord as string);
  const tenant = await loadAccount(ACCOUNT_EMAILS.tenant as string);

  // Fixture property của landlord seed (tra theo tên, không hardcode UUID).
  let property = await prisma.property.findFirst({
    where: { name: 'Test Property', landlordId: landlord.id },
    select: { id: true },
  });
  if (!property) {
    property = await prisma.property.create({
      data: {
        landlordId: landlord.id,
        name: 'Test Property',
        address: '123 Duong Test',
        province: 'Ho Chi Minh City',
        district: 'Quan 1',
        ward: 'Ben Nghe',
      },
      select: { id: true },
    });
    createdPropertyIds.push(property.id);
  }
  resources.property = { id: property.id };

  // Fixture bài đăng thuộc tenant seed (dùng cho case IDOR xoá bài).
  let tenantPost = await prisma.post.findFirst({
    where: { authorId: tenant.id },
    select: { id: true },
  });
  if (!tenantPost) {
    tenantPost = await prisma.post.create({
      data: {
        authorId: tenant.id,
        title: 'RBAC fixture post',
        description: 'Bai dang fixture cho test phan quyen RBAC',
        postType: 'FIND_ROOMMATE',
        status: 'APPROVED',
      },
      select: { id: true },
    });
    createdPostIds.push(tenantPost.id);
  }
  resources.tenant_post = { id: tenantPost.id };

  // Fixture lịch hẹn PENDING giữa tenant seed và landlord seed.
  let appointment = await prisma.appointment.findFirst({
    where: { tenantId: tenant.id, landlordId: landlord.id, status: 'PENDING' },
    select: { id: true },
  });
  if (!appointment) {
    appointment = await prisma.appointment.create({
      data: {
        tenantId: tenant.id,
        landlordId: landlord.id,
        appointmentTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        status: 'PENDING',
        note: 'RBAC fixture appointment',
      },
      select: { id: true },
    });
    createdAppointmentIds.push(appointment.id);
  }
  resources.appointment = { id: appointment.id };
});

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
  if (Array.isArray(value)) return value.map(resolveValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveValue(item)]));
  }
  return value;
};

const readJsonPath = (payload: unknown, jsonPath: string): unknown => jsonPath
  .split('.')
  .reduce<unknown>((current, segment) => {
    if (current === null || current === undefined) return undefined;
    if (Array.isArray(current)) return current[Number(segment)];
    if (typeof current === 'object') return (current as Record<string, unknown>)[segment];
    return undefined;
  }, payload);

const buildUrl = (endpoint: string, pathParams: Record<string, string>): string =>
  endpoint.replace(/:([A-Za-z0-9_]+)/g, (_match, key: string) => {
    const value = pathParams[key];
    if (value === undefined) throw new Error(`Thiếu path param "${key}" cho ${endpoint}`);
    return encodeURIComponent(value);
  });

const sendCase = (testCase: RbacCase) => {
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
  for (const [key, value] of Object.entries(headers)) {
    agent = agent.set(key, value);
  }
  if (Object.keys(query).length > 0) agent = agent.query(query);
  if (['POST', 'PUT', 'PATCH'].includes(method)) agent = agent.send(body);

  return agent;
};

describe('KOH2-6 [AUTH-RBAC] phân quyền theo role và chống truy cập chéo', () => {
  it('dữ liệu case hợp lệ: case_id duy nhất và mọi actor đều có tài khoản seed', () => {
    const ids = cases.map((testCase) => testCase.case_id);
    expect(cases.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const testCase of cases) {
      expect(ACCOUNT_EMAILS, `actor "${testCase.actor}" của ${testCase.case_id}`).toHaveProperty(testCase.actor);
      expect(typeof testCase.expected.status, `expected.status của ${testCase.case_id}`).toBe('number');
    }
  });

  for (const testCase of cases) {
    it(`${testCase.case_id} — ${testCase.description}`, async () => {
      const response = await sendCase(testCase);

      expect(response.status, `${testCase.case_id} body: ${JSON.stringify(response.body)}`).toBe(testCase.expected.status);

      for (const [jsonPath, expectedValue] of Object.entries(testCase.expected.json_paths)) {
        expect(readJsonPath(response.body, jsonPath), `${testCase.case_id} → json_paths.${jsonPath}`).toEqual(expectedValue);
      }
      for (const jsonPath of testCase.expected.json_absent) {
        expect(readJsonPath(response.body, jsonPath), `${testCase.case_id} → json_absent.${jsonPath}`).toBeUndefined();
      }
      if (testCase.expected.validation_errors.length > 0) {
        const errors = (response.body.errors ?? []) as Array<{ field?: string }>;
        const fields = errors.map((item) => item.field);
        for (const field of testCase.expected.validation_errors) {
          expect(fields, `${testCase.case_id} → validation_errors`).toContain(field);
        }
      }
      for (const [variable, jsonPath] of Object.entries(testCase.capture)) {
        const value = readJsonPath(response.body, jsonPath);
        // `capture` chỉ chứa path đã xác thực trên response thật — thiếu là fail, không bỏ qua.
        expect(value, `${testCase.case_id} → capture.${variable} (${jsonPath}) không tồn tại trong response`).toBeDefined();
        expect(value, `${testCase.case_id} → capture.${variable} (${jsonPath}) rỗng`).not.toBeNull();
        captured[variable] = String(value);
      }
    });
  }
});

afterAll(async () => {
  // Chỉ dọn dữ liệu do chính bộ test tạo ra, không đụng dữ liệu seed.
  if (createdAppointmentIds.length > 0) {
    await prisma.appointment.deleteMany({ where: { id: { in: createdAppointmentIds } } });
  }
  if (createdPostIds.length > 0) {
    await prisma.post.deleteMany({ where: { id: { in: createdPostIds } } });
  }
  if (createdPropertyIds.length > 0) {
    await prisma.property.deleteMany({ where: { id: { in: createdPropertyIds } } });
  }
  await prisma.$disconnect();
});
