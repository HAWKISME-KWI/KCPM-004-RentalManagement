import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  attachmentFindUnique: vi.fn(),
  userFindUnique: vi.fn(),
  isPrivateRef: vi.fn(),
  getPrivateImageUrl: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    contractTerminationAttachment: {
      findUnique: mocks.attachmentFindUnique,
    },
    user: {
      findUnique: mocks.userFindUnique,
    },
  },
}));

vi.mock('../../src/config/env', () => ({
  env: {
    JWT_SECRET: 'test-secret-for-contract-termination',
  },
}));

vi.mock('../../src/services/storage.service', () => ({
  storageService: {
    isPrivateRef: mocks.isPrivateRef,
    getPrivateImageUrl: mocks.getPrivateImageUrl,
  },
}));

import {
  mintContractTerminationAttachmentUrl,
  loadContractTerminationAttachment,
  CONTRACT_TERMINATION_ATTACHMENT_PATH,
} from '../../src/services/contractTerminationAttachment.service';
import { AppError } from '../../src/utils/AppError';

const ATTACHMENT_ID = 'termination-attachment-001';
const REQUESTER_ID = 'requester-001';
const TENANT_ID = 'tenant-001';
const LANDLORD_ID = 'landlord-001';
const ADMIN_ID = 'admin-001';
const OUTSIDER_ID = 'outsider-001';

const PRIVATE_REF = 'private/termination/evidence-001';
const CLOUDINARY_URL =
  'https://res.cloudinary.com/demo/image/upload/termination.jpg';

const makeAttachment = (
  fileRef = PRIVATE_REF,
  overrides: {
    requestedById?: string;
    tenantId?: string;
    landlordId?: string;
  } = {},
) => ({
  fileRef,
  request: {
    requestedById: overrides.requestedById ?? REQUESTER_ID,
    contract: {
      tenantId: overrides.tenantId ?? TENANT_ID,
      room: {
        property: {
          landlordId: overrides.landlordId ?? LANDLORD_ID,
        },
      },
    },
  },
});

const makeUser = (role = 'USER', isActive = true) => ({
  role,
  isActive,
});

const tokenOf = (viewerId = REQUESTER_ID, role = 'USER') => {
  const url = mintContractTerminationAttachmentUrl(ATTACHMENT_ID, {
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
    expect(error).toMatchObject({ statusCode, code });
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
      contentType ? { 'content-type': contentType } : {},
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

describe('contractTerminationAttachmentService - token', () => {
  it('tạo URL attachment chứa HMAC token ngắn hạn', () => {
    const url = mintContractTerminationAttachmentUrl(
      ATTACHMENT_ID,
      { id: REQUESTER_ID, role: 'USER' },
    );

    expect(url).toContain(
      `${CONTRACT_TERMINATION_ATTACHMENT_PATH}/${ATTACHMENT_ID}?token=`,
    );

    const token = new URL(url, 'http://localhost')
      .searchParams.get('token');

    expect(token).toBeTruthy();
    expect(token!.split('.')).toHaveLength(2);
  });

  it('chấp nhận token hợp lệ của requester và tải attachment', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser());

    const fetchMock = stubFetch();

    const result = await loadContractTerminationAttachment(
      ATTACHMENT_ID,
      tokenOf(REQUESTER_ID),
    );

    expect(result.buffer).toEqual(Buffer.from([1, 2, 3, 4]));
    expect(result.contentType).toBe('image/jpeg');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('từ chối token bị thiếu hoặc sai định dạng', async () => {
    await expectAppError(
      loadContractTerminationAttachment(ATTACHMENT_ID, undefined),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    await expectAppError(
      loadContractTerminationAttachment(ATTACHMENT_ID, 'invalid-token'),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(mocks.attachmentFindUnique).not.toHaveBeenCalled();
  });

  it('từ chối token sai chữ ký HMAC', async () => {
    const token = tokenOf();
    const [payload, signature] = token.split('.');
    const tamperedToken = `${payload}.${signature === 'xx' ? 'yy' : 'xx'}`;

    await expectAppError(
      loadContractTerminationAttachment(ATTACHMENT_ID, tamperedToken),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(mocks.attachmentFindUnique).not.toHaveBeenCalled();
  });

  it('từ chối token được cấp cho attachment khác', async () => {
    const url = mintContractTerminationAttachmentUrl(
      'another-attachment',
      { id: REQUESTER_ID, role: 'USER' },
    );

    const token = new URL(url, 'http://localhost')
      .searchParams.get('token')!;

    await expectAppError(
      loadContractTerminationAttachment(ATTACHMENT_ID, token),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(mocks.attachmentFindUnique).not.toHaveBeenCalled();
  });

  it('từ chối token đã hết hạn', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));

    const token = tokenOf();

    vi.setSystemTime(new Date('2026-01-01T00:11:00.000Z'));

    await expectAppError(
      loadContractTerminationAttachment(ATTACHMENT_ID, token),
      403,
      'ATTACHMENT_TOKEN_INVALID',
    );

    expect(mocks.attachmentFindUnique).not.toHaveBeenCalled();
  });
});

describe('contractTerminationAttachmentService - resource', () => {
  it('trả 404 khi attachment không tồn tại', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(null);

    await expectAppError(
      loadContractTerminationAttachment(ATTACHMENT_ID, tokenOf()),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(mocks.userFindUnique).not.toHaveBeenCalled();
  });
});

describe('contractTerminationAttachmentService - authorization', () => {
  it('cho phép ADMIN đang hoạt động xem attachment', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF, {
        requestedById: REQUESTER_ID,
      }),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser('ADMIN', true));

    const fetchMock = stubFetch();

    const result = await loadContractTerminationAttachment(
      ATTACHMENT_ID,
      tokenOf(ADMIN_ID, 'ADMIN'),
    );

    expect(result.buffer).toEqual(Buffer.from([1, 2, 3, 4]));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('cho phép người gửi yêu cầu chấm dứt hợp đồng xem attachment', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF, {
        requestedById: REQUESTER_ID,
      }),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser('USER', true));

    const fetchMock = stubFetch();

    await loadContractTerminationAttachment(
      ATTACHMENT_ID,
      tokenOf(REQUESTER_ID),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('cho phép tenant thuộc hợp đồng xem attachment', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF, {
        requestedById: REQUESTER_ID,
        tenantId: TENANT_ID,
      }),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser('TENANT', true));

    const fetchMock = stubFetch();

    await loadContractTerminationAttachment(
      ATTACHMENT_ID,
      tokenOf(TENANT_ID, 'TENANT'),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('cho phép landlord sở hữu property xem attachment', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment(PRIVATE_REF, {
        requestedById: REQUESTER_ID,
        landlordId: LANDLORD_ID,
      }),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser('LANDLORD', true));

    const fetchMock = stubFetch();

    await loadContractTerminationAttachment(
      ATTACHMENT_ID,
      tokenOf(LANDLORD_ID, 'LANDLORD'),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('từ chối người ngoài các quan hệ hợp đồng', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser('USER', true));

    const fetchMock = stubFetch();

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(OUTSIDER_ID),
      ),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối requester đã bị vô hiệu hóa', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser('USER', false));

    const fetchMock = stubFetch();

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(REQUESTER_ID),
      ),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối ADMIN đã bị vô hiệu hóa', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser('ADMIN', false));

    const fetchMock = stubFetch();

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(ADMIN_ID, 'ADMIN'),
      ),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối khi viewer không còn tồn tại', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(null);

    const fetchMock = stubFetch();

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(REQUESTER_ID),
      ),
      403,
      'ATTACHMENT_FORBIDDEN',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('contractTerminationAttachmentService - storage', () => {
  it('đọc private asset qua signed URL phía server', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser());
    mocks.isPrivateRef.mockReturnValue(true);

    const fetchMock = stubFetch();

    const result = await loadContractTerminationAttachment(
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
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment(CLOUDINARY_URL),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser());
    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await loadContractTerminationAttachment(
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
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment('http://res.cloudinary.com/demo/image.jpg'),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser());
    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(),
      ),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('từ chối URL từ host không nằm trong allowlist', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment('https://example.com/evidence.jpg'),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser());
    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(),
      ),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('trả 404 khi URL legacy không hợp lệ', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(
      makeAttachment('not-a-valid-url'),
    );
    mocks.userFindUnique.mockResolvedValue(makeUser());
    mocks.isPrivateRef.mockReturnValue(false);

    const fetchMock = stubFetch();

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(),
      ),
      404,
      'ATTACHMENT_NOT_FOUND',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('trả 502 khi fetch asset thất bại', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser());

    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Network error')),
    );

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(),
      ),
      502,
      'ATTACHMENT_FETCH_FAILED',
    );
  });

  it('trả 502 khi Cloudinary trả response không thành công', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({ ok: false });

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(),
      ),
      502,
      'ATTACHMENT_FETCH_FAILED',
    );
  });

  it('trả 502 khi asset rỗng', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({ bytes: new Uint8Array([]) });

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(),
      ),
      502,
      'ATTACHMENT_INVALID_ASSET',
    );
  });

  it('trả 502 khi asset vượt quá 8 MB', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({
      bytes: new Uint8Array(8 * 1024 * 1024 + 1),
    });

    await expectAppError(
      loadContractTerminationAttachment(
        ATTACHMENT_ID,
        tokenOf(),
      ),
      502,
      'ATTACHMENT_INVALID_ASSET',
    );
  });

  it('dùng application/octet-stream khi response không có content-type', async () => {
    mocks.attachmentFindUnique.mockResolvedValue(makeAttachment());
    mocks.userFindUnique.mockResolvedValue(makeUser());

    stubFetch({ contentType: '' });

    const result = await loadContractTerminationAttachment(
      ATTACHMENT_ID,
      tokenOf(),
    );

    expect(result.contentType).toBe('application/octet-stream');
  });
});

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
