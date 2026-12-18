import { detectAlert, emergencyReply, isMotherBleeding } from '../screens/chatbot/chatService';

describe('chatService – phát hiện khẩn cấp phía thiết bị', () => {
  it('nhận diện dấu hiệu nguy hiểm của bé', () => {
    expect(detectAlert('bé co giật')).toBe('baby');
    expect(detectAlert('bé bị hóc')).toBe('baby');
  });
  it('nhận diện câu gõ không dấu', () => {
    expect(detectAlert('be bi kho tho')).toBe('baby');
    expect(detectAlert('be tim tai')).toBe('baby');
    expect(detectAlert('be hoc bai')).toBe(null);
  });
  it('không báo động câu phòng ngừa hoặc phủ định', () => {
    expect(detectAlert('cách phòng tránh bỏng')).toBe(null);
    expect(detectAlert('bé không bị co giật')).toBe(null);
  });
  it('"khóc" không bị nhầm với "hóc"', () => {
    expect(detectAlert('bé khóc nhiều về đêm')).toBe(null);
  });
  it('nhận diện khủng hoảng tâm lý của mẹ', () => {
    expect(detectAlert('mẹ muốn tự tử')).toBe('mother');
  });
  it('băng huyết dùng thẻ của mẹ', () => {
    expect(isMotherBleeding('mẹ băng huyết')).toBe(true);
    expect((emergencyReply('mother', 'mẹ băng huyết') as { headline: string }).headline).toBe('Mẹ cần được xử trí y tế ngay');
  });
  it('hóc có bước sơ cứu trong thẻ', () => {
    const r = emergencyReply('baby', 'bé bị hóc');
    expect(r.kind).toBe('emergency');
    expect(r.kind === 'emergency' && r.points.join(' ')).toContain('vỗ lưng');
  });
  it('câu hỏi thường không báo động', () => {
    expect(detectAlert('bé 6 tháng ăn dặm thế nào')).toBe(null);
  });
});
