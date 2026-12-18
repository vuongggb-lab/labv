// src/data/memes.ts

export interface ChemMeme {
  id: string;
  trigger: 'titration_success' | 'titration_fail' | 'sodium_explode' | 'balance_success' | 'balance_fail' | 'quiz_perfect';
  title: string;
  caption: string;
  emoji: string;
  badgeText: string;
}

export const chemMemes: ChemMeme[] = [
  {
    id: 'm1',
    trigger: 'titration_success',
    title: 'Bàn tay vàng trong làng chuẩn độ! 🎯',
    caption: 'Dừng đúng màu hồng nhạt phớt! Đến thầy cô dạy Hóa cũng phải ngả mũ thán phục.',
    emoji: '🏆✨',
    badgeText: 'Thần Chuẩn Độ',
  },
  {
    id: 'm2',
    trigger: 'titration_fail',
    title: 'Hồng cánh sen huỳnh quang chói lóa! 💖',
    caption: 'Một giọt định giang sơn, nhưng giọt này làm bình đổi màu như sàn disco rồi bạn ơi. Làm lại nào!',
    emoji: '🕺💥',
    badgeText: 'Thừa Kiềm Rồi',
  },
  {
    id: 'm3',
    trigger: 'sodium_explode',
    title: 'Sodium: "Tôi là tốc độ!" ⚡',
    caption: 'May mà đây là mô phỏng ảo của LabVerse chứ ngoài đời là bay luôn cặp lông mày rồi đó nha!',
    emoji: '🥽💣',
    badgeText: '100% An Toàn Ảo',
  },
  {
    id: 'm4',
    trigger: 'balance_success',
    title: 'Định luật Bảo toàn Khối lượng gọi tên bạn! ⚖️',
    caption: 'Lomonosov và Lavoisier đang mỉm cười gật đầu nơi chín suối vì phương trình quá chuẩn chỉ!',
    emoji: '🧠🔬',
    badgeText: 'Cân Bằng Thần Tốc',
  },
  {
    id: 'm5',
    trigger: 'balance_fail',
    title: 'Bảo toàn nguyên tố đang khóc thét! 🥲',
    caption: 'Nguyên tử không tự nhiên sinh ra cũng không tự nhiên biến mất, trừ khi bạn quên nhân hệ số...',
    emoji: '🔍🧐',
    badgeText: 'Cố Lên Nào',
  },
  {
    id: 'm6',
    trigger: 'quiz_perfect',
    title: '10 Điểm Hóa Học Về Chỗ! 💯',
    caption: 'Kiến thức GDPT 2018 nắm trong lòng bàn tay. Sẵn sàng chiến đấu với kỳ thi ĐGNL & Tốt nghiệp!',
    emoji: '🎉🚀',
    badgeText: 'Thủ Khoa Tương Lai',
  },
];

export function getMemeByTrigger(trigger: ChemMeme['trigger']): ChemMeme | undefined {
  return chemMemes.find(m => m.trigger === trigger);
}
