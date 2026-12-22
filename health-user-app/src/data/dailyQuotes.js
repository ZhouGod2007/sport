// 应用原创的短句，避免外部引用和网络依赖。
export const DAILY_QUOTES = [
  '今天走出的一小步，也算数。',
  '照顾好身体，是长期坚持的起点。',
  '不求一次做很多，只求今天有行动。',
  '慢一点没有关系，方向仍由自己选择。',
  '给努力留一点时间，也给休息留一点位置。',
  '今天的状态，就是今天最真实的记录。',
  '持续前进，比偶尔冲刺更可靠。',
  '身体会记得每一次温和而坚定的练习。',
  '从能做到的事情开始，习惯会慢慢生长。',
  '休息不是停下成长，而是为下一步蓄力。',
  '把注意力放回当下，完成眼前这一件事。',
  '每一天都不必相同，但都可以有所收获。',
  '记录不是评判，是看见自己的过程。',
  '愿今天的你，比昨天多一点从容。',
  '不必追赶别人的节奏，找到适合自己的步伐。',
  '稳定的小习惯，能走过很长的路。',
  '身体发出的信号，值得认真倾听。',
  '允许状态起伏，也别忘记重新开始。',
  '专注当下的练习，结果交给时间。',
  '每一次坚持，都在为未来的自己积累力量。',
  '今天做一点，明天就少一点从零开始。',
  '用适合自己的方式，保持向前。',
  '认真生活，也记得善待自己。',
  '从一杯水、一次散步开始，也很好。',
  '愿你既有坚持的勇气，也有调整的余地。',
  '不比较快慢，只记录真实的自己。',
  '把目标拆小，脚下就会更踏实。',
  '今天的努力不必完美，只要真实。',
  '规律不是束缚，而是给生活留出余地。',
  '照顾好今天的自己，就是一份长远的计划。'
]

export function quoteForDate(dateString) {
  if (!dateString) return DAILY_QUOTES[0]
  const [year, month, day] = dateString.split('-').map(Number)
  const date = Date.UTC(year, month - 1, day)
  const firstDay = Date.UTC(year, 0, 1)
  const dayOfYear = Math.floor((date - firstDay) / 86400000)
  return DAILY_QUOTES[((dayOfYear % DAILY_QUOTES.length) + DAILY_QUOTES.length) % DAILY_QUOTES.length]
}
