/**
 * Convert the Postman Collection Format v3 YAML workspace in docs/_Postman
 * into a single-file Postman Collection v2.1 JSON + environment JSON.
 *
 * Why: Postman and the Postman VS Code extension render imported v2.1 JSON as
 * normal requests. Opening an individual Collection Format v3 `.request.yaml`
 * file only shows raw YAML, which is what happens when the collection is not
 * opened through a Postman v3-aware workspace.
 *
 * Usage (from the repo root):
 *   npm run postman:export
 *   node scripts/export-postman-json.mjs --out-collection docs/_Postman/API.json
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'js-yaml';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_COLLECTION_DIR = path.resolve(
  SCRIPT_DIR,
  '../docs/_Postman/collections/RENTALMANAGEMENT-KCPM API',
);
const DEFAULT_ENVIRONMENT_FILE = path.resolve(
  SCRIPT_DIR,
  '../docs/_Postman/environments/RENTALMANAGEMENT-LOCAL.environment.yaml',
);
const DEFAULT_OUTPUT_COLLECTION = path.resolve(
  SCRIPT_DIR,
  '../docs/_Postman/RENTALMANAGEMENT-KCPM.postman_collection.json',
);
const DEFAULT_OUTPUT_ENVIRONMENT = path.resolve(
  SCRIPT_DIR,
  '../docs/_Postman/RENTALMANAGEMENT-LOCAL.postman_environment.json',
);
const REQUEST_SUFFIX = '.request.yaml';
const DEFINITION_RELATIVE_PATH = path.join('.resources', 'definition.yaml');
const COLLECTION_SCHEMA =
  'https://schema.getpostman.com/json/collection/v2.1.0/collection.json';
const EXPORTED_USING =
  'RENTALMANAGEMENT-KCPM scripts/export-postman-json.mjs';

function readYaml(file) {
  const content = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const parsed = load(content);

  return parsed && typeof parsed === 'object' ? parsed : {};
}

function readDefinition(directory) {
  const definitionFile = path.join(directory, DEFINITION_RELATIVE_PATH);

  return fs.existsSync(definitionFile) ? readYaml(definitionFile) : {};
}

function listChildDirectories(directory) {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== '.resources')
    .map((entry) => path.join(directory, entry.name));
}

function listRequestFiles(directory) {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter(
      (entry) => entry.isFile() && entry.name.endsWith(REQUEST_SUFFIX),
    )
    .map((entry) => path.join(directory, entry.name));
}

function stableId(value) {
  const hash = crypto.createHash('md5').update(String(value)).digest('hex');

  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-3${hash.slice(
    13,
    16,
  )}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

function toEvents(scripts) {
  const listenByType = {
    'http:beforeRequest': 'prerequest',
    beforeRequest: 'prerequest',
    'http:afterResponse': 'test',
    afterResponse: 'test',
  };

  return (Array.isArray(scripts) ? scripts : []).flatMap((script) => {
    const listen = listenByType[script?.type];

    if (!listen) {
      return [];
    }

    return [
      {
        listen,
        script: {
          type: 'text/javascript',
          exec: String(script.code || '')
            .replace(/\r\n/g, '\n')
            .split('\n'),
        },
      },
    ];
  });
}

function toAuth(auth) {
  if (!auth || !auth.type || auth.type === 'inherit') {
    return undefined;
  }

  if (auth.type === 'noauth') {
    return { type: 'noauth' };
  }

  const credentials = auth.credentials || {};

  if (auth.type === 'bearer') {
    return {
      type: 'bearer',
      bearer: [
        {
          key: 'token',
          value: String(credentials.token || ''),
          type: 'string',
        },
      ],
    };
  }

  if (auth.type === 'basic') {
    return {
      type: 'basic',
      basic: [
        {
          key: 'username',
          value: String(credentials.username || ''),
          type: 'string',
        },
        {
          key: 'password',
          value: String(credentials.password || ''),
          type: 'string',
        },
      ],
    };
  }

  if (auth.type === 'apikey') {
    return {
      type: 'apikey',
      apikey: [
        {
          key: 'key',
          value: String(credentials.key || ''),
          type: 'string',
        },
        {
          key: 'value',
          value: String(credentials.value || ''),
          type: 'string',
        },
        {
          key: 'in',
          value: credentials.in === 'query' ? 'query' : 'header',
          type: 'string',
        },
      ],
    };
  }

  return { type: auth.type };
}

function toHeaders(headers) {
  if (Array.isArray(headers)) {
    return headers
      .filter((header) => header?.key)
      .map((header) => ({
        key: String(header.key),
        value: String(header.value ?? ''),
        type: 'text',
      }));
  }

  return Object.entries(headers || {}).map(([key, value]) => ({
    key,
    value: String(value ?? ''),
    type: 'text',
  }));
}

function toBody(body) {
  if (!body) {
    return undefined;
  }

  if (body.type === 'json') {
    return {
      mode: 'raw',
      raw:
        typeof body.content === 'string'
          ? body.content
          : JSON.stringify(body.content ?? {}, null, 2),
      options: { raw: { language: 'json' } },
    };
  }

  if (body.type === 'raw') {
    return {
      mode: 'raw',
      raw: String(body.content ?? ''),
      options: { raw: { language: 'text' } },
    };
  }

  if (body.type === 'formdata') {
    return {
      mode: 'formdata',
      formdata: (Array.isArray(body.content) ? body.content : []).map(
        (item) => {
          if (item?.type === 'file') {
            return {
              key: String(item.key || ''),
              type: 'file',
              src: Array.isArray(item.src) ? item.src[0] || '' : '',
              ...(item.description
                ? { description: String(item.description) }
                : {}),
            };
          }

          return {
            key: String(item?.key || ''),
            value: String(item?.value ?? ''),
            type: 'text',
            ...(item?.description
              ? { description: String(item.description) }
              : {}),
          };
        },
      ),
    };
  }

  if (body.type === 'urlencoded') {
    return {
      mode: 'urlencoded',
      urlencoded: (Array.isArray(body.content) ? body.content : []).map(
        (item) => ({
          key: String(item?.key || ''),
          value: String(item?.value ?? ''),
          type: 'text',
          ...(item?.description
            ? { description: String(item.description) }
            : {}),
        }),
      ),
    };
  }

  return undefined;
}

function appendQueryParams(url, queryParams) {
  return toUrl(url, queryParams).raw;
}

function encodePreservingVariables(value) {
  return String(value)
    .split(/(\{\{[^{}]+\}\})/g)
    .map((part) =>
      part.startsWith('{{') && part.endsWith('}}')
        ? part
        : encodeURIComponent(part),
    )
    .join('');
}

function decodeQueryComponent(value) {
  try {
    return decodeURIComponent(String(value).replace(/\+/g, ' '));
  } catch {
    return String(value);
  }
}

function splitPath(pathPart) {
  return String(pathPart || '')
    .split('/')
    .filter(Boolean);
}

function parseUrlBase(base) {
  if (!base) {
    return {};
  }

  const protocolMatch = /^([a-z][a-z0-9+.-]*):\/\//i.exec(base);
  const protocol = protocolMatch ? protocolMatch[1].toLowerCase() : undefined;
  let remainder = protocolMatch ? base.slice(protocolMatch[0].length) : base;

  if (!protocol && remainder.startsWith('//')) {
    remainder = remainder.slice(2);
  }

  const variableHost = /^(\{\{[^{}]+\}\})(\/.*)?$/.exec(remainder);

  if (variableHost) {
    return {
      ...(protocol ? { protocol } : {}),
      host: [variableHost[1]],
      path: splitPath(variableHost[2] || ''),
    };
  }

  if (!protocol && remainder.startsWith('/')) {
    return { path: splitPath(remainder) };
  }

  const slashIndex = remainder.indexOf('/');
  const authority =
    slashIndex === -1 ? remainder : remainder.slice(0, slashIndex);
  const pathPart = slashIndex === -1 ? '' : remainder.slice(slashIndex);

  if (!authority) {
    return pathPart ? { path: splitPath(pathPart) } : {};
  }

  let hostPart = authority;
  let port;

  if (authority.startsWith('[')) {
    const closingBracket = authority.indexOf(']');

    if (closingBracket !== -1) {
      hostPart = authority.slice(0, closingBracket + 1);
      const portPart = authority.slice(closingBracket + 1);

      if (/^:\d+$/.test(portPart)) {
        port = portPart.slice(1);
      }
    }
  } else {
    const portSeparator = authority.lastIndexOf(':');

    if (
      portSeparator !== -1 &&
      /^\d+$/.test(authority.slice(portSeparator + 1))
    ) {
      hostPart = authority.slice(0, portSeparator);
      port = authority.slice(portSeparator + 1);
    }
  }

  return {
    ...(protocol ? { protocol } : {}),
    host: hostPart ? hostPart.split('.') : [],
    ...(port ? { port } : {}),
    path: splitPath(pathPart),
  };
}

function toUrl(url, queryParams) {
  const rawUrl = typeof url === 'string' ? url : String(url?.raw || '');
  const hashIndex = rawUrl.indexOf('#');
  const hash = hashIndex === -1 ? '' : rawUrl.slice(hashIndex);
  const withoutHash = hashIndex === -1 ? rawUrl : rawUrl.slice(0, hashIndex);
  const queryIndex = withoutHash.indexOf('?');
  const base = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
  const existingQuery =
    queryIndex === -1 ? '' : withoutHash.slice(queryIndex + 1);
  const params = existingQuery
    .split('&')
    .filter(Boolean)
    .map((pair) => {
      const separatorIndex = pair.indexOf('=');
      const key =
        separatorIndex === -1 ? pair : pair.slice(0, separatorIndex);
      const value =
        separatorIndex === -1 ? '' : pair.slice(separatorIndex + 1);

      return {
        key: decodeQueryComponent(key),
        value: decodeQueryComponent(value),
      };
    });

  for (const param of Array.isArray(queryParams) ? queryParams : []) {
    if (
      param?.key &&
      !params.some((existing) => existing.key === String(param.key))
    ) {
      params.push({
        key: String(param.key),
        value: String(param.value ?? ''),
        description: param.description ? String(param.description) : undefined,
      });
    }
  }

  if (params.length === 0) {
    return { raw: `${base}${hash}`, ...parseUrlBase(base) };
  }

  const queryString = params
    .map(
      (param) =>
        `${encodePreservingVariables(param.key)}=${encodePreservingVariables(
          param.value,
        )}`,
    )
    .join('&');

  return {
    raw: `${base}?${queryString}${hash}`,
    ...parseUrlBase(base),
    query: params.map((param) => ({
      key: param.key,
      value: param.value,
      ...(param.description ? { description: param.description } : {}),
    })),
  };
}

function toRequestItem(file) {
  const request = readYaml(file);
  const name = path.basename(file).slice(0, -REQUEST_SUFFIX.length);
  const auth = toAuth(request.auth);
  const body = toBody(request.body);

  return {
    order: Number(request.order) || 0,
    item: {
      name,
      request: {
        method: String(request.method || 'GET').toUpperCase(),
        header: toHeaders(request.headers),
        url: toUrl(request.url, request.queryParams),
        description: String(request.description || ''),
        ...(body ? { body } : {}),
        ...(auth ? { auth } : {}),
      },
      event: toEvents(request.scripts),
      response: [],
    },
  };
}

function buildFolder(directory) {
  const definition = readDefinition(directory);
  const entries = [
    ...listRequestFiles(directory).map(toRequestItem),
    ...listChildDirectories(directory).map((childDirectory) => ({
      order: Number(readDefinition(childDirectory).order) || 0,
      item: buildFolder(childDirectory),
    })),
  ].sort(
    (left, right) =>
      left.order - right.order ||
      left.item.name.localeCompare(right.item.name),
  );

  return {
    name: path.basename(directory),
    description: String(definition.description || ''),
    item: entries.map((entry) => entry.item),
    event: toEvents(definition.scripts),
  };
}

function buildCollection(collectionDirectory) {
  const definition = readDefinition(collectionDirectory);
  const name = path.basename(collectionDirectory);
  const folders = listChildDirectories(collectionDirectory)
    .map((directory) => ({
      order: Number(readDefinition(directory).order) || 0,
      item: buildFolder(directory),
    }))
    .sort(
      (left, right) =>
        left.order - right.order ||
        left.item.name.localeCompare(right.item.name),
    );

  return {
    info: {
      _postman_id: stableId(name),
      name,
      description: String(definition.description || ''),
      schema: COLLECTION_SCHEMA,
    },
    item: folders.map((folder) => folder.item),
    event: toEvents(definition.scripts),
    variable: [],
  };
}

function buildEnvironment(environmentFile) {
  const definition = readYaml(environmentFile);
  const name =
    definition.name || path.basename(environmentFile).replace(/\.yaml$/i, '');

  return {
    id: stableId(name),
    name,
    values: (Array.isArray(definition.values) ? definition.values : []).map(
      (value) => ({
        key: String(value.key || ''),
        value: String(value.value ?? ''),
        type: value.type || 'default',
        enabled: value.enabled ?? true,
      }),
    ),
    _postman_variable_scope: 'environment',
    _postman_exported_using: EXPORTED_USING,
  };
}

function countRequests(items) {
  return (Array.isArray(items) ? items : []).reduce((total, item) => {
    if (Array.isArray(item?.item)) {
      return total + countRequests(item.item);
    }

    return total + (item?.request ? 1 : 0);
  }, 0);
}

function countFolders(items) {
  return (Array.isArray(items) ? items : []).reduce(
    (total, item) =>
      total +
      (Array.isArray(item?.item)
        ? 1 + countFolders(item.item)
        : 0),
    0,
  );
}

async function exportPostmanCollection({
  collectionDirectory = DEFAULT_COLLECTION_DIR,
  environmentFile = DEFAULT_ENVIRONMENT_FILE,
  outputCollection = DEFAULT_OUTPUT_COLLECTION,
  outputEnvironment = DEFAULT_OUTPUT_ENVIRONMENT,
} = {}) {
  if (
    !fs.existsSync(collectionDirectory) ||
    !fs.statSync(collectionDirectory).isDirectory()
  ) {
    throw new Error(`Collection directory does not exist: ${collectionDirectory}`);
  }

  const collection = buildCollection(collectionDirectory);

  if (countRequests(collection.item) === 0) {
    throw new Error(`No ${REQUEST_SUFFIX} files found in: ${collectionDirectory}`);
  }

  fs.mkdirSync(path.dirname(outputCollection), { recursive: true });
  fs.writeFileSync(
    outputCollection,
    `${JSON.stringify(collection, null, 2)}\n`,
    'utf8',
  );

  let environmentOutput = null;

  if (environmentFile && fs.existsSync(environmentFile)) {
    const environment = buildEnvironment(environmentFile);
    fs.mkdirSync(path.dirname(outputEnvironment), { recursive: true });
    fs.writeFileSync(
      outputEnvironment,
      `${JSON.stringify(environment, null, 2)}\n`,
      'utf8',
    );
    environmentOutput = outputEnvironment;
  }

  const summary = {
    collectionFile: outputCollection,
    environmentFile: environmentOutput,
    folderCount: countFolders(collection.item),
    requestCount: countRequests(collection.item),
  };

  console.log('==============================');
  console.log(`✓ Collection: ${summary.collectionFile}`);
  console.log(
    `✓ Environment: ${summary.environmentFile || '(not exported)'}`,
  );
  console.log(`✓ Folders: ${summary.folderCount}`);
  console.log(`✓ Requests: ${summary.requestCount}`);
  console.log('==============================');

  return summary;
}

function parseArguments(argumentsList) {
  const options = {};

  for (let index = 0; index < argumentsList.length; index += 1) {
    const argument = argumentsList[index];
    const nextArgument = argumentsList[index + 1];

    if (argument === '--collection' && nextArgument) {
      options.collectionDirectory = path.resolve(nextArgument);
      index += 1;
    } else if (argument === '--environment' && nextArgument) {
      options.environmentFile = path.resolve(nextArgument);
      index += 1;
    } else if (argument === '--out-collection' && nextArgument) {
      options.outputCollection = path.resolve(nextArgument);
      index += 1;
    } else if (argument === '--out-environment' && nextArgument) {
      options.outputEnvironment = path.resolve(nextArgument);
      index += 1;
    } else if (argument === '--help' || argument === '-h') {
      options.help = true;
    } else {
      throw new Error(`Unknown or incomplete argument: ${argument}`);
    }
  }

  return options;
}

function printUsage() {
  console.log(`Usage: node scripts/export-postman-json.mjs [options]

Options:
  --collection       <dir>   Collection Format v3 folder
  --environment      <file>  Environment Format YAML file
  --out-collection   <file>  Output Postman v2.1 collection JSON
  --out-environment  <file>  Output Postman v2.1 environment JSON
  -h, --help                 Show this help`);
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    const options = parseArguments(process.argv.slice(2));

    if (options.help) {
      printUsage();
    } else {
      exportPostmanCollection(options).catch((error) => {
        console.error(`✗ ${error.message}`);
        process.exitCode = 1;
      });
    }
  } catch (error) {
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
  }
}

export {
  appendQueryParams,
  buildCollection,
  buildEnvironment,
  buildFolder,
  countFolders,
  countRequests,
  encodePreservingVariables,
  exportPostmanCollection,
  parseArguments,
  stableId,
  toAuth,
  toBody,
  toEvents,
  toHeaders,
  toRequestItem,
  toUrl,
};

