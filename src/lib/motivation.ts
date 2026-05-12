/**
 * Pick a daily quote deterministically — same quote for everyone today,
 * different tomorrow. Reduces "I refreshed but didn't get a new quote" UX issue.
 */
export function pickDailyIndex(arrayLen: number): number {
  if (arrayLen <= 0) return 0;
  const today = new Date();
  const seed =
    today.getFullYear() * 10000 +
    (today.getMonth() + 1) * 100 +
    today.getDate();
  return seed % arrayLen;
}

export const FALLBACK_QUOTES: { text: string; author: string }[] = [
  { text: 'Hãy là sự thay đổi mà bạn muốn thấy trong thế giới.', author: 'Mahatma Gandhi' },
  { text: 'Đi một mình thì nhanh, đi cùng nhau thì xa.', author: 'Tục ngữ Châu Phi' },
  { text: 'Tuổi trẻ là trạng thái của tâm hồn, không phải tuổi tác.', author: 'Samuel Ullman' },
];

export const MILESTONE_EMOJIS = ['🎯', '🚀', '🌟', '🏆', '⭐', '💚'];
export const CELEBRATION_MESSAGES = [
  'Tuyệt vời! 🎉',
  'Hoàn thành xuất sắc! 🌟',
  'Mạnh quá! 💪',
  'Chuẩn rồi! 🎯',
  'Đỉnh! ⭐',
  'Cảm ơn bạn 💚',
];

export function randomCelebration(): string {
  return CELEBRATION_MESSAGES[Math.floor(Math.random() * CELEBRATION_MESSAGES.length)];
}
