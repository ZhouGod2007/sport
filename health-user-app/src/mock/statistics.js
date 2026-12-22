// 健康统计 Mock 数据层（字段与后端接口对齐，仅用于设计预览与回归对照）。
// 注意：页面运行时仍调用真实接口 api/statistics.js，本文件不参与业务逻辑。

/** 对应 GET /user/statistics/overview 的 data 字段 */
export const statistics = {
  totalCheckinDays: 371,
  weeklyCheckinDays: 0,
  currentStreakDays: 371,
  totalExerciseCount: 1,
  totalDurationMin: 1,
  currentGoal: null // 或 { goalType, targetValue, currentValue, remainingValue, progressPercent, periodStart, periodEnd }
}

/** 对应 GET /user/statistics/exercise-trend?days=7 的 data 字段 */
export const trend7 = [
  { date: '2025-12-12', exerciseCount: 0, totalDurationMin: 0 },
  { date: '2025-12-13', exerciseCount: 0, totalDurationMin: 0 },
  { date: '2025-12-14', exerciseCount: 0, totalDurationMin: 0 },
  { date: '2025-12-15', exerciseCount: 0, totalDurationMin: 0 },
  { date: '2025-12-16', exerciseCount: 0, totalDurationMin: 0 },
  { date: '2025-12-17', exerciseCount: 0, totalDurationMin: 0 },
  { date: '2025-12-18', exerciseCount: 1, totalDurationMin: 1 }
]

/** 对应 GET /user/statistics/checkin-heatmap 的 data 字段 */
export function genHeatMap(endDate = '2025-12-18', checkedInDays = 371) {
  const [year, month, day] = endDate.split('-').map(Number)
  const end = new Date(year, month - 1, day)
  const items = []
  for (let i = 365; i >= 0; i -= 1) {
    const date = new Date(end.getTime() - i * 86400000)
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    items.push({ date: dateStr, checkedIn: i < checkedInDays })
  }
  return { startDate: items[0].date, endDate: items[items.length - 1].date, items }
}
