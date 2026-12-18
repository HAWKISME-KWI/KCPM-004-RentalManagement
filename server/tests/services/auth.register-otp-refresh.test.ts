import { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authService } from '../../src/services/auth.service';
import { NO_PASSWORD } from '../../src/utils/email';
import { hashOtp, OTP_HMAC_VERSION, OTP_MAX_ATTEMPTS, OTP_PURPOSE } from '../../src/utils/otp';
import { verifyPasswordSetupGrant } from '../../src/utils/passwordSetupGrant';
import { hashToken } from '../../src/utils/tokens';
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  verifyEmailSchema,
} from '../../src/validations/auth.validation';

const mocks = vi.hoisted(() => {
  const tx = {
    $queryRaw: vi.fn(),
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      update: vi.fn(),
    },
    emailVerificationCode: {
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    refreshToken: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
  };

  return {
    tx,
    transaction: vi.fn(),
    userFindMany: vi.fn(),
    userDeleteMany: vi.fn(),
    userDelete: vi.fn(),
    emailVerificationCodeFindFirst: vi.fn(),
    refreshTokenUpdateMany: vi.fn(),
    sendEmailVerification: vi.fn(),
    checkBlacklist: vi.fn(),
    signShortToken: vi.fn(),
    invalidateUserSockets: vi.fn(),
    invalidateSocketsForRefreshToken: vi.fn(),
  };
});

vi.mock('../../src/config/env', async () => {
  const dotenv = await import('dotenv');
  const path = await import('path');
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  return {
    env: {
      OTP_PEPPER: process.env.OTP_PEPPER || 'dev-otp-pepper-with-at-least-32-characters-long',
      OTP_PEPPER_VERSION: Number(process.env.OTP_PEPPER_VERSION || 1),
      JWT_SECRET: process.env.JWT_SECRET || 'dev-jwt-secret-with-at-least-32-characters-long',
      DB_URL: process.env.DB_URL || 'db_url',
    },
  };
});

vi.mock('../../src/config/db', () => ({
  default: {
    $transaction: mocks.transaction,
    user: {
      findMany: mocks.userFindMany,
      deleteMany: mocks.userDeleteMany,
      delete: mocks.userDelete,
    },
    emailVerificationCode: {
      findFirst: mocks.emailVerificationCodeFindFirst,
    },
    refreshToken: {
      updateMany: mocks.refreshTokenUpdateMany,
    },
  },
}));

vi.mock('../../src/services/mail.service', () => ({
  mailService: {
    sendEmailVerification: mocks.sendEmailVerification,
    sendPasswordReset: vi.fn(),
  },
}));

vi.mock('../../src/services/blacklist.service', () => ({
  blacklistService: {
    checkBlacklist: mocks.checkBlacklist,
  },
}));

vi.mock('../../src/services/audit.service', () => ({
  auditService: {
    record: vi.fn(),
  },
}));

vi.mock('../../src/utils/jwt', () => ({
  signGoogleOAuthState: () => 'signed-state',
  verifyGoogleOAuthState: () => ({ ok: true }),
  signShortToken: mocks.signShortToken,
}));

vi.mock('../../src/socket/sessionInvalidation', () => ({
  invalidateUserSockets: mocks.invalidateUserSockets,
  invalidateSocketsForRefreshToken: mocks.invalidateSocketsForRefreshToken,
}));

const PASSWORD = 'Password123!';
let passwordHash = '';

const makeUser = (overrides: Record<string, unknown> = {}) => ({
  id: 'user-1',
  email: 'tenant@example.com',
  fullName: 'Nguyen Van A',
  phone: '0901234567',
  avatarUrl: null,
  role: 'TENANT',
  isActive: true,
  isEmailVerified: true,
  authVersion: 1,
  passwordHash,
  passwordProvenAt: new Date('2026-01-01T00:00:00Z'),
  passwordProvenVia: 'EMAIL_VERIFICATION',
  passwordSetVia: 'PASSWORD_SETUP',
  banReason: null,
  ...overrides,
});

const futureDate = (ms = 24 * 60 * 60 * 1000) => new Date(Date.now() + ms);
const pastDate = (ms = 60 * 1000) => new Date(Date.now() - ms);

describe('K0H2-2: Auth register, OTP verification & session refresh', () => {
  beforeEach(async () => {
    vi.resetAllMocks();
    passwordHash = await bcrypt.hash(PASSWORD, 4);
    mocks.transaction.mockImplementation(async (cb: (tx: unknown) => unknown) => cb(mocks.tx));
    mocks.checkBlacklist.mockResolvedValue(undefined);
    mocks.sendEmailVerification.mockResolvedValue(undefined);
    mocks.userDeleteMany.mockResolvedValue({ count: 0 });
    mocks.userDelete.mockResolvedValue({});
    mocks.signShortToken.mockReturnValue('signed-access-token');
    mocks.tx.$queryRaw.mockResolvedValue([{ id: 'user-1' }]);
    mocks.tx.auditLog.create.mockResolvedValue({});
    mocks.tx.refreshToken.create.mockResolvedValue({});
    mocks.tx.emailVerificationCode.create.mockResolvedValue({ id: 'otp-1' });
    mocks.tx.emailVerificationCode.updateMany.mockResolvedValue({ count: 0 });
  });

  describe('Input validation schemas', () => {
    it('accepts valid email, OTP, login, and refresh token payloads', () => {
      const reg = registerSchema.parse({
        email: 'Tenant.User@Example.COM',
        password: PASSWORD,
        fullName: 'Nguyen Van A',
        phone: '0901234567',
        role: 'TENANT',
      });
      expect(reg.email).toBe('tenant.user@example.com');

      const verify = verifyEmailSchema.parse({
        email: 'TENANT@EXAMPLE.COM',
        code: '123456',
      });
      expect(verify.email).toBe('tenant@example.com');
      expect(verify.code).toBe('123456');

      const login = loginSchema.parse({
        email: 'TENANT@EXAMPLE.COM',
        password: PASSWORD,
      });
      expect(login.email).toBe('tenant@example.com');

      const refresh = refreshTokenSchema.parse({
        refreshToken: 'a'.repeat(64),
      });
      expect(refresh.refreshToken).toHaveLength(64);
    });

    it('rejects invalid email formats, non-6-digit OTPs, and short refresh tokens', () => {
      expect(
        registerSchema.safeParse({
          email: 'not-an-email',
          password: PASSWORD,
          fullName: 'Nguyen Van A',
        }).success,
      ).toBe(false);

      expect(
        verifyEmailSchema.safeParse({
          email: 'bad-email',
          code: '123456',
        }).success,
      ).toBe(false);

      expect(
        verifyEmailSchema.safeParse({
          email: 'user@example.com',
          code: '12ab56',
        }).success,
      ).toBe(false);

      expect(
        verifyEmailSchema.safeParse({
          email: 'user@example.com',
          code: '12345',
        }).success,
      ).toBe(false);

      expect(
        refreshTokenSchema.safeParse({
          refreshToken: 'short-token',
        }).success,
      ).toBe(false);
    });
  });

  describe('Register flow', () => {
    it('creates user, stores HMAC-hashed OTP, and sends verification email', async () => {
      mocks.userFindMany.mockResolvedValue([]);
      const createdAt = new Date();
      mocks.tx.user.create.mockResolvedValue({
        id: 'user-new',
        email: 'new.user@example.com',
        fullName: 'New User',
        role: 'TENANT',
        createdAt,
      });

      const result = await authService.register({
        email: 'New.User@Example.com',
        password: PASSWORD,
        fullName: 'New User',
        phone: '0901234567',
        role: 'TENANT',
      });

      expect(result).toEqual({
        id: 'user-new',
        email: 'new.user@example.com',
        fullName: 'New User',
        role: 'TENANT',
        createdAt,
      });
      expect(mocks.tx.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'new.user@example.com',
            passwordSetVia: 'REGISTER',
          }),
        }),
      );
      expect(mocks.sendEmailVerification).toHaveBeenCalledTimes(1);
      const [sentEmail, sentOtp] = mocks.sendEmailVerification.mock.calls[0] as [string, string];
      expect(sentEmail).toBe('new.user@example.com');
      expect(sentOtp).toMatch(/^\d{6}$/);

      const otpCreateArg = mocks.tx.emailVerificationCode.create.mock.calls[0][0] as {
        data: {
          purpose: string;
          codeHash: string;
          hmacVersion: number;
          maxAttempts: number;
        };
      };
      expect(otpCreateArg.data.purpose).toBe(OTP_PURPOSE.SIGNUP_VERIFY);
      expect(otpCreateArg.data.codeHash).toBe(hashOtp(sentOtp, OTP_PURPOSE.SIGNUP_VERIFY));
      expect(otpCreateArg.data.hmacVersion).toBe(OTP_HMAC_VERSION);
      expect(otpCreateArg.data.maxAttempts).toBe(OTP_MAX_ATTEMPTS);
    });

    it('rejects registration when email is already verified', async () => {
      mocks.userFindMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeUser({ isEmailVerified: true })]);

      await expect(
        authService.register({
          email: 'tenant@example.com',
          password: PASSWORD,
          fullName: 'Nguyen Van A',
          phone: '0901234567',
        }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: 'Email này đã được sử dụng',
      });
      expect(mocks.transaction).not.toHaveBeenCalled();
    });

    it('rejects registration while an active OTP is still pending', async () => {
      mocks.userFindMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeUser({ isEmailVerified: false })]);
      mocks.emailVerificationCodeFindFirst.mockResolvedValue({ id: 'otp-active' });

      await expect(
        authService.register({
          email: 'tenant@example.com',
          password: PASSWORD,
          fullName: 'Nguyen Van A',
          phone: '0901234567',
        }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: expect.stringContaining('đang chờ xác minh OTP'),
      });
      expect(mocks.transaction).not.toHaveBeenCalled();
    });

    it('replaces unverified account when previous OTP has expired', async () => {
      mocks.userFindMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeUser({ id: 'stale-user', isEmailVerified: false })]);
      mocks.emailVerificationCodeFindFirst.mockResolvedValue(null);
      mocks.tx.user.create.mockResolvedValue({
        id: 'user-recreated',
        email: 'tenant@example.com',
        fullName: 'Nguyen Van A',
        role: 'TENANT',
        createdAt: new Date(),
      });

      const result = await authService.register({
        email: 'tenant@example.com',
        password: PASSWORD,
        fullName: 'Nguyen Van A',
        phone: '0901234567',
      });

      expect(mocks.userDelete).toHaveBeenCalledWith({ where: { id: 'stale-user' } });
      expect(result.id).toBe('user-recreated');
    });

    it('maps concurrent unique email violation (P2002) to 400 instead of leaking DB constraint', async () => {
      mocks.userFindMany.mockResolvedValue([]);
      const uniqueError = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '6.19.3',
        meta: { target: ['email'] },
      });
      mocks.transaction.mockRejectedValue(uniqueError);

      await expect(
        authService.register({
          email: 'race@example.com',
          password: PASSWORD,
          fullName: 'Race User',
          phone: '0901234567',
        }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: 'Email này đã được sử dụng',
      });
    });
  });

  describe('OTP verification & resend flow', () => {
    it('verifies valid OTP, retires unproven register password, issues passwordSetupGrant, and invalidates sockets', async () => {
      const otpCode = '654321';
      const unverified = makeUser({
        isEmailVerified: false,
        authVersion: 1,
        passwordProvenAt: null,
        passwordSetVia: 'REGISTER',
      });
      mocks.userFindMany.mockResolvedValue([unverified]);
      mocks.tx.user.findUnique.mockResolvedValue(unverified);
      mocks.tx.$queryRaw
        .mockResolvedValueOnce([{ id: 'user-1' }])
        .mockResolvedValueOnce([{ id: 'otp-1', code_hash: hashOtp(otpCode, OTP_PURPOSE.SIGNUP_VERIFY) }])
        .mockResolvedValueOnce([{ id: 'otp-1' }]);
      mocks.tx.user.update.mockResolvedValue({
        ...unverified,
        isEmailVerified: true,
        authVersion: 2,
        passwordHash: NO_PASSWORD,
        passwordSetVia: null,
      });

      const result = await authService.verifyEmail('Tenant@Example.com', otpCode);

      expect(result.passwordSetupGrant).toEqual(expect.any(String));
      const claims = verifyPasswordSetupGrant(result.passwordSetupGrant);
      expect(claims).toEqual({ userId: 'user-1', authVersion: 2 });

      expect(mocks.tx.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          isEmailVerified: true,
          authVersion: { increment: 1 },
          passwordHash: NO_PASSWORD,
          passwordSetVia: null,
        },
      });
      expect(mocks.tx.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            action: 'EMAIL_VERIFIED',
          }),
        }),
      );
      expect(mocks.invalidateUserSockets).toHaveBeenCalledWith('user-1');
    });

    it('rejects unknown email with generic OTP_INVALID (400)', async () => {
      mocks.userFindMany.mockResolvedValue([]);

      await expect(authService.verifyEmail('missing@example.com', '123456')).rejects.toMatchObject({
        statusCode: 400,
        code: 'OTP_INVALID',
        message: 'Mã xác minh không hợp lệ hoặc đã hết hạn',
      });
      expect(mocks.transaction).not.toHaveBeenCalled();
    });

    it('increments attempts atomically on wrong OTP and rejects with OTP_INVALID (400)', async () => {
      const unverified = makeUser({ isEmailVerified: false });
      mocks.userFindMany.mockResolvedValue([unverified]);
      mocks.tx.user.findUnique.mockResolvedValue(unverified);
      mocks.tx.$queryRaw
        .mockResolvedValueOnce([{ id: 'user-1' }])
        .mockResolvedValueOnce([{ id: 'otp-1', code_hash: hashOtp('111111', OTP_PURPOSE.SIGNUP_VERIFY) }])
        .mockResolvedValueOnce([{ id: 'otp-1' }]);

      await expect(authService.verifyEmail('tenant@example.com', '999999')).rejects.toMatchObject({
        statusCode: 400,
        code: 'OTP_INVALID',
      });

      const attemptUpdateSql = String((mocks.tx.$queryRaw.mock.calls[2][0] as string[]).join('?'));
      expect(attemptUpdateSql).toMatch(/UPDATE\s+email_verification_codes/i);
      expect(attemptUpdateSql).toMatch(/attempts\s*=\s*attempts\s*\+\s*1/i);
      expect(mocks.tx.user.update).not.toHaveBeenCalled();
      expect(mocks.invalidateUserSockets).not.toHaveBeenCalled();
    });

    it('rejects expired or already-used OTP when no active challenge is returned', async () => {
      const unverified = makeUser({ isEmailVerified: false });
      mocks.userFindMany.mockResolvedValue([unverified]);
      mocks.tx.user.findUnique.mockResolvedValue(unverified);
      mocks.tx.$queryRaw
        .mockResolvedValueOnce([{ id: 'user-1' }])
        .mockResolvedValueOnce([]);

      await expect(authService.verifyEmail('tenant@example.com', '123456')).rejects.toMatchObject({
        statusCode: 400,
        code: 'OTP_INVALID',
      });
      expect(mocks.tx.user.update).not.toHaveBeenCalled();
    });

    it('rejects already-verified or banned users with the same OTP_INVALID error (no status oracle)', async () => {
      const verified = makeUser({ isEmailVerified: true });
      mocks.userFindMany.mockResolvedValue([verified]);
      mocks.tx.user.findUnique.mockResolvedValue(verified);
      mocks.tx.$queryRaw.mockResolvedValueOnce([{ id: 'user-1' }]);

      await expect(authService.verifyEmail('tenant@example.com', '123456')).rejects.toMatchObject({
        statusCode: 400,
        code: 'OTP_INVALID',
      });
    });

    it('sendEmailVerification burns old OTPs and sends a fresh code for active unverified user', async () => {
      mocks.tx.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'tenant@example.com',
        isActive: true,
        isEmailVerified: false,
      });

      await authService.sendEmailVerification('user-1');

      expect(mocks.tx.emailVerificationCode.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', purpose: OTP_PURPOSE.SIGNUP_VERIFY, usedAt: null },
        data: { usedAt: expect.any(Date) },
      });
      expect(mocks.tx.emailVerificationCode.create).toHaveBeenCalledTimes(1);
      expect(mocks.sendEmailVerification).toHaveBeenCalledWith('tenant@example.com', expect.stringMatching(/^\d{6}$/));
    });
  });

  describe('Login, refresh & logout flow', () => {
    it('issues access token and refresh token for valid verified user', async () => {
      const user = makeUser();
      mocks.userFindMany.mockResolvedValue([user]);
      mocks.tx.user.findUniqueOrThrow.mockResolvedValue(user);

      const result = await authService.login('Tenant@Example.com', PASSWORD);

      expect(result.token).toBe('signed-access-token');
      expect(result.refreshToken).toMatch(/^[0-9a-f]{64}$/);
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(result.user).not.toHaveProperty('authVersion');
      expect(mocks.signShortToken).toHaveBeenCalledWith({
        id: 'user-1',
        role: 'TENANT',
        av: 1,
      });
    });

    it('rejects login with wrong password (401) or unverified email (403)', async () => {
      const verified = makeUser();
      mocks.userFindMany.mockResolvedValue([verified]);
      await expect(authService.login('tenant@example.com', 'WrongPass1!')).rejects.toMatchObject({
        statusCode: 401,
        message: 'Email hoặc mật khẩu không đúng',
      });

      const unverified = makeUser({ isEmailVerified: false });
      mocks.userFindMany.mockResolvedValue([unverified]);
      await expect(authService.login('tenant@example.com', PASSWORD)).rejects.toMatchObject({
        statusCode: 403,
        message: 'Vui lòng xác minh email trước khi đăng nhập',
      });
    });

    it('rotates valid refresh token and issues new access & refresh tokens', async () => {
      const oldToken = 'valid-refresh-token-1234567890';
      mocks.tx.refreshToken.findUnique.mockResolvedValue({
        id: 'rt-1',
        userId: 'user-1',
        tokenHash: hashToken(oldToken),
        revokedAt: null,
        expiresAt: futureDate(),
      });
      mocks.tx.user.findUnique.mockResolvedValue(makeUser({ authVersion: 3 }));
      mocks.tx.refreshToken.updateMany.mockResolvedValue({ count: 1 });

      const result = await authService.refresh(oldToken);

      expect(result.token).toBe('signed-access-token');
      expect(result.refreshToken).toMatch(/^[0-9a-f]{64}$/);
      expect(result.refreshToken).not.toBe(oldToken);
      expect(mocks.signShortToken).toHaveBeenCalledWith({
        id: 'user-1',
        role: 'TENANT',
        av: 3,
      });
    });

    it('rejects revoked or expired refresh token with 401', async () => {
      const revokedToken = 'revoked-refresh-token-1234567890';
      mocks.tx.refreshToken.findUnique.mockResolvedValue({
        id: 'rt-revoked',
        userId: 'user-1',
        tokenHash: hashToken(revokedToken),
        revokedAt: pastDate(),
        expiresAt: futureDate(),
      });

      await expect(authService.refresh(revokedToken)).rejects.toMatchObject({
        statusCode: 401,
        message: 'Refresh token không hợp lệ hoặc đã hết hạn',
      });
      expect(mocks.tx.$queryRaw).not.toHaveBeenCalled();

      const expiredToken = 'expired-refresh-token-1234567890';
      mocks.tx.refreshToken.findUnique.mockResolvedValue({
        id: 'rt-expired',
        userId: 'user-1',
        tokenHash: hashToken(expiredToken),
        revokedAt: null,
        expiresAt: pastDate(),
      });

      await expect(authService.refresh(expiredToken)).rejects.toMatchObject({
        statusCode: 401,
        message: 'Refresh token không hợp lệ hoặc đã hết hạn',
      });
    });

    it('logout revokes token and invalidates sockets only when a live token was revoked', async () => {
      const token = 'active-refresh-token-1234567890';
      mocks.refreshTokenUpdateMany.mockResolvedValueOnce({ count: 1 });
      await authService.logout(token);
      expect(mocks.invalidateSocketsForRefreshToken).toHaveBeenCalledWith(hashToken(token));

      vi.clearAllMocks();
      mocks.refreshTokenUpdateMany.mockResolvedValueOnce({ count: 0 });
      await authService.logout(token);
      expect(mocks.invalidateSocketsForRefreshToken).not.toHaveBeenCalled();
    });
  });
});
