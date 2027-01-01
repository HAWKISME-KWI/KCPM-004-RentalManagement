import { beforeEach, describe, expect, it, vi } from 'vitest';
import { staffService } from '../../src/services/staff.service';

const mocks = vi.hoisted(() => ({
  membershipFindFirst: vi.fn(),
  membershipFindMany: vi.fn(),
  membershipFindUnique: vi.fn(),
  membershipCreate: vi.fn(),
  membershipUpdate: vi.fn(),
  membershipDelete: vi.fn(),
  userFindUnique: vi.fn(),
  auditRecord: vi.fn(),
}));

vi.mock('../../src/config/db', () => ({
  default: {
    staffMembership: {
      findFirst: mocks.membershipFindFirst,
      findMany: mocks.membershipFindMany,
      findUnique: mocks.membershipFindUnique,
      create: mocks.membershipCreate,
      update: mocks.membershipUpdate,
      delete: mocks.membershipDelete,
    },
    user: {
      findUnique: mocks.userFindUnique,
    },
  },
}));

vi.mock('../../src/services/audit.service', () => ({
  auditService: {
    record: mocks.auditRecord,
  },
}));

const landlordId = 'landlord-001';
const userId = 'user-001';
const membershipId = 'membership-001';

const member: any = {
  id: membershipId,
  permissions: ['PROPERTIES_ROOMS'],
  isActive: true,
  createdAt: new Date(),
  user: {
    id: userId,
    email: 'staff@example.com',
    fullName: 'Nguyen Van A',
    phone: '0900000000',
    avatarUrl: null,
  },
};

describe('staffService — StaffMembership', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.auditRecord.mockResolvedValue({});
  });

  describe('getMyMembership', () => {
    it('returns the active membership of the current user', async () => {
      mocks.membershipFindFirst.mockResolvedValue(member);

      const result = await staffService.getMyMembership(userId);

      expect(mocks.membershipFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId, isActive: true },
          orderBy: { createdAt: 'desc' },
        }),
      );
      expect(result).toEqual(member);
    });

    it('returns null when the user has no active membership', async () => {
      mocks.membershipFindFirst.mockResolvedValue(null);

      const result = await staffService.getMyMembership(userId);

      expect(result).toBeNull();
    });
  });

  describe('list', () => {
    it('lists memberships belonging to the specified landlord', async () => {
      mocks.membershipFindMany.mockResolvedValue([member]);

      const result = await staffService.list(landlordId);

      expect(mocks.membershipFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { landlordId },
          orderBy: { createdAt: 'desc' },
        }),
      );
      expect(result).toEqual([member]);
    });
  });

  describe('invite', () => {
    it('normalizes email and creates a membership', async () => {
      mocks.userFindUnique.mockResolvedValue({
        id: userId,
        role: 'TENANT',
      });
      mocks.membershipFindUnique.mockResolvedValue(null);
      mocks.membershipCreate.mockResolvedValue(member);

      const result = await staffService.invite(
        landlordId,
        '  STAFF@EXAMPLE.COM  ',
        ['PROPERTIES_ROOMS'],
      );

      expect(mocks.userFindUnique).toHaveBeenCalledWith({
        where: { email: 'staff@example.com' },
      });

      expect(mocks.membershipCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            landlordId,
            userId,
            permissions: ['PROPERTIES_ROOMS'],
          },
        }),
      );

      expect(mocks.auditRecord).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: landlordId,
          action: 'INVITE_STAFF',
          entityType: 'StaffMembership',
          entityId: membershipId,
        }),
      );

      expect(result).toEqual(member);
    });

    it('rejects an email that does not belong to an account', async () => {
      mocks.userFindUnique.mockResolvedValue(null);

      await expect(
        staffService.invite(landlordId, 'missing@example.com', ['MAINTENANCE']),
      ).rejects.toMatchObject({ statusCode: 404 });

      expect(mocks.membershipCreate).not.toHaveBeenCalled();
    });

    it('rejects a LANDLORD account', async () => {
      mocks.userFindUnique.mockResolvedValue({
        id: userId,
        role: 'LANDLORD',
      });

      await expect(
        staffService.invite(landlordId, 'owner@example.com', ['MAINTENANCE']),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.membershipCreate).not.toHaveBeenCalled();
    });

    it('rejects an independent marketplace STAFF account', async () => {
      mocks.userFindUnique.mockResolvedValue({
        id: userId,
        role: 'STAFF',
      });

      await expect(
        staffService.invite(landlordId, 'worker@example.com', ['MAINTENANCE']),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.membershipCreate).not.toHaveBeenCalled();
    });

    it('rejects inviting the landlord account itself', async () => {
      mocks.userFindUnique.mockResolvedValue({
        id: landlordId,
        role: 'TENANT',
      });

      await expect(
        staffService.invite(landlordId, 'owner@example.com', ['MAINTENANCE']),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.membershipCreate).not.toHaveBeenCalled();
    });

    it('rejects a duplicate membership', async () => {
      mocks.userFindUnique.mockResolvedValue({
        id: userId,
        role: 'TENANT',
      });
      mocks.membershipFindUnique.mockResolvedValue(member);

      await expect(
        staffService.invite(landlordId, 'staff@example.com', ['MAINTENANCE']),
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(mocks.membershipCreate).not.toHaveBeenCalled();
    });

    it('does not fail the invitation when audit logging fails', async () => {
      mocks.userFindUnique.mockResolvedValue({
        id: userId,
        role: 'TENANT',
      });
      mocks.membershipFindUnique.mockResolvedValue(null);
      mocks.membershipCreate.mockResolvedValue(member);
      mocks.auditRecord.mockRejectedValue(new Error('Audit unavailable'));

      await expect(
        staffService.invite(landlordId, 'staff@example.com', ['MAINTENANCE']),
      ).resolves.toEqual(member);
    });
  });

  describe('update', () => {
    it('updates permissions and active status', async () => {
      mocks.membershipFindFirst.mockResolvedValue({ id: membershipId });
      mocks.membershipUpdate.mockResolvedValue({
        ...member,
        permissions: ['MAINTENANCE', 'INVOICES'],
        isActive: false,
      });

      const result = await staffService.update(landlordId, membershipId, {
        permissions: ['MAINTENANCE', 'INVOICES'],
        isActive: false,
      });

      expect(mocks.membershipFindFirst).toHaveBeenCalledWith({
        where: { id: membershipId, landlordId },
      });

      expect(mocks.membershipUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: membershipId },
          data: {
            permissions: ['MAINTENANCE', 'INVOICES'],
            isActive: false,
          },
        }),
      );

      expect(result.isActive).toBe(false);
      expect(mocks.auditRecord).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'UPDATE_STAFF' }),
      );
    });

    it('rejects updating a membership outside the landlord scope', async () => {
      mocks.membershipFindFirst.mockResolvedValue(null);

      await expect(
        staffService.update(landlordId, membershipId, { isActive: false }),
      ).rejects.toMatchObject({ statusCode: 404 });

      expect(mocks.membershipUpdate).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deletes a membership belonging to the landlord', async () => {
      mocks.membershipFindFirst.mockResolvedValue({ id: membershipId });
      mocks.membershipDelete.mockResolvedValue({ id: membershipId });

      await expect(
        staffService.remove(landlordId, membershipId),
      ).resolves.toBeUndefined();

      expect(mocks.membershipFindFirst).toHaveBeenCalledWith({
        where: { id: membershipId, landlordId },
      });

      expect(mocks.membershipDelete).toHaveBeenCalledWith({
        where: { id: membershipId },
      });

      expect(mocks.auditRecord).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: landlordId,
          action: 'REMOVE_STAFF',
          entityId: membershipId,
        }),
      );
    });

    it('rejects deleting a membership outside the landlord scope', async () => {
      mocks.membershipFindFirst.mockResolvedValue(null);

      await expect(
        staffService.remove(landlordId, membershipId),
      ).rejects.toMatchObject({ statusCode: 404 });

      expect(mocks.membershipDelete).not.toHaveBeenCalled();
    });
  });
});
