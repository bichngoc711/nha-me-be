/// <reference types="jest" />

import { GRACE_MS, shouldLock } from '../services/appLock/lockPolicy';

const base = { enabled: true, signedIn: true, now: 1_000_000 };

describe('shouldLock', () => {
  it('chưa từng vào nền thì không khóa', () => {
    expect(shouldLock({ ...base, backgroundedAt: null })).toBe(false);
  });
  it('rời app dưới thời gian ân hạn thì không khóa', () => {
    expect(shouldLock({ ...base, backgroundedAt: base.now - (GRACE_MS - 1) })).toBe(false);
  });
  it('rời app từ đủ thời gian ân hạn thì khóa', () => {
    expect(shouldLock({ ...base, backgroundedAt: base.now - GRACE_MS })).toBe(true);
  });
  it('tắt khóa hoặc chưa đăng nhập thì không khóa', () => {
    expect(shouldLock({ ...base, enabled: false, backgroundedAt: 0 })).toBe(false);
    expect(shouldLock({ ...base, signedIn: false, backgroundedAt: 0 })).toBe(false);
  });
  it('dùng graceMs tùy chỉnh', () => {
    expect(shouldLock({ ...base, backgroundedAt: base.now - 5000, graceMs: 5000 })).toBe(true);
  });
});
