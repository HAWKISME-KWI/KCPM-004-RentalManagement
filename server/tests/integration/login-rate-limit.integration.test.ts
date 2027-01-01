import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import app from '../../src/app';
import prisma from '../../src/config/db';

describe('login rate limiter', () => {
  it('blocks the 11th consecutive failed login from the same IP', async () => {
    const ip = '198.51.100.101';

    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip)
        .send({
          email: 'tenant.test@rental.local',
          password: 'WrongPassword123!',
        });

      expect(response.status).toBe(401);
    }

    const blocked = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Forwarded-For', ip)
      .send({
        email: 'tenant.test@rental.local',
        password: 'WrongPassword123!',
      });

    expect(blocked.status).toBe(429);
  });

  it('allows 20 consecutive successful logins from the same IP', async () => {
    const ip = '198.51.100.102';

    for (let attempt = 1; attempt <= 20; attempt += 1) {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip)
        .send({
          email: 'tenant.test@rental.local',
          password: 'TestPassword123!',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    }
  }, 60_000);
});

afterAll(async () => {
  await prisma.$disconnect();
});
