import { z } from 'zod';

// Biến chuỗi rỗng "" / "   " thành undefined để không bị ép thành 0 hoặc lỗi oan
const emptyToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const amenityIdsInput = z.preprocess(
  (value) => (typeof value === 'string' ? (value ? value.split(',') : undefined) : value),
  z.array(z.string()).optional(),
);

const quickFiltersInput = z.preprocess(
  (value) => (typeof value === 'string' ? (value ? value.split(',') : undefined) : value),
  z.array(z.enum(['near-university', 'mezzanine', 'pet-friendly', 'free-time', 'furnished'])).max(5).optional(),
);

const postSearchFilterFields = {
  keyword: z.preprocess(emptyToUndefined, z.string().max(200).optional()),

  minPrice: z.preprocess(emptyToUndefined, z.coerce.number().finite().nonnegative().max(1_000_000_000).optional()),
  maxPrice: z.preprocess(emptyToUndefined, z.coerce.number().finite().nonnegative().max(1_000_000_000).optional()),

  minArea: z.preprocess(emptyToUndefined, z.coerce.number().finite().nonnegative().max(10_000).optional()),
  maxArea: z.preprocess(emptyToUndefined, z.coerce.number().finite().nonnegative().max(10_000).optional()),

  province: z.preprocess(emptyToUndefined, z.string().optional()),
  district: z.preprocess(emptyToUndefined, z.string().optional()),
  ward: z.preprocess(emptyToUndefined, z.string().optional()),

  amenityIds: amenityIdsInput,
  quickFilters: quickFiltersInput,
  roomTypeId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),

  sortBy: z.preprocess(emptyToUndefined, z.enum(['newest', 'price_asc', 'price_desc']).optional().default('newest')),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(100).default(10)),
};

const validateSearchRanges = (
  value: { minPrice?: number; maxPrice?: number; minArea?: number; maxArea?: number },
  ctx: z.RefinementCtx,
) => {
  if (value.minPrice !== undefined && value.maxPrice !== undefined && value.minPrice > value.maxPrice) {
    ctx.addIssue({ code: 'custom', message: 'minPrice không được lớn hơn maxPrice', path: ['minPrice'] });
  }
  if (value.minArea !== undefined && value.maxArea !== undefined && value.minArea > value.maxArea) {
    ctx.addIssue({ code: 'custom', message: 'minArea không được lớn hơn maxArea', path: ['minArea'] });
  }
};

export const searchPostGetQuerySchema = z
  .object(postSearchFilterFields)
  .strict()
  .superRefine(validateSearchRanges);

const validateCoordinatePair = (
  value: { lat?: number; lng?: number },
  ctx: z.RefinementCtx,
) => {
  if ((value.lat === undefined) !== (value.lng === undefined)) {
    ctx.addIssue({ code: 'custom', message: 'lat và lng phải được truyền cùng nhau', path: ['lat'] });
  }
};

export const searchPostBodySchema = z
  .object({
    ...postSearchFilterFields,
    lat: z.preprocess(emptyToUndefined, z.coerce.number().finite().min(-90).max(90).optional()),
    lng: z.preprocess(emptyToUndefined, z.coerce.number().finite().min(-180).max(180).optional()),
    radius: z.preprocess(emptyToUndefined, z.coerce.number().finite().positive().max(1000).optional()),
  })
  .superRefine((value, ctx) => {
    validateSearchRanges(value, ctx);
    validateCoordinatePair(value, ctx);
  });