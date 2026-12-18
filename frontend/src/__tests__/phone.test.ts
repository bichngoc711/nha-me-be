import { normalizePhone, restorePhone } from '../utils/phone';

describe('phone', () => {
  it('khôi phục số 0 đầu mà cột numeric của backend làm mất', () => {
    expect(restorePhone('912345678')).toBe('0912345678');
    expect(restorePhone(912345678)).toBe('0912345678');
    expect(restorePhone('0912345678')).toBe('0912345678');
    expect(restorePhone(null)).toBe('');
  });
  it('chuẩn hóa số khi đăng ký giống lúc đăng nhập', () => {
    expect(normalizePhone('+84 912 345 678')).toBe('0912345678');
    expect(normalizePhone('84912345678')).toBe('0912345678');
    expect(normalizePhone('0912.345.678')).toBe('0912345678');
  });
});
