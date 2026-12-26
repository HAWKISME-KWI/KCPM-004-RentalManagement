import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const databaseUrl = process.env.DATABASE_URL;
const datasourceUrl = databaseUrl
  ? new URL(databaseUrl)
  : null;

const configuredConnectionLimit = datasourceUrl?.searchParams.get('connection_limit');
if (datasourceUrl && (!configuredConnectionLimit || Number(configuredConnectionLimit) > 5)) {
  datasourceUrl.searchParams.set('connection_limit', '5');
}

const prisma = globalForPrisma.prisma ?? new PrismaClient({
  ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl.toString() } } } : {}),
  // DB remote (Supabase) + `connection_limit=5`: mặc định của Prisma
  // (`maxWait` 2s / `timeout` 5s) quá ngắn khi nhiều transaction xếp hàng trên
  // cùng một row `users` (khoá tài khoản vs cấp lại phiên) — dễ ném P2028 giả
  // ("Unable to start a transaction in the given time"). Nới bằng đúng mốc mà
  // test khoá hàng dùng: `auth.session.db.test.ts` (maxWait 15s / timeout 25s).
  transactionOptions: { maxWait: 15000, timeout: 25000 },
});

globalForPrisma.prisma = prisma;

export default prisma;
