import { decideFailure, isRouteMissing, MAX_RETRY, messageOf } from '../services/offline/syncPolicy';

const base = { method: 'POST', retryCount: 0, isNetworkError: false };

describe('messageOf', () => {
  it('mảng của class-validator → chuỗi', () => {
    expect(messageOf(['a sai', 'b sai'])).toBe('a sai; b sai');
  });
  it('rỗng → mặc định', () => {
    expect(messageOf(undefined)).toBe('Lỗi không xác định');
  });
});

describe('decideFailure', () => {
  it('mất mạng: giữ lại, dừng', () => {
    expect(decideFailure({ ...base, isNetworkError: true })).toEqual({ kind: 'keep-and-stop' });
  });
  it('401 (hết phiên): giữ lại, dừng', () => {
    expect(decideFailure({ ...base, status: 401 })).toEqual({ kind: 'keep-and-stop' });
  });
  it('DELETE 404 do bản ghi không còn → xong', () => {
    expect(decideFailure({ ...base, method: 'DELETE', status: 404, message: 'Không tìm thấy bản ghi' })).toEqual({ kind: 'done' });
  });
  it('DELETE 404 do route không tồn tại → KHÔNG coi là đã xóa', () => {
    const d = decideFailure({ ...base, method: 'DELETE', status: 404, message: 'Cannot DELETE /children/grow-up-records/5' });
    expect(d.kind).toBe('fail');
  });
  it('POST 404 vẫn là lỗi', () => {
    expect(decideFailure({ ...base, status: 404, message: 'x' }).kind).toBe('fail');
  });
  it('5xx: thử lại, đủ MAX_RETRY thì failed', () => {
    expect(decideFailure({ ...base, status: 500 })).toMatchObject({ kind: 'retry-later', status: 'pending', retryCount: 1 });
    expect(decideFailure({ ...base, status: 503, retryCount: MAX_RETRY - 1 })).toMatchObject({ kind: 'retry-later', status: 'failed' });
  });
  it('400: failed, tăng đếm, giữ thông báo của server', () => {
    expect(decideFailure({ ...base, status: 400, retryCount: 2, message: ['status sai'] })).toEqual({
      kind: 'fail',
      retryCount: 3,
      error: 'status sai',
    });
  });
});

describe('isRouteMissing', () => {
  it('nhận diện thông báo của Nest', () => {
    expect(isRouteMissing('Cannot PUT /x')).toBe(true);
    expect(isRouteMissing('Child not found')).toBe(false);
  });
});
