import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import ExcelJS from 'exceljs';
import {
  exportTestData,
  inferTestType,
  normalizeExecutionStatus,
  normalizeTestCase,
  parseArguments,
  sanitizeSheetName,
  stringifyValue,
  uniqueSheetName,
} from './generate-testcase-excel.mjs';

function createFixture() {
  const temporaryDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), 'rental-test-cases-'),
  );
  const inputDirectory = path.join(temporaryDirectory, 'input');
  const outputFile = path.join(temporaryDirectory, 'output', 'TestData.xlsx');
  const fixtureDirectory = path.join(inputDirectory, 'public');

  fs.mkdirSync(fixtureDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(fixtureDirectory, 'access-guard.json'),
    JSON.stringify([
      {
        case_id: 'AUTH-LOGIN-001',
        description: 'đăng nhập thành công bằng tài khoản seed',
        actor: 'auth',
        preconditions: ['tenant_exists'],
        request: {
          method: 'POST',
          endpoint: '/api/v1/auth/login',
          headers: { Accept: 'application/json' },
          path: {},
          query: {},
          body: {
            email: 'tenant.test@rental.local',
            password: 'TestPassword123!',
          },
        },
        expected: {
          status: 200,
          json_paths: {
            success: true,
            'data.user.email': 'tenant.test@rental.local',
          },
          json_absent: ['data.user.passwordHash'],
          validation_errors: [],
          database_change: 'no_data_change',
        },
        capture: { tenant_id: 'data.user.id' },
      },
      {
        case_id: 'PUBLIC-POST-005',
        description: 'gửi lat mà thiếu lng bị từ chối',
        actor: 'public',
        preconditions: [],
        request: {
          method: 'POST',
          endpoint: '/api/v1/posts/search',
          headers: { 'Content-Type': 'application/json' },
          path: {},
          query: {},
          body: { lat: 10.7769 },
        },
        expected: {
          status: 400,
          json_paths: {
            success: false,
            message: 'Dữ liệu không hợp lệ',
          },
          json_absent: [],
          validation_errors: ['lat'],
          database_change: 'no_data_change',
        },
        capture: {},
      },
    ]),
  );

  return { temporaryDirectory, inputDirectory, outputFile };
}

test('normalizes a case into a QA-friendly row', () => {
  const row = normalizeTestCase(
    {
      case_id: 'PUBLIC-GUARD-001',
      description: 'GET /auth/me không kèm token trả 401',
      actor: 'public',
      preconditions: [],
      request: {
        method: 'get',
        endpoint: '/api/v1/auth/me',
        headers: { Accept: 'application/json' },
        path: {},
        query: {},
        body: {},
      },
      expected: {
        status: 401,
        json_paths: { success: false },
        json_absent: ['data'],
        validation_errors: [],
        database_change: 'no_data_change',
      },
    },
    0,
  );

  assert.equal(row.testType, 'Access Control');
  assert.equal(row.method, 'GET');
  assert.match(row.testData, /HEADERS/);
  assert.match(row.testData, /Accept: application\/json/);
  assert.match(row.steps, /Continue without authentication/);
  assert.match(row.expectedResult, /success: false/);
  assert.equal(row.executionStatus, 'Not Run');
});

test('renders repeat generators and infers test types', () => {
  assert.equal(
    stringifyValue({ generator: 'repeat', character: 'b', length: 201 }),
    'repeat("b", 201)',
  );
  assert.equal(
    inferTestType({ case_id: 'AUTH-LOGIN-BVA-001', expected: { status: 400 } }),
    'Boundary Value',
  );
  assert.equal(
    inferTestType({ case_id: 'AUTH-LOGIN-001', expected: { status: 200 } }),
    'Happy Path',
  );
  assert.equal(
    inferTestType({
      case_id: 'AUTH-REGISTER-002',
      description: 'fullName 51 ký tự vượt biên max(50)',
      expected: { status: 400, validation_errors: ['fullName'] },
    }),
    'Boundary Value',
  );
  assert.equal(
    inferTestType({
      case_id: 'USER-PROFILE-003',
      expected: { status: 400, validation_errors: ['fullName'] },
    }),
    'Validation',
  );
});

test('creates safe and unique worksheet names', () => {
  const names = new Set();
  const longName = 'admin/categories/create:with*invalid?characters/and-more';
  const first = uniqueSheetName(names, longName);
  const second = uniqueSheetName(names, longName);

  assert.ok(first.length <= 31);
  assert.ok(second.length <= 31);
  assert.notEqual(first, second);
  assert.doesNotMatch(sanitizeSheetName(longName), /[:\\/?*\[\]]/);
  assert.equal(sanitizeSheetName('History'), 'History_');
  assert.equal(sanitizeSheetName('HISTORY'), 'History_');
});

test('parses CLI arguments', () => {
  const options = parseArguments([
    '--input',
    'docs/_DataTest',
    '--out',
    'docs/_Excel/TestData.xlsx',
  ]);

  assert.equal(options.inputDirectory, path.resolve('docs/_DataTest'));
  assert.equal(options.outputFile, path.resolve('docs/_Excel/TestData.xlsx'));
  assert.throws(() => parseArguments(['--output']), /Unknown or incomplete/);
});

test('exports a styled and executable test case workbook', async (context) => {
  const fixture = createFixture();
  context.after(() =>
    fs.rmSync(fixture.temporaryDirectory, { recursive: true }),
  );

  const summary = await exportTestData({
    inputDirectory: fixture.inputDirectory,
    outputFile: fixture.outputFile,
  });

  assert.equal(summary.sourceCount, 1);
  assert.equal(summary.totalCases, 2);
  assert.equal(summary.positiveCases, 1);
  assert.equal(summary.negativeCases, 1);
  assert.ok(fs.statSync(fixture.outputFile).size > 10_000);

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(fixture.outputFile);

  assert.deepEqual(
    workbook.worksheets.map((sheet) => sheet.name),
    ['INDEX', 'access-guard'],
  );

  const index = workbook.getWorksheet('INDEX');
  assert.equal(
    index.getCell('A1').value,
    'RENTALMANAGEMENT-KCPM API · TEST CASE CATALOG',
  );
  assert.equal(index.getCell('D6').value, 2);
  assert.equal(index.views[0].state, 'frozen');
  assert.equal(index.views[0].ySplit, 8);
  assert.equal(index.getTables().length, 1);
  assert.equal(index.getCell('J9').value.hyperlink, "#'access-guard'!A1");

  const cases = workbook.getWorksheet('access-guard');
  assert.equal(cases.getCell('B6').value, 'AUTH-LOGIN-001');
  assert.equal(cases.getCell('K7').value, 400);
  assert.equal(cases.getCell('M6').value, 'Not Run');
  assert.equal(cases.getCell('M6').dataValidation.type, 'list');
  assert.equal(cases.views[0].xSplit, 2);
  assert.equal(cases.views[0].ySplit, 5);
  assert.equal(cases.getCell('A1').fill.fgColor.argb, 'FF16324F');
  assert.equal(cases.getCell('A5').font.bold, true);
  assert.ok(cases.conditionalFormattings.length >= 2);
  assert.equal(cases.getTables().length, 1);
  assert.match(cases.getCell('I6').value, /REQUEST BODY/);
  assert.match(cases.getCell('I6').value, /email: tenant\.test@rental\.local/);
  assert.match(cases.getCell('L7').value, /VALIDATION ERRORS/);
});

test('rejects duplicate, invalid and missing inputs', async (context) => {
  const temporaryDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), 'rental-test-cases-invalid-'),
  );
  context.after(() => fs.rmSync(temporaryDirectory, { recursive: true }));

  const duplicateDirectory = path.join(temporaryDirectory, 'duplicate');
  fs.mkdirSync(duplicateDirectory, { recursive: true });
  const duplicateCase = {
    case_id: 'AUTH-LOGIN-001',
    description: 'duplicate',
    actor: 'auth',
    preconditions: [],
    request: { method: 'POST', endpoint: '/api/v1/auth/login' },
    expected: { status: 200, json_paths: {}, validation_errors: [] },
    capture: {},
  };
  fs.writeFileSync(
    path.join(duplicateDirectory, 'one.json'),
    JSON.stringify([duplicateCase]),
  );
  fs.writeFileSync(
    path.join(duplicateDirectory, 'two.json'),
    JSON.stringify([duplicateCase]),
  );

  await assert.rejects(
    exportTestData({
      inputDirectory: duplicateDirectory,
      outputFile: path.join(temporaryDirectory, 'duplicate.xlsx'),
    }),
    /Duplicate case_id/,
  );

  const invalidDirectory = path.join(temporaryDirectory, 'invalid');
  fs.mkdirSync(invalidDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(invalidDirectory, 'bad.json'),
    JSON.stringify([
      {
        case_id: 'AUTH-LOGIN-002',
        request: { method: 'POST', endpoint: '/api/v1/auth/login' },
        expected: { status: '200' },
      },
    ]),
  );

  await assert.rejects(
    exportTestData({
      inputDirectory: invalidDirectory,
      outputFile: path.join(temporaryDirectory, 'invalid.xlsx'),
    }),
    /numeric expected\.status/,
  );

  const emptyDirectory = path.join(temporaryDirectory, 'empty');
  fs.mkdirSync(emptyDirectory, { recursive: true });

  await assert.rejects(
    exportTestData({
      inputDirectory: emptyDirectory,
      outputFile: path.join(temporaryDirectory, 'empty.xlsx'),
    }),
    /No JSON test data files/,
  );

  await assert.rejects(
    exportTestData({
      inputDirectory: path.join(temporaryDirectory, 'missing'),
      outputFile: path.join(temporaryDirectory, 'missing.xlsx'),
    }),
    /Input directory does not exist/,
  );
});

test('supports Passed and Failed executionStatus and actualResult in JSON fixtures', async () => {
  assert.equal(normalizeExecutionStatus(undefined), 'Not Run');
  assert.equal(normalizeExecutionStatus('pass'), 'Passed');
  assert.equal(normalizeExecutionStatus('PASSED'), 'Passed');
  assert.equal(normalizeExecutionStatus('fail'), 'Failed');
  assert.equal(normalizeExecutionStatus('Failed'), 'Failed');
  assert.equal(normalizeExecutionStatus('blocked'), 'Blocked');
  assert.equal(normalizeExecutionStatus('skipped'), 'Skipped');
  assert.throws(() => normalizeExecutionStatus('Done'), /Invalid execution status/);

  const temporaryDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), 'rental-test-status-'),
  );
  const inputDirectory = path.join(temporaryDirectory, 'input');
  const fixtureDirectory = path.join(inputDirectory, 'auth');
  const outputFile = path.join(temporaryDirectory, 'output', 'Status.xlsx');

  fs.mkdirSync(fixtureDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(fixtureDirectory, 'auth-otp.json'),
    JSON.stringify([
      {
        case_id: 'AUTH-OTP-001',
        description: 'xác minh OTP hợp lệ',
        actor: 'auth',
        preconditions: ['user_registered'],
        request: { method: 'POST', endpoint: '/api/v1/auth/verify-email', body: { code: '123456' } },
        expected: { status: 200, json_paths: { success: true } },
        executionStatus: 'Passed',
        actualResult: '200 OK - Xác minh email thành công',
        notes: 'Tested on Postman',
      },
      {
        case_id: 'AUTH-OTP-002',
        description: 'nhập OTP sai',
        actor: 'auth',
        preconditions: ['user_registered'],
        request: { method: 'POST', endpoint: '/api/v1/auth/verify-email', body: { code: '999999' } },
        expected: { status: 400, json_paths: { success: false } },
        execution_status: 'failed',
        actual_result: { status: 500, message: 'Internal Server Error' },
      },
    ]),
  );

  await exportTestData({ inputDirectory, outputFile });

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(outputFile);
  const sheet = workbook.getWorksheet('auth-otp');

  assert.equal(sheet.getCell('M6').value, 'Passed');
  assert.equal(sheet.getCell('N6').value, '200 OK - Xác minh email thành công');
  assert.equal(sheet.getCell('O6').value, 'Tested on Postman');
  assert.equal(sheet.getCell('M6').fill.fgColor.argb, 'FFDCFCE7');

  assert.equal(sheet.getCell('M7').value, 'Failed');
  assert.match(String(sheet.getCell('N7').value), /Internal Server Error/);
  assert.equal(sheet.getCell('M7').fill.fgColor.argb, 'FFFEE2E2');
});

