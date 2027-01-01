import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextFunction } from 'express';

const mocks = vi.hoisted(() => ({
  verifyToken: vi.fn(),
  userFindUnique: vi.fn(),
  staffFindFirst: vi.fn(),
}));

vi.mock('../../src/utils/jwt', () => ({
  verifyToken: mocks.verifyToken,
}));

vi.mock('../../src/config/db', () => ({
  default: {
    user: {
      findUnique: mocks.userFindUnique,
    },
    staffMembership: {
      findFirst: mocks.staffFindFirst,
    },
  },
}));

import {
  authenticate,
  type AuthRequest,
} from '../../src/middlewares/auth.middleware';

const USER: any = {
  id: 'user-1',
  email: 'staff@example.com',
  fullName: 'Test Staff',
  phone: null,
  avatarUrl: null,
  role: 'TENANT',
  isActive: true,
  isEmailVerified: true,
  authVersion: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  profile: null,
  kycSubmission: null,
};

const invoke = async (role = 'TENANT') => {
  const req = {
    headers: {
      authorization: 'Bearer valid-token',
    },
  } as AuthRequest;

  const next = vi.fn() as unknown as NextFunction;

  await authenticate(
    req,
    {} as never,
    next,
  );

  return { req, next };
};

describe('authenticate — StaffMembership context', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    mocks.verifyToken.mockReturnValue({
      id: 'user-1',
      role: 'TENANT',
      av: 1,
    });

    mocks.userFindUnique.mockResolvedValue(USER);
    mocks.staffFindFirst.mockResolvedValue({
      landlordId: 'landlord-1',
      permissions: ['MAINTENANCE', 'INVOICES'],
    });
  });

  it('loads active StaffMembership and attaches landlordId and permissions', async () => {
    const { req, next } = await invoke();

    expect(mocks.staffFindFirst).toHaveBeenCalledWith({
      where: {
        userId: 'user-1',
        isActive: true,
      },
      select: {
        landlordId: true,
        permissions: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    expect(req.user).toMatchObject({
      id: 'user-1',
      landlordId: 'landlord-1',
      staffPermissions: ['MAINTENANCE', 'INVOICES'],
    });

    expect(next).toHaveBeenCalledWith();
  });

  it('does not attach landlord context when user has no active membership', async () => {
    mocks.staffFindFirst.mockResolvedValue(null);

    const { req, next } = await invoke();

    expect(req.user?.id).toBe('user-1');
    expect(req.user?.landlordId).toBeUndefined();
    expect(req.user?.staffPermissions).toBeUndefined();
    expect(next).toHaveBeenCalledWith();
  });

  it('does not query StaffMembership for LANDLORD accounts', async () => {
    mocks.userFindUnique.mockResolvedValue({
      ...USER,
      role: 'LANDLORD',
    });

    const { req, next } = await invoke('LANDLORD');

    expect(mocks.staffFindFirst).not.toHaveBeenCalled();
    expect(req.user).toMatchObject({
      id: 'user-1',
      role: 'LANDLORD',
    });
    expect(req.user?.landlordId).toBeUndefined();
    expect(req.user?.staffPermissions).toBeUndefined();
    expect(next).toHaveBeenCalledWith();
  });

  it('rejects inactive or missing accounts', async () => {
    mocks.userFindUnique.mockResolvedValue(null);

    const { next } = await invoke();

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 401,
      }),
    );
    expect(mocks.staffFindFirst).not.toHaveBeenCalled();
  });

  it('rejects token with outdated authVersion', async () => {
    mocks.userFindUnique.mockResolvedValue({
      ...USER,
      authVersion: 2,
    });

    const { next } = await invoke();

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 401,
      }),
    );
    expect(mocks.staffFindFirst).not.toHaveBeenCalled();
  });

  it('rejects accounts whose email has not been verified', async () => {
    mocks.userFindUnique.mockResolvedValue({
      ...USER,
      isEmailVerified: false,
    });

    const { next } = await invoke();

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 403,
      }),
    );
    expect(mocks.staffFindFirst).not.toHaveBeenCalled();
  });
});
