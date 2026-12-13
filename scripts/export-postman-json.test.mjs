import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  exportPostmanCollection,
  parseArguments,
  toBody,
  toUrl,
} from './export-postman-json.mjs';

function writeFile(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function createFixture() {
  const temporaryDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), 'rental-postman-'),
  );
  const collectionDirectory = path.join(temporaryDirectory, 'collection');
  const folderDirectory = path.join(collectionDirectory, '01. Auth');
  const environmentFile = path.join(temporaryDirectory, 'local.environment.yaml');

  writeFile(
    path.join(collectionDirectory, '.resources', 'definition.yaml'),
    `$kind: collection
description: Root collection description
order: 1000
scripts:
  - type: http:beforeRequest
    code: |-
      pm.environment.set('startedAt', new Date().toISOString());
`,
  );

  writeFile(
    path.join(folderDirectory, '.resources', 'definition.yaml'),
    `$kind: collection
description: Authentication requests
order: 2000
`,
  );

  writeFile(
    path.join(folderDirectory, 'Upload KYC.request.yaml'),
    `$kind: http-request
description: Upload identity documents
url: "{{baseUrl}}/api/v1/users/kyc"
method: POST
headers:
  Accept: application/json
body:
  type: formdata
  content:
    - type: text
      key: idNumber
      value: "079200001234"
      description: Identity number
    - type: file
      key: frontId
      src:
        - ""
      description: Front side
auth:
  type: noauth
order: 2000
`,
  );

  writeFile(
    path.join(folderDirectory, 'Login.request.yaml'),
    `$kind: http-request
description: Login with the seeded tenant
url: "{{baseUrl}}/api/v1/auth/login?lang=vi"
method: post
headers:
  Accept: application/json
queryParams:
  - key: lang
    value: en
  - key: remember
    value: "true"
    description: Remember this session
body:
  type: json
  content: |-
    {
      "email": "{{tenantEmail}}"
    }
auth:
  type: bearer
  credentials:
    token: "{{tenantToken}}"
scripts:
  - type: afterResponse
    code: |-
      pm.test('HTTP 200', function () { pm.response.to.have.status(200); });
order: 4000
`,
  );

  writeFile(
    environmentFile,
    `name: RENTALMANAGEMENT-LOCAL
values:
  - key: baseUrl
    value: http://localhost:3000
  - key: tenantToken
    value: ''
`,
  );

  return {
    temporaryDirectory,
    collectionDirectory,
    environmentFile,
    outputCollection: path.join(temporaryDirectory, 'out', 'collection.json'),
    outputEnvironment: path.join(temporaryDirectory, 'out', 'environment.json'),
  };
}

function findRequest(items, name) {
  for (const item of items) {
    if (item.name === name) {
      return item;
    }

    if (Array.isArray(item.item)) {
      const match = findRequest(item.item, name);

      if (match) {
        return match;
      }
    }
  }

  return undefined;
}

test('converts query strings and keeps Postman variables intact', () => {
  const url = toUrl('{{baseUrl}}/api/v1/posts?province=Ho Chi Minh City', [
    { key: 'province', value: 'Da Nang' },
    { key: 'keyword', value: 'phòng trọ', description: 'Search text' },
    { key: 'roomId', value: '{{roomId}}' },
  ]);

  assert.match(url.raw, /province=Ho%20Chi%20Minh%20City/);
  assert.match(url.raw, /keyword=ph%C3%B2ng%20tr%E1%BB%8D/);
  assert.match(url.raw, /roomId=\{\{roomId\}\}/);
  assert.deepEqual(url.host, ['{{baseUrl}}']);
  assert.deepEqual(url.path, ['api', 'v1', 'posts']);
  assert.equal(
    url.query.find((param) => param.key === 'province').value,
    'Ho Chi Minh City',
  );
  assert.equal(
    url.query.find((param) => param.key === 'keyword').description,
    'Search text',
  );
  assert.equal(url.query.filter((param) => param.key === 'province').length, 1);
});

test('keeps absolute, relative and empty URLs importable', () => {
  const absolute = toUrl(
    'https://api.example.com:8443/v1/rooms?page=2#rooms',
    [],
  );

  assert.equal(absolute.protocol, 'https');
  assert.deepEqual(absolute.host, ['api', 'example', 'com']);
  assert.equal(absolute.port, '8443');
  assert.deepEqual(absolute.path, ['v1', 'rooms']);
  assert.deepEqual(absolute.query, [{ key: 'page', value: '2' }]);
  assert.equal(
    absolute.raw,
    'https://api.example.com:8443/v1/rooms?page=2#rooms',
  );

  const relative = toUrl('/api/v1/health', []);
  assert.equal(relative.host, undefined);
  assert.deepEqual(relative.path, ['api', 'v1', 'health']);

  assert.deepEqual(toUrl('', []), { raw: '' });
});

test('maps body modes used by the collection', () => {
  assert.equal(toBody(undefined), undefined);
  assert.deepEqual(toBody({ type: 'json', content: '{"a":1}' }), {
    mode: 'raw',
    raw: '{"a":1}',
    options: { raw: { language: 'json' } },
  });
  assert.deepEqual(
    toBody({
      type: 'formdata',
      content: [
        { type: 'text', key: 'name', value: 'QA' },
        { type: 'file', key: 'frontId', src: [''] },
      ],
    }),
    {
      mode: 'formdata',
      formdata: [
        { key: 'name', value: 'QA', type: 'text' },
        { key: 'frontId', type: 'file', src: '' },
      ],
    },
  );
});

test('parses CLI arguments', () => {
  const options = parseArguments([
    '--collection',
    'docs/_Postman/collections/RENTALMANAGEMENT-KCPM API',
    '--out-collection',
    'docs/_Postman/api.json',
  ]);

  assert.equal(
    options.collectionDirectory,
    path.resolve('docs/_Postman/collections/RENTALMANAGEMENT-KCPM API'),
  );
  assert.equal(
    options.outputCollection,
    path.resolve('docs/_Postman/api.json'),
  );
  assert.throws(() => parseArguments(['--environment']), /Unknown or incomplete/);
});

test('exports an importable Postman v2.1 collection and environment', async (context) => {
  const fixture = createFixture();
  context.after(() =>
    fs.rmSync(fixture.temporaryDirectory, { recursive: true }),
  );

  const summary = await exportPostmanCollection({
    collectionDirectory: fixture.collectionDirectory,
    environmentFile: fixture.environmentFile,
    outputCollection: fixture.outputCollection,
    outputEnvironment: fixture.outputEnvironment,
  });

  assert.equal(summary.folderCount, 1);
  assert.equal(summary.requestCount, 2);
  assert.equal(summary.environmentFile, fixture.outputEnvironment);
  assert.ok(fs.statSync(fixture.outputCollection).size > 1_000);

  const collection = JSON.parse(
    fs.readFileSync(fixture.outputCollection, 'utf8'),
  );
  const environment = JSON.parse(
    fs.readFileSync(fixture.outputEnvironment, 'utf8'),
  );

  assert.equal(
    collection.info.schema,
    'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  );
  assert.equal(collection.info.name, 'collection');
  assert.equal(collection.event[0].listen, 'prerequest');
  assert.match(collection.event[0].script.exec.join('\n'), /startedAt/);
  assert.equal(collection.item.length, 1);

  const folder = collection.item[0];
  assert.equal(folder.name, '01. Auth');
  assert.equal(folder.description, 'Authentication requests');
  assert.deepEqual(
    folder.item.map((item) => item.name),
    ['Upload KYC', 'Login'],
  );

  const upload = findRequest(collection.item, 'Upload KYC');
  assert.equal(upload.request.method, 'POST');
  assert.deepEqual(upload.request.auth, { type: 'noauth' });
  assert.equal(upload.request.body.mode, 'formdata');
  assert.deepEqual(upload.request.body.formdata, [
    {
      key: 'idNumber',
      value: '079200001234',
      type: 'text',
      description: 'Identity number',
    },
    {
      key: 'frontId',
      type: 'file',
      src: '',
      description: 'Front side',
    },
  ]);

  const login = findRequest(collection.item, 'Login');
  assert.equal(login.request.method, 'POST');
  assert.deepEqual(login.request.auth, {
    type: 'bearer',
    bearer: [{ key: 'token', value: '{{tenantToken}}', type: 'string' }],
  });
  assert.deepEqual(login.request.header, [
    { key: 'Accept', value: 'application/json', type: 'text' },
  ]);
  assert.equal(login.request.body.mode, 'raw');
  assert.match(login.request.body.raw, /\{\{tenantEmail\}\}/);
  assert.equal(login.event[0].listen, 'test');
  assert.match(login.event[0].script.exec.join('\n'), /pm\.test/);
  assert.ok(login.request.url.raw.startsWith('{{baseUrl}}/api/v1/auth/login?'));
  assert.deepEqual(login.request.url.host, ['{{baseUrl}}']);
  assert.deepEqual(login.request.url.path, ['api', 'v1', 'auth', 'login']);
  assert.match(login.request.url.raw, /lang=vi/);
  assert.match(login.request.url.raw, /remember=true/);
  assert.deepEqual(login.request.url.query, [
    { key: 'lang', value: 'vi' },
    {
      key: 'remember',
      value: 'true',
      description: 'Remember this session',
    },
  ]);

  assert.equal(environment.name, 'RENTALMANAGEMENT-LOCAL');
  assert.equal(environment._postman_variable_scope, 'environment');
  assert.deepEqual(
    environment.values.map((value) => [value.key, value.value]),
    [
      ['baseUrl', 'http://localhost:3000'],
      ['tenantToken', ''],
    ],
  );
});

test('rejects missing or empty collection folders', async (context) => {
  const temporaryDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), 'rental-postman-invalid-'),
  );
  context.after(() => fs.rmSync(temporaryDirectory, { recursive: true }));

  await assert.rejects(
    exportPostmanCollection({
      collectionDirectory: path.join(temporaryDirectory, 'missing'),
      environmentFile: path.join(temporaryDirectory, 'missing.yaml'),
      outputCollection: path.join(temporaryDirectory, 'missing.json'),
      outputEnvironment: path.join(temporaryDirectory, 'missing-env.json'),
    }),
    /Collection directory does not exist/,
  );

  const emptyDirectory = path.join(temporaryDirectory, 'empty');
  fs.mkdirSync(path.join(emptyDirectory, '.resources'), { recursive: true });

  await assert.rejects(
    exportPostmanCollection({
      collectionDirectory: emptyDirectory,
      environmentFile: path.join(temporaryDirectory, 'missing.yaml'),
      outputCollection: path.join(temporaryDirectory, 'empty.json'),
      outputEnvironment: path.join(temporaryDirectory, 'empty-env.json'),
    }),
    /No \.request\.yaml files found/,
  );
});

