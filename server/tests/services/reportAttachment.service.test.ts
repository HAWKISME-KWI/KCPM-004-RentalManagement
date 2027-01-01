import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  reportAttachmentFindUnique: vi.fn(),
  userFindUnique: vi.fn(),
  isPrivateRef: vi.fn(),
  getPrivateImageUrl: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    reportAttachment: {
      findUnique: mocks.reportAttachmentFindUnique,
    },
    user: {
      findUnique: mocks.userFindUnique,
    },
  },
}));

vi.mock('../../src/config/env', () => ({
  env: {
    JWT_SECRET: 'test-secret-for-report-attachment',
  },
}));

vi.mock('../../src/services/storage.service', () => ({
  storageService: {
    isPrivateRef: mocks.isPrivateRef,
    getPrivateImageUrl: mocks.getPrivateImageUrl,
  },
}));

import {
  mintReportAttachmentUrl,
  loadReportAttachment,
  REPORT_ATTACHMENT_PATH,
} from '../../src/services/reportAttachment.service';

import { AppError } from '../../src/utils/AppError';

const ATTACHMENT_ID = 'attachment-001';
const REPORTER_ID = 'reporter-001';
const ADMIN_ID = 'admin-001';
const OTHER_USER_ID = 'other-user-001';

const PRIVATE_REF = 'private/report-evidence/image-001';

const CLOUDINARY_URL =
  'https://res.cloudinary.com/demo/image/upload/evidence.jpg';

const makeAttachment = (
  fileRef = PRIVATE_REF,
  reporterId = REPORTER_ID,
) => ({
  fileRef,
  report: { reporterId },
});

const makeUser = (
  role = 'USER',
  isActive = true,
) => ({
  role,
  isActive,
});

const tokenOf = (
  viewerId = REPORTER_ID,
  role = 'USER',
) => {
  const url = mintReportAttachmentUrl(ATTACHMENT_ID, {
    id: viewerId,
    role,
  });

  return new URL(url, 'http://localhost').searchParams.get('token')!;
};

const expectAppError = async (
  promise: Promise<unknown>,
  statusCode: number,
  code: string,
) => {
  try {
    await promise;
    throw new Error('Expected promise to reject');
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({
      statusCode,
      code,
    });
  }
};

const stubFetch = (
  options: {
    ok?: boolean;
    bytes?: Uint8Array;
    contentType?: string;
  } = {},
) => {
  const {
    ok = true,
    bytes = new Uint8Array([1, 2, 3, 4]),
    contentType = 'image/jpeg',
  } = options;

  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    headers: new Headers(
      contentType
        ? { 'content-type': contentType }
        : {},
    ),
    arrayBuffer: async () =>
      bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
      ),
  });

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.isPrivateRef.mockReturnValue(true);

  mocks.getPrivateImageUrl.mockReturnValue(
    'https://res.cloudinary.com/demo/private-signed-image',
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('reportAttachmentService - token', () => {
  it('tạo URL attachment chứa HMAC token ngắn hạn', () => {
    const url = mintReportAttachmentUrl(ATTACHMENT_ID, {
      id: REPORTER_ID,
      role: 'USER',
    });

    expect(url).toContain(
      `${REPORT_ATTACHMENT_PATH}/${ATTACHMENT_ID}?token=`,
    );

    const token = new URL(
      url,
      'http://localhost',
    ).searchParams.get('token');

    expect(token).toBeTruthy();
    expect(token!.split('.')).toHaveLength(2);
  });

  it('chấp nhận token hợp lệ của reporter và tải attachment', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    const fetchMock = stubFetch();

    const result = await loadReportAttachment(
      ATTACHMENT_ID,
      tokenOf(REPORTER_ID, 'USER'),
    );

    expect(result.buffer).toEqual(
      Buffer.from([1, 2, 3, 4]),
    );

    expect(result.contentType).toBe('image/jpeg');

    expect(
      mocks.reportAttachmentFindUnique,
    ).toHaveBeenCalledWith({
      where: { id: ATTACHMENT_ID },
      select: {
        fileRef: true,
        report: {
          select: { reporterId: true },
        },
      },
    });

    expect(mocks.userFindUnique).toHaveBeenCalledWith({
      where: { id: REPORTER_ID },
      select: {
        role: true,
        isActive: true,
      },
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('từ chối token bị thiếu hoặc sai định dạng', async () => {
    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, undefined),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, 'invalid-token'),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, '.signature'),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(
      mocks.reportAttachmentFindUnique,
    ).not.toHaveBeenCalled();
  });

  it('từ chối token sai chữ ký HMAC', async () => {
    const token = tokenOf();
    const [payload, signature] = token.split('.');

    const tamperedToken = `${payload}.${signature === 'xx' ? 'yy' : 'xx'}`;

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tamperedToken),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(
      mocks.reportAttachmentFindUnique,
    ).not.toHaveBeenCalled();
  });

  it('từ chối token được cấp cho attachment khác', async () => {
    const url = mintReportAttachmentUrl(
      'another-attachment',
      {
        id: REPORTER_ID,
        role: 'USER',
      },
    );

    const token = new URL(
      url,
      'http://localhost',
    ).searchParams.get('token')!;

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, token),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(
      mocks.reportAttachmentFindUnique,
    ).not.toHaveBeenCalled();
  });

  it('từ chối token đã hết hạn', async () => {
    vi.useFakeTimers();

    vi.setSystemTime(
      new Date('2026-01-01T00:00:00.000Z'),
    );

    const token = tokenOf();

    vi.setSystemTime(
      new Date('2026-01-01T00:11:00.000Z'),
    );

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, token),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(
      mocks.reportAttachmentFindUnique,
    ).not.toHaveBeenCalled();
  });
});

describe('reportAttachmentService - resource', () => {
  it('trả 404 khi attachment không tồn tại', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(null);

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(
      mocks.userFindUnique,
    ).not.toHaveBeenCalled();
  });
});

describe('reportAttachmentService - authorization', () => {
  it('cho phép ADMIN đang hoạt động xem attachment', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF, OTHER_USER_ID),
    );

    mocks.userFindUnique.mockResolvedValue(
      makeUser('ADMIN', true),
    );

    const fetchMock = stubFetch();

    const result = await loadReportAttachment(
      ATTACHMENT_ID,
      tokenOf(ADMIN_ID, 'ADMIN'),
    );

    expect(result.buffer).toEqual(
      Buffer.from([1, 2, 3, 4]),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('từ chối người không phải reporter hoặc ADMIN', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF, REPORTER_ID),
    );

    mocks.userFindUnique.mockResolvedValue(
      makeUser('USER', true),
    );

    const fetchMock = stubFetch();

    await expectAppError(
      loadReportAttachment(
        ATTACHMENT_ID,
        tokenOf(OTHER_USER_ID, 'USER'),
      ),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối reporter đã bị vô hiệu hóa', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(
      makeUser('USER', false),
    );

    const fetchMock = stubFetch();

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối ADMIN đã bị vô hiệu hóa', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF, OTHER_USER_ID),
    );

    mocks.userFindUnique.mockResolvedValue(
      makeUser('ADMIN', false),
    );

    const fetchMock = stubFetch();

    await expectAppError(
      loadReportAttachment(
        ATTACHMENT_ID,
        tokenOf(ADMIN_ID, 'ADMIN'),
      ),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối khi viewer không còn tồn tại', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(null);

    const fetchMock = stubFetch();

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('reportAttachmentService - storage', () => {
  it('đọc private asset qua signed URL phía server', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    mocks.isPrivateRef.mockReturnValue(true);

    const fetchMock = stubFetch();

    const result = await loadReportAttachment(
      ATTACHMENT_ID,
      tokenOf(),
    );

    expect(mocks.getPrivateImageUrl).toHaveBeenCalledWith(
      PRIVATE_REF,
      600,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    expect(result.contentType).toBe('image/jpeg');
  });

  it('cho phép URL Cloudinary HTTPS nằm trong allowlist', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(CLOUDINARY_URL),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await loadReportAttachment(
      ATTACHMENT_ID,
      tokenOf(),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      CLOUDINARY_URL,
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('từ chối URL không sử dụng HTTPS', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(
        'http://res.cloudinary.com/demo/image.jpg',
      ),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối URL từ host không nằm trong allowlist', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment('https://example.com/evidence.jpg'),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('trả 404 khi URL legacy không hợp lệ', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment('not-a-valid-url'),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('trả 404 khi fileRef rỗng', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(''),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      404,
      'ATTACHMENT_NOT_FOUND',
    );
  });

  it('trả 502 khi fetch asset thất bại', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(
        new Error('Network error'),
      ),
    );

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      502,
      'ATTACHMENT_FETCH_FAILED',
    );
  });

  it('trả 502 khi Cloudinary trả response không thành công', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({ ok: false });

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      502,
      'ATTACHMENT_FETCH_FAILED',
    );
  });

  it('trả 502 khi asset rỗng', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({
      bytes: new Uint8Array([]),
    });

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      502,
      'ATTACHMENT_INVALID_ASSET',
    );
  });

  it('trả 502 khi asset vượt quá 8 MB', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({
      bytes: new Uint8Array(8 * 1024 * 1024 + 1),
    });

    await expectAppError(
      loadReportAttachment(ATTACHMENT_ID, tokenOf()),
      502,
      'ATTACHMENT_INVALID_ASSET',
    );
  });

  it('dùng application/octet-stream khi response không có content-type', async () => {
    mocks.reportAttachmentFindUnique.mockResolvedValue(
      makeAttachment(),
    );

    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({
      contentType: '',
    });

    const result = await loadReportAttachment(
      ATTACHMENT_ID,
      tokenOf(),
    );

    expect(result.contentType).toBe(
      'application/octet-stream',
    );
  });
});
