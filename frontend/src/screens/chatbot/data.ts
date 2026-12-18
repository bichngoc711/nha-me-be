
import { Topic } from './types';

export const TOPICS: Topic[] = [
  {
    key: 'baby', icon: 'happy-outline', title: 'Chăm sóc bé', sub: 'Ăn dặm, giấc ngủ, thay tã',
    chips: [
      { label: 'Ăn dặm', question: 'Bé 6 tháng có thể bắt đầu ăn dặm chưa?' },
      { label: 'Giấc ngủ', question: 'Bé ngủ ít hơn mọi ngày, mẹ nên theo dõi gì?' },
      { label: 'Thay tã', question: 'Bé thay tã bao nhiêu lần mỗi ngày là bình thường?' },
    ],
  },
  {
    key: 'mom', icon: 'heart-outline', title: 'Tâm lý của mẹ', sub: 'Căng thẳng, lo âu, cảm xúc sau sinh',
    chips: [
      { label: 'Mệt mỏi', question: 'Hôm nay mẹ hơi mệt và thấy bé quấy khóc nhiều.' },
      { label: 'Lo lắng', question: 'Mẹ hay lo lắng khi chăm bé một mình.' },
      { label: 'Khó ngủ', question: 'Mẹ khó ngủ ngay cả khi bé đã ngủ.' },
    ],
  },
  {
    key: 'daily', icon: 'calendar-outline', title: 'Chăm sóc hằng ngày', sub: 'Lịch tiêm, vitamin, vệ sinh cho bé',
    chips: [
      { label: 'Sau khi tiêm', question: 'Bé cần lưu ý gì sau khi tiêm phòng?' },
      { label: 'Vitamin D', question: 'Bé có cần bổ sung vitamin D không?' },
      { label: 'Tắm cho bé', question: 'Cách tắm cho bé sơ sinh đúng cách?' },
    ],
  },
  {
    key: 'other', icon: 'help-circle-outline', title: 'Câu hỏi khác', sub: 'Dinh dưỡng, phục hồi sau sinh',
    chips: [
      { label: 'Dinh dưỡng của mẹ', question: 'Mẹ đang cho con bú nên ăn gì mỗi ngày?' },
      { label: 'Phục hồi sau sinh', question: 'Bao lâu thì mẹ có thể tập thể dục nhẹ sau sinh?' },
    ],
  },
];
