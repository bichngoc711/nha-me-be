import { isTokenExpired } from '../api/jwt';
import { normalizeLoginId } from '../api/loginId';

const jwt = (payload: object) =>
  `h.${Buffer.from(JSON.stringify(payload)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.s`;

describe('normalizeLoginId', () => {
  it('email: bỏ khoảng trắng, về chữ thường', () => {
    expect(normalizeLoginId('  Me.Be@Gmail.com ')).toBe('me.be@gmail.com');
  });
  it('SĐT dạng +84 → 0…', () => {
    expect(normalizeLoginId('+84 912 345 678')).toBe('0912345678');
  });
  it('SĐT dạng 84… → 0…', () => {
    expect(normalizeLoginId('84912345678')).toBe('0912345678');
  });
  it('SĐT có dấu chấm / gạch', () => {
    expect(normalizeLoginId('0912.345-678')).toBe('0912345678');
  });
  it('SĐT bình thường giữ nguyên', () => {
    expect(normalizeLoginId('0912345678')).toBe('0912345678');
  });
});

describe('isTokenExpired', () => {
  const now = 1_700_000_000_000;
  it('token trống → hết hạn', () => {
    expect(isTokenExpired(null, now)).toBe(true);
    expect(isTokenExpired('', now)).toBe(true);
  });
  it('còn hạn', () => {
    expect(isTokenExpired(jwt({ exp: now / 1000 + 3600 }), now)).toBe(false);
  });
  it('đã hết hạn', () => {
    expect(isTokenExpired(jwt({ exp: now / 1000 - 1 }), now)).toBe(true);
  });
  it('sắp hết hạn (< 30 giây) coi như hết', () => {
    expect(isTokenExpired(jwt({ exp: now / 1000 + 10 }), now)).toBe(true);
  });
  it('không có exp → để server quyết định', () => {
    expect(isTokenExpired(jwt({ sub: '1' }), now)).toBe(false);
  });
});
