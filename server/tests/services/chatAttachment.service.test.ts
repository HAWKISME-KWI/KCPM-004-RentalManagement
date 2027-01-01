import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  loadChatAttachment,
  mintChatAttachmentUrl,
} from '../../src/services/chatAttachment.service';

const mocks = vi.hoisted(() => ({
  messageFindUnique: vi.fn(),
  memberFindUnique: vi.fn(),
  userFindUnique: vi.fn(),
  getPrivateImageUrl: vi.fn(),
  isPrivateRef: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    message: {
      findUnique: mocks.messageFindUnique,
    },
    conversationMember: {
      findUnique: mocks.memberFindUnique,
    },
    user: {
      findUnique: mocks.userFindUnique,
    },
  },
}));

vi.mock('../../src/config/env', () => ({
  env: {
    JWT_SECRET: 'test-secret-for-chat-attachments-32-chars',
  },
}));

vi.mock('../../src/services/storage.service', () => ({
  storageService: {
    getPrivateImageUrl: mocks.getPrivateImageUrl,
    isPrivateRef: mocks.isPrivateRef,
  },
}));

const MESSAGE_ID = 'message-1';
const VIEWER_ID = 'tenant-1';
const PRIVATE_REF = 'rental-management/chat/message-1';
const PRIVATE_IMAGE_URL =
  'https://res.cloudinary.com/demo/image/authenticated/s--sig--/message-1.jpg';

const tokenOf = (url: string) =>
  new URL(url, 'http://localhost').searchParams.get('token') ?? '';

const validMessage = {
  attachmentRef: PRIVATE_REF,
  conversationId: 'conversation-1',
};

const stubFetch = (
  options?: {
    ok?: boolean;
    bytes?: Uint8Array;
    contentType?: string | null;
  },
) => {
  const bytes = options?.bytes ?? new Uint8Array([1, 2, 3]);

  const fetchMock = vi.fn().mockResolvedValue({
    ok: options?.ok ?? true,
    headers: new Headers(
      options?.contentType === null
        ? {}
        : { 'content-type': options?.contentType ?? 'image/jpeg' },
    ),
    arrayBuffer: async () => bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ),
  });

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

const createValidToken = () =>
  tokenOf(mintChatAttachmentUrl(MESSAGE_ID, VIEWER_ID));

const setupAuthorizedViewer = () => {
  mocks.messageFindUnique.mockResolvedValue(validMessage);
  mocks.memberFindUnique.mockResolvedValue({ userId: VIEWER_ID });
  mocks.userFindUnique.mockResolvedValue({ isActive: true });
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.isPrivateRef.mockImplementation(
    (ref: string) => Boolean(ref) && !ref.includes('://'),
  );

  mocks.getPrivateImageUrl.mockReturnValue(PRIVATE_IMAGE_URL);
});

describe('chatAttachmentService - token', () => {
  it('tạo URL attachment chứa HMAC token ngắn hạn', () => {
    const url = mintChatAttachmentUrl(MESSAGE_ID, VIEWER_ID);

    expect(url).toMatch(
      /^\/api\/v1\/chat-attachments\/message-1\?token=/,
    );

    expect(url).not.toContain(PRIVATE_REF);
    expect(url).not.toContain('res.cloudinary.com');

    expect(tokenOf(url)).not.toBe('');
  });

  it('chấp nhận token hợp lệ được cấp cho đúng message', async () => {
    setupAuthorizedViewer();
    stubFetch();

    const token = createValidToken();

    try {
      const result = await loadChatAttachment(MESSAGE_ID, token);

      expect(result.contentType).toBe('image/jpeg');
      expect(Array.from(result.buffer)).toEqual([1, 2, 3]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('từ chối token bị thiếu hoặc sai định dạng', async () => {
    const invalidTokens = [undefined, '', 'invalid-token', 'payload.'];

    for (const token of invalidTokens) {
      await expect(
        loadChatAttachment(MESSAGE_ID, token),
      ).rejects.toMatchObject({
        statusCode: 403,
        code: 'ATTACHMENT_TOKEN_INVALID',
      });
    }

    expect(mocks.messageFindUnique).not.toHaveBeenCalled();
  });

  it('từ chối token sai chữ ký HMAC', async () => {
    const token = createValidToken();
    const invalidToken = `${token.slice(0, -2)}xx`;

    await expect(
      loadChatAttachment(MESSAGE_ID, invalidToken),
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'ATTACHMENT_TOKEN_INVALID',
    });

    expect(mocks.messageFindUnique).not.toHaveBeenCalled();
  });

  it('từ chối token được cấp cho message khác', async () => {
    const token = createValidToken();

    await expect(
      loadChatAttachment('message-2', token),
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'ATTACHMENT_TOKEN_INVALID',
    });

    expect(mocks.messageFindUnique).not.toHaveBeenCalled();
  });

  it('từ chối token đã hết hạn', async () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

      const token = createValidToken();

      vi.setSystemTime(new Date('2026-01-01T00:11:00Z'));

      await expect(
        loadChatAttachment(MESSAGE_ID, token),
      ).rejects.toMatchObject({
        statusCode: 403,
        code: 'ATTACHMENT_TOKEN_INVALID',
      });

      expect(mocks.messageFindUnique).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('chatAttachmentService - resource', () => {
  it('trả 404 khi message không tồn tại', async () => {
    mocks.messageFindUnique.mockResolvedValue(null);

    await expect(
      loadChatAttachment(MESSAGE_ID, createValidToken()),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: 'ATTACHMENT_NOT_FOUND',
    });

    expect(mocks.memberFindUnique).not.toHaveBeenCalled();
  });

  it('trả 404 khi message không có attachment', async () => {
    mocks.messageFindUnique.mockResolvedValue({
      attachmentRef: null,
      conversationId: 'conversation-1',
    });

    await expect(
      loadChatAttachment(MESSAGE_ID, createValidToken()),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: 'ATTACHMENT_NOT_FOUND',
    });

    expect(mocks.memberFindUnique).not.toHaveBeenCalled();
  });
});

describe('chatAttachmentService - authorization', () => {
  it('từ chối viewer không còn là thành viên conversation', async () => {
    mocks.messageFindUnique.mockResolvedValue(validMessage);
    mocks.memberFindUnique.mockResolvedValue(null);
    mocks.userFindUnique.mockResolvedValue({ isActive: true });

    await expect(
      loadChatAttachment(MESSAGE_ID, createValidToken()),
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'ATTACHMENT_FORBIDDEN',
    });

    expect(mocks.getPrivateImageUrl).not.toHaveBeenCalled();
  });

  it('từ chối viewer đã bị vô hiệu hóa', async () => {
    mocks.messageFindUnique.mockResolvedValue(validMessage);
    mocks.memberFindUnique.mockResolvedValue({ userId: VIEWER_ID });
    mocks.userFindUnique.mockResolvedValue({ isActive: false });

    await expect(
      loadChatAttachment(MESSAGE_ID, createValidToken()),
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'ATTACHMENT_FORBIDDEN',
    });

    expect(mocks.getPrivateImageUrl).not.toHaveBeenCalled();
  });

  it('từ chối khi viewer không còn tồn tại', async () => {
    mocks.messageFindUnique.mockResolvedValue(validMessage);
    mocks.memberFindUnique.mockResolvedValue({ userId: VIEWER_ID });
    mocks.userFindUnique.mockResolvedValue(null);

    await expect(
      loadChatAttachment(MESSAGE_ID, createValidToken()),
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'ATTACHMENT_FORBIDDEN',
    });
  });
});

describe('chatAttachmentService - storage', () => {
  it('đọc private asset qua signed URL phía server', async () => {
    setupAuthorizedViewer();
    const fetchMock = stubFetch();

    try {
      const result = await loadChatAttachment(
        MESSAGE_ID,
        createValidToken(),
      );

      expect(result.contentType).toBe('image/jpeg');
      expect(Array.from(result.buffer)).toEqual([1, 2, 3]);

      expect(mocks.getPrivateImageUrl).toHaveBeenCalledWith(
        PRIVATE_REF,
        600,
      );

      expect(fetchMock).toHaveBeenCalledWith(
        PRIVATE_IMAGE_URL,
        expect.objectContaining({
          signal: expect.anything(),
        }),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('từ chối URL không sử dụng HTTPS', async () => {
    setupAuthorizedViewer();

    mocks.isPrivateRef.mockReturnValue(false);
    mocks.messageFindUnique.mockResolvedValue({
      ...validMessage,
      attachmentRef: 'http://res.cloudinary.com/demo/image.jpg',
    });

    const fetchMock = stubFetch();

    await expect(
      loadChatAttachment(MESSAGE_ID, createValidToken()),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: 'ATTACHMENT_NOT_FOUND',
    });

    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('từ chối URL từ host không nằm trong allowlist', async () => {
    setupAuthorizedViewer();

    mocks.isPrivateRef.mockReturnValue(false);
    mocks.messageFindUnique.mockResolvedValue({
      ...validMessage,
      attachmentRef: 'https://evil.example.com/image.jpg',
    });

    const fetchMock = stubFetch();

    try {
      await expect(
        loadChatAttachment(MESSAGE_ID, createValidToken()),
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'ATTACHMENT_NOT_FOUND',
      });

      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('trả 502 khi fetch asset thất bại', async () => {
    setupAuthorizedViewer();

    const fetchMock = vi.fn().mockRejectedValue(new Error('Network error'));
    vi.stubGlobal('fetch', fetchMock);

    try {
      await expect(
        loadChatAttachment(MESSAGE_ID, createValidToken()),
      ).rejects.toMatchObject({
        statusCode: 502,
        code: 'ATTACHMENT_FETCH_FAILED',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('trả 502 khi Cloudinary trả response không thành công', async () => {
    setupAuthorizedViewer();
    stubFetch({ ok: false });

    try {
      await expect(
        loadChatAttachment(MESSAGE_ID, createValidToken()),
      ).rejects.toMatchObject({
        statusCode: 502,
        code: 'ATTACHMENT_FETCH_FAILED',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('trả 502 khi asset rỗng', async () => {
    setupAuthorizedViewer();
    stubFetch({ bytes: new Uint8Array([]) });

    try {
      await expect(
        loadChatAttachment(MESSAGE_ID, createValidToken()),
      ).rejects.toMatchObject({
        statusCode: 502,
        code: 'ATTACHMENT_INVALID_ASSET',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('trả 502 khi asset vượt quá 8 MB', async () => {
    setupAuthorizedViewer();

    const oversizedBytes = new Uint8Array(8 * 1024 * 1024 + 1);
    stubFetch({ bytes: oversizedBytes });

    try {
      await expect(
        loadChatAttachment(MESSAGE_ID, createValidToken()),
      ).rejects.toMatchObject({
        statusCode: 502,
        code: 'ATTACHMENT_INVALID_ASSET',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('dùng application/octet-stream khi response không có content-type', async () => {
    setupAuthorizedViewer();
    stubFetch({ contentType: null });

    try {
      const result = await loadChatAttachment(
        MESSAGE_ID,
        createValidToken(),
      );

      expect(result.contentType).toBe('application/octet-stream');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
