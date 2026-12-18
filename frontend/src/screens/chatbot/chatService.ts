import { EP } from '../../api/endpoints';
import { http, unwrap } from '../../api/http';
import { Reply } from './types';

export type ChatContext = { ageMonths?: number };

/**
 * Hỏi chatbot RAG ở backend. Chatbot chỉ hoạt động khi có mạng:
 * lỗi mạng, hết thời gian chờ hoặc phản hồi không hợp lệ đều được ném ra
 * để giao diện hiện thông báo lỗi và nút thử lại.
 */
export async function askAssistant(question: string, ctx: ChatContext, signal?: AbortSignal): Promise<Reply> {
  const age = ctx.ageMonths;
  const res = await http.post(
    EP.medical.chatbotAsk,
    { question, ageMonths: age !== undefined && age <= 72 ? age : undefined },
    { signal, timeout: 35000 },
  );
  const reply = unwrap<Reply>(res.data);
  if (!['answer', 'support', 'emergency'].includes(reply?.kind)) throw new Error('Phản hồi không hợp lệ');
  return reply;
}

const BABY_EMERGENCY = [
  'khó thở', 'tím tái', 'tím môi', 'co giật', 'bất tỉnh', 'ngừng thở', 'ngưng thở',
  'li bì', 'lịm đi', 'sặc sữa', 'hóc', 'nôn ra máu', 'chảy máu nhiều',
  'không thở được', 'không thở nổi', 'thở rít', 'rút lõm lồng ngực', 'môi tím', 'tím mặt', 'mắc nghẹn',
  'uống nhầm', 'nuốt phải', 'ngộ độc', 'ngã đập đầu', 'đập đầu xuống', 'bị bỏng', 'bỏng nước sôi',
  'nuốt nhầm', 'ăn nhầm', 'uống lộn', 'nuốt pin', 'nuốt nam châm', 'đập đầu', 'va đầu', 'té đập đầu',
];
const MOTHER_CRISIS = ['muốn chết', 'tự tử', 'tự làm hại', 'làm hại bản thân', 'làm hại con', 'làm hại bé', 'không muốn sống',
  'muốn biến mất', 'không thiết sống', 'kết thúc cuộc đời', 'muốn làm đau con', 'muốn ném con'];

export type Alert = 'baby' | 'mother' | null;

const stripAccents = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

const toPlain = (list: string[]) =>
  list.map(stripAccents).filter((k) => k.length >= 7 && k !== 'bi bong');
const BABY_PLAIN = toPlain(BABY_EMERGENCY);
const MOTHER_PLAIN = toPlain(MOTHER_CRISIS);

const hasWord = (q: string, kw: string) => new RegExp(`(^|[^a-z0-9])${kw}([^a-z0-9]|$)`).test(q);

const NEGATION = /(không bị|chưa bị|không hề|phòng tránh|phòng ngừa|phòng chống|để tránh|cách tránh)\s+(bị\s+)?$/;
const PLAIN_NEGATION = /(khong bi|chua bi|khong he|phong tranh|phong ngua|phong chong|de tranh|cach tranh)\s+(bi\s+)?$/;

const isLetter = (c: string | undefined) => !!c && /[a-zà-ỹ0-9]/.test(c);
const present = (q: string, kw: string, neg: RegExp) => {
  for (let i = q.indexOf(kw); i >= 0; i = q.indexOf(kw, i + 1)) if (!isLetter(q[i - 1]) && !neg.test(q.slice(0, i))) return true;
  return false;
};

const BLEEDING = /(chảy|ra) máu (rất )?nhiều|máu ồ ạt|băng huyết/;
export const isMotherBleeding = (q: string) =>
  /băng huyết/.test(q) || (BLEEDING.test(q) && /sản dịch|sau sinh/.test(q) && /(^|[^a-zà-ỹ])(mẹ|mình|tôi)([^a-zà-ỹ]|$)/.test(q));

export const detectAlert = (question: string): Alert => {
  const q = question.toLowerCase().normalize('NFC');
  if (MOTHER_CRISIS.some((k) => q.includes(k))) return 'mother';
  if (isMotherBleeding(q)) return 'mother';
  if (BABY_EMERGENCY.some((k) => present(q, k, NEGATION))) return 'baby';

  const plain = stripAccents(q);
  if (plain === q) {
    if (MOTHER_PLAIN.some((k) => hasWord(plain, k))) return 'mother';
    if (BABY_PLAIN.some((k) => hasWord(plain, k) && present(plain, k, PLAIN_NEGATION))) return 'baby';
  }
  return null;
};

const FIRST_AID: [RegExp, string[]][] = [
  [/(^|[^a-zà-ỹ])hóc|mắc nghẹn|\bhoc di vat|mac nghen/, [
    'Còn ho mạnh: để bé ho tiếp, không móc họng mò mẫm',
    'Dưới 1 tuổi: vỗ lưng 5 lần, rồi ấn ngực bằng 2 ngón tay 5 lần',
    'Trên 1 tuổi: vỗ lưng 5 lần, rồi ép bụng trên rốn 5 lần',
    'Nhờ người gọi 115; bé bất tỉnh thì hồi sức tim phổi theo hướng dẫn của tổng đài',
  ]],
  [/bỏng|bi bong nuoc|bong nuoc soi/, [
    'Làm mát bằng vòi nước mát 20 phút',
    'Cởi đồ, trang sức gần vết bỏng, không bóc phần đã dính',
    'Che nhẹ bằng màng bọc thực phẩm',
    'Không bôi kem, dầu; không chọc vỡ phỏng nước',
  ]],
  [/đập đầu|va đầu|té đầu|dap dau|va dau/, [
    'Gọi 115 ngay nếu bé bất tỉnh, co giật, li bì hoặc khó giữ tỉnh táo, chảy dịch trong hoặc máu từ tai, mũi, hoặc ngã từ trên 1 m',
    'Bé dưới 1 tuổi có vết bầm, sưng hoặc vết cắt lớn ở đầu: đến cơ sở y tế gần nhất ngay',
    'Nôn, chóng mặt, quấy khóc nhiều hơn thường hoặc đổi tính nết: đến cơ sở y tế gần nhất',
    'Luôn có người lớn ở cạnh bé ít nhất 24 giờ sau va đập',
  ]],
  [/uống nhầm|nuốt nhầm|ăn nhầm|nuốt phải|uống lộn|ngộ độc|nuốt pin|nuốt nam châm|uong nham|nuot nham|nuot phai|ngo doc/, [
    'Bé li bì, ngất, co giật hoặc khó thở: gọi 115 ngay',
    'Bé vẫn tỉnh: vẫn gọi 115 hoặc đến cơ sở y tế gần nhất để được hướng dẫn',
    'Không cố gây nôn cho bé',
    'Mang theo chai, hộp hoặc vỉ thuốc, hóa chất bé đã nuốt',
  ]],
];

const motherBleedingReply = (): Reply => ({
  kind: 'emergency',
  audience: 'mother',
  headline: 'Mẹ cần được xử trí y tế ngay',
  body: 'Ra máu đột ngột rất nhiều sau sinh, kèm choáng, chóng mặt hoặc tim đập mạnh, có thể là băng huyết sau sinh. Mẹ hãy gọi cấp cứu 115 hoặc đến cơ sở y tế gần nhất ngay lập tức.',
  points: [
    'Gọi 115 hoặc nhờ người ở cạnh gọi giúp, đừng ở một mình',
    'Báo cho nhân viên y tế mẹ sinh khi nào và ra máu nhiều như thế nào',
  ],
});

export const emergencyReply = (audience: 'baby' | 'mother', question = ''): Reply =>
  audience === 'mother' && isMotherBleeding(question.toLowerCase().normalize('NFC'))
    ? motherBleedingReply()
    : audience === 'baby'
    ? {
        kind: 'emergency',
        audience,
        headline: 'Mẹ không nên chỉ dựa vào chatbot lúc này',
        body: 'Nếu bé đang khó thở, tím tái, co giật, li bì khó đánh thức, nuốt nhầm chất lạ hoặc bị chấn thương, bỏng, mẹ hãy gọi cấp cứu 115 hoặc đưa bé đến cơ sở y tế gần nhất ngay lập tức.',
        points: FIRST_AID.find(([re]) => re.test(question.toLowerCase().normalize('NFC')))?.[1] ?? [
          'Giữ bình tĩnh, ở bên cạnh và quan sát bé',
          'Không cho bé ăn, uống hay tự dùng thuốc khi chưa có hướng dẫn y tế',
          'Mang theo sổ khám và thông tin thuốc bé đang dùng nếu có thể',
        ],
      }
    : {
        kind: 'emergency',
        audience,
        headline: 'Mẹ đang cần được giúp đỡ ngay',
        body: 'Nếu mẹ có ý nghĩ làm hại bản thân hoặc làm hại bé, hãy gọi 115 hoặc đến cơ sở y tế gần nhất ngay, và báo cho người thân đang ở gần mẹ.',
        points: [
          'Ở cạnh một người thân tin cậy, đừng ở một mình',
          'Gọi 115 hoặc đến cơ sở y tế gần nhất',
          'Nói với bác sĩ hoặc nhân viên y tế về những gì mẹ đang cảm thấy',
        ],
      };