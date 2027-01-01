import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../../src/app';
import prisma from '../../src/config/db';
import { signToken } from '../../src/utils/jwt';

describe('K0H2-14 [STAFF-MEMBERSHIP] integration tests', () => {
  const suffix = randomUUID();

  const accounts = {
    landlord: {
      email: `staff-landlord-${suffix}@test.local`,
      fullName: 'Staff Test Landlord',
      role: 'LANDLORD' as const,
    },
    otherLandlord: {
      email: `staff-landlord-other-${suffix}@test.local`,
      fullName: 'Other Staff Test Landlord',
      role: 'LANDLORD' as const,
    },
    staff: {
      email: `staff-member-${suffix}@test.local`,
      fullName: 'Staff Test Member',
      role: 'STAFF' as const,
    },
    staffWithoutMembership: {
      email: `staff-no-membership-${suffix}@test.local`,
      fullName: 'Staff Without Membership',
      role: 'STAFF' as const,
    },
    tenant: {
      email: `staff-tenant-${suffix}@test.local`,
      fullName: 'Staff Test Tenant',
      role: 'TENANT' as const,
    },
    inviteStaff: {
      email: `staff-invite-${suffix}@test.local`,
      fullName: 'Staff Invite Target',
      role: 'TENANT' as const,
    },
  };

  const userIds: string[] = [];
  const membershipIds: string[] = [];
  const tokens: Record<string, string> = {};

  let landlordId = '';
  let otherLandlordId = '';
  let staffId = '';
  let staffWithoutMembershipId = '';
  let tenantId = '';
  let inviteStaffId = '';
  let membershipId = '';

  const createAccount = async (
    account: (typeof accounts)[keyof typeof accounts],
  ) => {
    const user = await prisma.user.create({
      data: {
        email: account.email,
        fullName: account.fullName,
        passwordHash: 'integration-test-password-hash',
        role: account.role,
        isActive: true,
        isEmailVerified: true,
        authVersion: 0,
      },
      select: {
        id: true,
        role: true,
        authVersion: true,
      },
    });

    userIds.push(user.id);
    return user;
  };

  const createToken = (
    user: {
      id: string;
      role: string;
      authVersion: number;
    },
  ) => signToken({
    id: user.id,
    role: user.role,
    av: user.authVersion,
  });

  beforeAll(async () => {
    const landlord = await createAccount(accounts.landlord);
    const otherLandlord = await createAccount(accounts.otherLandlord);
    const staff = await createAccount(accounts.staff);
    const staffWithoutMembership = await createAccount(accounts.staffWithoutMembership);
    const tenant = await createAccount(accounts.tenant);
    const inviteStaff = await createAccount(accounts.inviteStaff);

    landlordId = landlord.id;
    otherLandlordId = otherLandlord.id;
    staffId = staff.id;
    staffWithoutMembershipId = staffWithoutMembership.id;
    tenantId = tenant.id;
    inviteStaffId = inviteStaff.id;

    tokens.landlord = createToken(landlord);
    tokens.otherLandlord = createToken(otherLandlord);
    tokens.staff = createToken(staff);
    tokens.staffWithoutMembership = createToken(staffWithoutMembership);
    tokens.tenant = createToken(tenant);

    const membership = await prisma.staffMembership.create({
      data: {
        landlordId,
        userId: staffId,
        permissions: ['PROPERTIES_ROOMS', 'MAINTENANCE'],
        isActive: true,
      },
    });

    membershipId = membership.id;
    membershipIds.push(membership.id);
  });

  afterAll(async () => {
    if (membershipIds.length > 0) {
      await prisma.staffMembership.deleteMany({
        where: { id: { in: membershipIds } },
      });
    }

    if (userIds.length > 0) {
      await prisma.auditLog.deleteMany({
        where: { userId: { in: userIds } },
      });

      await prisma.user.deleteMany({
        where: { id: { in: userIds } },
      });
    }

    await prisma.$disconnect();
  });

  const auth = (token: string) => ({
    Authorization: `Bearer ${token}`,
  });

  it('STAFF can retrieve their own active membership', async () => {
    const response = await request(app)
      .get('/api/v1/staff/membership/me')
      .set(auth(tokens.staff));

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.id).toBe(membershipId);
    expect(response.body.data.landlordId).toBe(landlordId);

    expect(response.body.data.permissions).toEqual(
      expect.arrayContaining(['PROPERTIES_ROOMS', 'MAINTENANCE']),
    );

    expect(response.body.data.landlord.id).toBe(landlordId);
  });

  it('STAFF without membership receives null', async () => {
    const response = await request(app)
      .get('/api/v1/staff/membership/me')
      .set(auth(tokens.staffWithoutMembership));

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeNull();
  });

  it('TENANT can retrieve their own membership endpoint', async () => {
    const response = await request(app)
      .get('/api/v1/staff/membership/me')
      .set(auth(tokens.tenant));

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeNull();
  });

  it('LANDLORD can list their staff memberships', async () => {
    const response = await request(app)
      .get('/api/v1/staff')
      .set(auth(tokens.landlord));

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    expect(
      response.body.data.some(
        (item: { id: string }) => item.id === membershipId,
      ),
    ).toBe(true);
  });

  it('STAFF cannot access staff management API', async () => {
    const response = await request(app)
      .get('/api/v1/staff')
      .set(auth(tokens.staff));

    expect(response.status).toBe(403);
  });

  it('TENANT cannot access staff management API', async () => {
    const response = await request(app)
      .get('/api/v1/staff')
      .set(auth(tokens.tenant));

    expect(response.status).toBe(403);
  });

  it('Unauthenticated user cannot access staff management API', async () => {
    const response = await request(app)
      .get('/api/v1/staff');

    expect(response.status).toBe(401);
  });

  it('LANDLORD can invite a TENANT account as staff', async () => {
    const response = await request(app)
      .post('/api/v1/staff')
      .set(auth(tokens.landlord))
      .send({
        email: accounts.inviteStaff.email.toUpperCase(),
        permissions: ['INVOICES', 'APPOINTMENTS'],
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.id).toBe(inviteStaffId);

    membershipIds.push(response.body.data.id);
  });

  it('LANDLORD cannot invite the same account twice', async () => {
    const response = await request(app)
      .post('/api/v1/staff')
      .set(auth(tokens.landlord))
      .send({
        email: accounts.inviteStaff.email,
        permissions: ['MAINTENANCE'],
      });

    expect(response.status).toBe(409);
  });

  it('LANDLORD can update staff permissions', async () => {
    const response = await request(app)
      .patch(`/api/v1/staff/${membershipId}`)
      .set(auth(tokens.landlord))
      .send({
        permissions: ['INVOICES'],
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.permissions).toContain('INVOICES');
    expect(response.body.data.permissions).not.toContain('MAINTENANCE');
  });

  it('LANDLORD can deactivate a staff membership', async () => {
    const response = await request(app)
      .patch(`/api/v1/staff/${membershipId}`)
      .set(auth(tokens.landlord))
      .send({
        isActive: false,
      });

    expect(response.status).toBe(200);
    expect(response.body.data.isActive).toBe(false);
  });

  it('Other LANDLORD cannot update another landlord membership', async () => {
    const response = await request(app)
      .patch(`/api/v1/staff/${membershipId}`)
      .set(auth(tokens.otherLandlord))
      .send({
        isActive: true,
      });

    expect(response.status).toBe(404);
  });

  it('Other LANDLORD cannot delete another landlord membership', async () => {
    const response = await request(app)
      .delete(`/api/v1/staff/${membershipId}`)
      .set(auth(tokens.otherLandlord));

    expect(response.status).toBe(404);
  });

  it('LANDLORD can delete their own staff membership', async () => {
    const response = await request(app)
      .delete(`/api/v1/staff/${membershipId}`)
      .set(auth(tokens.landlord));

    expect(response.status).toBe(204);
    expect(response.text).toBe('');

    const deleted = await prisma.staffMembership.findUnique({
      where: { id: membershipId },
    });

    expect(deleted).toBeNull();
  });

  it('Rejects invalid email during invitation', async () => {
    const response = await request(app)
      .post('/api/v1/staff')
      .set(auth(tokens.landlord))
      .send({
        email: 'invalid-email',
        permissions: ['MAINTENANCE'],
      });

    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'email' }),
      ]),
    );
  });

  it('Rejects invalid staff permissions during invitation', async () => {
    const response = await request(app)
      .post('/api/v1/staff')
      .set(auth(tokens.landlord))
      .send({
        email: accounts.inviteStaff.email,
        permissions: ['INVALID_PERMISSION'],
      });

    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
  });

  it('Rejects empty update payload', async () => {
    const response = await request(app)
      .patch(`/api/v1/staff/${membershipId}`)
      .set(auth(tokens.landlord))
      .send({});

    expect(response.status).toBe(422);
  });
});