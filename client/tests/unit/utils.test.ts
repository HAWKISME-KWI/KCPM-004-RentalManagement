import { describe, expect, it } from 'vitest';
import { cn, formatCurrency, formatDate, formatPriceCompact, getPostStatusBadge } from '../../lib/utils';

describe('cn', () => {
  it('gộp các class truthy và bỏ qua giá trị falsy', () => {
    expect(cn('a', false && 'b', null, undefined, 0, ['c', { d: true, e: false }])).toBe('a c d');
  });

  it('trả về chuỗi rỗng khi không có input', () => {
    expect(cn()).toBe('');
  });
});

describe('formatCurrency', () => {
  it('định dạng số theo vi-VN kèm đơn vị mặc định', () => {
    expect(formatCurrency(3_500_000)).toBe('3.500.000 ₫');
  });

  it('trả 0 ₫ cho null/undefined/không phải số', () => {
    expect(formatCurrency(null)).toBe('0 ₫');
    expect(formatCurrency('abc')).toBe('0 ₫');
  });

  it('ẩn đơn vị khi showUnit=false', () => {
    expect(formatCurrency('1200000', { showUnit: false })).toBe('1.200.000');
  });
});

describe('formatPriceCompact', () => {
  it('rút gọn theo triệu', () => {
    expect(formatPriceCompact(3_500_000)).toBe('3.5 triệu/tháng');
  });

  it('rút gọn theo tỷ', () => {
    expect(formatPriceCompact(1_200_000_000)).toBe('1.2 tỷ/tháng');
  });

  it('rút gọn theo k', () => {
    expect(formatPriceCompact(500_000)).toBe('500k/tháng');
  });

  it('trả "Thỏa thuận" khi giá không hợp lệ', () => {
    expect(formatPriceCompact(null)).toBe('Thỏa thuận');
  });
});

describe('formatDate', () => {
  const sample = new Date(2026, 4, 5, 14, 30);

  it('định dạng short', () => {
    expect(formatDate(sample)).toBe('05/05/2026');
  });

  it('định dạng long', () => {
    expect(formatDate(sample, 'long')).toBe('05 tháng 05, 2026');
  });

  it('định dạng datetime', () => {
    expect(formatDate(sample, 'datetime')).toBe('14:30 05/05/2026');
  });

  it('trả "-" cho giá trị rỗng/không hợp lệ', () => {
    expect(formatDate(null)).toBe('-');
    expect(formatDate('not-a-date')).toBe('-');
  });
});

describe('getPostStatusBadge', () => {
  it('ánh xạ đúng nhãn và variant cho 4 trạng thái tin đăng', () => {
    expect(getPostStatusBadge('PENDING')).toEqual({ label: 'Chờ duyệt', variant: 'warning' });
    expect(getPostStatusBadge('APPROVED')).toEqual({ label: 'Đã duyệt', variant: 'success' });
    expect(getPostStatusBadge('REJECTED')).toEqual({ label: 'Từ chối', variant: 'error' });
    expect(getPostStatusBadge('CLOSED')).toEqual({ label: 'Đã đóng', variant: 'neutral' });
  });
});
