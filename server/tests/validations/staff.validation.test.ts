import { describe, expect, it } from 'vitest';
import {
  staffInviteSchema,
  staffUpdateSchema,
} from '../../src/validations/resource.validation';

describe('staffInviteSchema', () => {
  it('accepts a valid email and allowed permissions', () => {
    const result = staffInviteSchema.safeParse({
      email: 'staff@example.com',
      permissions: ['PROPERTIES_ROOMS', 'MAINTENANCE'],
    });

    expect(result.success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = staffInviteSchema.safeParse({
      email: 'invalid-email',
      permissions: ['MAINTENANCE'],
    });

    expect(result.success).toBe(false);
  });

  it('rejects permissions outside the allowed list', () => {
    const result = staffInviteSchema.safeParse({
      email: 'staff@example.com',
      permissions: ['ADMIN'],
    });

    expect(result.success).toBe(false);
  });

  it('rejects an empty permissions array', () => {
    const result = staffInviteSchema.safeParse({
      email: 'staff@example.com',
      permissions: [],
    });

    expect(result.success).toBe(false);
  });

  it('rejects missing permissions', () => {
    const result = staffInviteSchema.safeParse({
      email: 'staff@example.com',
    });

    expect(result.success).toBe(false);
  });
});

describe('staffUpdateSchema', () => {
  it('accepts a valid permissions update', () => {
    const result = staffUpdateSchema.safeParse({
      permissions: ['INVOICES', 'APPOINTMENTS'],
    });

    expect(result.success).toBe(true);
  });

  it('accepts an isActive boolean update', () => {
    const result = staffUpdateSchema.safeParse({
      isActive: false,
    });

    expect(result.success).toBe(true);
  });

  it('accepts updating both permissions and isActive', () => {
    const result = staffUpdateSchema.safeParse({
      permissions: ['MAINTENANCE'],
      isActive: true,
    });

    expect(result.success).toBe(true);
  });

  it('rejects an empty update object', () => {
    const result = staffUpdateSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it('rejects a non-boolean isActive value', () => {
    const result = staffUpdateSchema.safeParse({
      isActive: 'false',
    });

    expect(result.success).toBe(false);
  });

  it('rejects an empty permissions array', () => {
    const result = staffUpdateSchema.safeParse({
      permissions: [],
    });

    expect(result.success).toBe(false);
  });

  it('rejects permissions outside the allowed list', () => {
    const result = staffUpdateSchema.safeParse({
      permissions: ['ADMIN'],
    });

    expect(result.success).toBe(false);
  });
});
